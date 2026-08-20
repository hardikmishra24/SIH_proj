using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AICommentModeration.API.AI;
using AICommentModeration.API.Data;
using AICommentModeration.API.DTOs;
using AICommentModeration.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace AICommentModeration.API.Services
{
    public interface IModerationService
    {
        Task<ModerationAnalysisResultDto> AnalyzeCommentAsync(int authorUserId, int? targetUserId, string content);
        Task<CommentResponseDto> ProcessAndSaveCommentAsync(CreateCommentRequestDto request);
        Task<DashboardSummaryDto> GetDashboardSummaryAsync();
        Task<List<ModerationIncidentDto>> GetRecentIncidentsAsync(int limit = 50);
        Task<List<UserRiskProfileDto>> GetUsersAtRiskAsync();
        Task<List<ToxicityTrendPointDto>> GetToxicityTrendsAsync();
        ModerationConfigDto GetConfiguration();
    }

    public class ModerationService : IModerationService
    {
        private readonly ModerationDbContext _dbContext;
        private readonly IGeminiModerationService _geminiService;
        private readonly IRuleBasedModerationService _ruleService;
        private readonly IBehavioralAnalysisService _behavioralService;
        private readonly IConfiguration _configuration;
        private readonly ILogger<ModerationService> _logger;

        public ModerationService(
            ModerationDbContext dbContext,
            IGeminiModerationService geminiService,
            IRuleBasedModerationService ruleService,
            IBehavioralAnalysisService behavioralService,
            IConfiguration configuration,
            ILogger<ModerationService> logger)
        {
            _dbContext = dbContext;
            _geminiService = geminiService;
            _ruleService = ruleService;
            _behavioralService = behavioralService;
            _configuration = configuration;
            _logger = logger;
        }

        public ModerationConfigDto GetConfiguration()
        {
            var configMode = _configuration["Moderation:Mode"] ?? "Gemini";
            return new ModerationConfigDto
            {
                ModerationMode = configMode,
                ModelName = _geminiService.ModelName,
                HasApiKeyConfigured = _geminiService.IsConfigured
            };
        }

        public async Task<ModerationAnalysisResultDto> AnalyzeCommentAsync(int authorUserId, int? targetUserId, string content)
        {
            var configMode = _configuration["Moderation:Mode"] ?? "Gemini";
            ModerationAnalysisResultDto result;

            // 1. Fetch recent history between author and target user for contextual analysis
            List<string> recentCommentsContext = new();
            string? targetUsername = null;

            if (targetUserId.HasValue && targetUserId.Value != authorUserId)
            {
                var targetUser = await _dbContext.Users.FindAsync(targetUserId.Value);
                targetUsername = targetUser?.DisplayName ?? targetUser?.Username;

                recentCommentsContext = await _dbContext.Comments
                    .Where(c => c.UserId == authorUserId && c.TargetUserId == targetUserId.Value)
                    .OrderByDescending(c => c.CreatedAt)
                    .Take(5)
                    .Select(c => c.Content)
                    .ToListAsync();
            }

            // 2. Run Gemini if configured and requested, otherwise fallback to RuleBased
            if (configMode.Equals("Gemini", StringComparison.OrdinalIgnoreCase) && _geminiService.IsConfigured)
            {
                var (success, geminiResult, err) = await _geminiService.AnalyzeCommentAsync(content, targetUsername, recentCommentsContext);
                if (success && geminiResult != null)
                {
                    result = geminiResult;
                }
                else
                {
                    _logger.LogWarning("Gemini failed or unavailable ({Error}). Switching to rule-based fallback.", err);
                    result = _ruleService.AnalyzeComment(content, recentCommentsContext);
                    result.ModelUsed = "RuleBased-Fallback (Gemini Offline)";
                }
            }
            else
            {
                result = _ruleService.AnalyzeComment(content, recentCommentsContext);
                result.ModelUsed = "RuleBased-Engine";
            }

            // 3. Run Behavioral Analysis for Cyberbullying pattern detection over time
            var (isCyberbullying, cbDetails, repeatCount) = await _behavioralService.AnalyzeUserTargetBehaviorAsync(
                authorUserId, targetUserId, result);

            if (isCyberbullying)
            {
                result.IsCyberbullying = true;
                result.IsCyberbullyingPatternDetected = true;
                result.CyberbullyingDetails = cbDetails;

                // Elevate policy action if repeated cyberbullying is active
                if (result.Action == "ALLOW" || result.Action == "WARNING")
                {
                    result.Action = "BLOCK";
                    result.Severity = "HIGH";
                    result.Reason = $"{cbDetails} Automated policy elevated to BLOCK.";
                }
            }

            return result;
        }

        public async Task<CommentResponseDto> ProcessAndSaveCommentAsync(CreateCommentRequestDto request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
            {
                throw new ArgumentException("Comment content cannot be empty.");
            }

            var post = await _dbContext.Posts.FindAsync(request.PostId);
            if (post == null)
            {
                throw new KeyNotFoundException($"Post with ID {request.PostId} not found.");
            }

            var author = await _dbContext.Users.FindAsync(request.UserId);
            if (author == null)
            {
                throw new KeyNotFoundException($"User with ID {request.UserId} not found.");
            }

            // If targetUserId was not supplied, infer it from the Post author
            int? resolvedTargetUserId = request.TargetUserId ?? (post.UserId != request.UserId ? post.UserId : null);

            // 1. Run AI Moderation Decision Engine
            var analysis = await AnalyzeCommentAsync(request.UserId, resolvedTargetUserId, request.Content);

            // 2. Decide Final Comment Status based on policy & user choice
            string commentStatus = "Approved";

            if (analysis.Action == "BLOCK")
            {
                commentStatus = "Blocked";
            }
            else if (analysis.Action == "WARNING")
            {
                if (request.PostAnyway)
                {
                    commentStatus = "Warning"; // User acknowledged warning and forced post
                }
                else
                {
                    // Frontend will handle user interaction (Rewrite / Post Anyway / Cancel)
                    // If sent with PostAnyway=false and warning action, mark as Warning
                    commentStatus = "Warning";
                }
            }
            else if (analysis.Action == "FLAG_FOR_REVIEW")
            {
                commentStatus = "Flagged";
            }

            // 3. Create Comment Entity
            var comment = new Comment
            {
                PostId = request.PostId,
                UserId = request.UserId,
                TargetUserId = resolvedTargetUserId,
                Content = request.Content,
                Status = commentStatus,
                CreatedAt = DateTime.UtcNow
            };

            _dbContext.Comments.Add(comment);
            await _dbContext.SaveChangesAsync();

            // 4. Create Moderation Result
            var modResult = new ModerationResult
            {
                CommentId = comment.Id,
                ToxicityScore = analysis.ToxicityScore,
                IsToxic = analysis.IsToxic,
                IsPersonalAttack = analysis.IsPersonalAttack,
                IsThreat = analysis.IsThreat,
                IsHarassment = analysis.IsHarassment,
                IsCyberbullying = analysis.IsCyberbullying,
                Severity = analysis.Severity,
                Action = analysis.Action,
                Reason = analysis.Reason,
                RewriteSuggestion = analysis.RewriteSuggestion,
                ModelUsed = analysis.ModelUsed,
                CreatedAt = DateTime.UtcNow
            };

            _dbContext.ModerationResults.Add(modResult);

            // 5. If violation occurred, record incident and update user risk profile
            if (analysis.IsThreat || analysis.IsCyberbullying || analysis.IsHarassment || analysis.IsPersonalAttack || analysis.IsToxic)
            {
                string incidentType = "Toxicity";
                if (analysis.IsThreat) incidentType = "Threat";
                else if (analysis.IsCyberbullying) incidentType = "Cyberbullying";
                else if (analysis.IsHarassment) incidentType = "Harassment";
                else if (analysis.IsPersonalAttack) incidentType = "PersonalAttack";

                var incident = new ModerationIncident
                {
                    UserId = request.UserId,
                    TargetUserId = resolvedTargetUserId,
                    CommentId = comment.Id,
                    IncidentType = incidentType,
                    Severity = analysis.Severity,
                    ActionTaken = analysis.Action,
                    Description = analysis.Reason,
                    OffendingContent = request.Content,
                    CreatedAt = DateTime.UtcNow
                };

                _dbContext.ModerationIncidents.Add(incident);
                await _dbContext.SaveChangesAsync();

                await _behavioralService.UpdateUserRiskProfileAsync(request.UserId, incident);
            }
            else
            {
                await _dbContext.SaveChangesAsync();
            }

            // Return hydrated response DTO
            var targetUser = resolvedTargetUserId.HasValue 
                ? await _dbContext.Users.FindAsync(resolvedTargetUserId.Value) 
                : null;

            return new CommentResponseDto
            {
                Id = comment.Id,
                PostId = comment.PostId,
                UserId = comment.UserId,
                User = new UserDto
                {
                    Id = author.Id,
                    Username = author.Username,
                    DisplayName = author.DisplayName,
                    AvatarUrl = author.AvatarUrl,
                    Bio = author.Bio,
                    Status = author.Status
                },
                TargetUserId = resolvedTargetUserId,
                TargetUser = targetUser != null ? new UserDto
                {
                    Id = targetUser.Id,
                    Username = targetUser.Username,
                    DisplayName = targetUser.DisplayName,
                    AvatarUrl = targetUser.AvatarUrl,
                    Bio = targetUser.Bio,
                    Status = targetUser.Status
                } : null,
                Content = comment.Content,
                Status = comment.Status,
                CreatedAt = comment.CreatedAt,
                ModerationResult = analysis
            };
        }

        public async Task<DashboardSummaryDto> GetDashboardSummaryAsync()
        {
            var totalComments = await _dbContext.Comments.CountAsync();
            var approved = await _dbContext.Comments.CountAsync(c => c.Status == "Approved");
            var warnings = await _dbContext.Comments.CountAsync(c => c.Status == "Warning");
            var blocked = await _dbContext.Comments.CountAsync(c => c.Status == "Blocked");
            var flagged = await _dbContext.Comments.CountAsync(c => c.Status == "Flagged");

            var threats = await _dbContext.ModerationIncidents.CountAsync(i => i.IncidentType == "Threat");
            var toxicCount = await _dbContext.ModerationResults.CountAsync(m => m.IsToxic);
            var cbCases = await _dbContext.ModerationIncidents.CountAsync(i => i.IncidentType == "Cyberbullying");

            double avgToxicity = totalComments > 0
                ? await _dbContext.ModerationResults.AverageAsync(m => m.ToxicityScore)
                : 0.0;

            var config = GetConfiguration();

            return new DashboardSummaryDto
            {
                TotalComments = totalComments,
                ApprovedComments = approved,
                WarningComments = warnings,
                BlockedComments = blocked,
                FlaggedComments = flagged,
                ThreatIncidents = threats,
                ToxicComments = toxicCount,
                CyberbullyingCases = cbCases,
                OverallToxicityRate = Math.Round(avgToxicity * 100, 1),
                ActiveAiModel = config.HasApiKeyConfigured ? config.ModelName : "RuleBased-Fallback"
            };
        }

        public async Task<List<ModerationIncidentDto>> GetRecentIncidentsAsync(int limit = 50)
        {
            return await _dbContext.ModerationIncidents
                .Include(i => i.User)
                .Include(i => i.TargetUser)
                .OrderByDescending(i => i.CreatedAt)
                .Take(limit)
                .Select(i => new ModerationIncidentDto
                {
                    Id = i.Id,
                    UserId = i.UserId,
                    Username = i.User != null ? i.User.Username : "Unknown",
                    UserDisplayName = i.User != null ? i.User.DisplayName : "Unknown",
                    UserAvatarUrl = i.User != null ? i.User.AvatarUrl : "",
                    TargetUserId = i.TargetUserId,
                    TargetUsername = i.TargetUser != null ? i.TargetUser.Username : null,
                    TargetDisplayName = i.TargetUser != null ? i.TargetUser.DisplayName : null,
                    CommentId = i.CommentId,
                    IncidentType = i.IncidentType,
                    Severity = i.Severity,
                    ActionTaken = i.ActionTaken,
                    Description = i.Description,
                    OffendingContent = i.OffendingContent,
                    CreatedAt = i.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<List<UserRiskProfileDto>> GetUsersAtRiskAsync()
        {
            return await _dbContext.UserModerationProfiles
                .Include(p => p.User)
                .OrderByDescending(p => p.RiskLevel == "CRITICAL" ? 4 :
                                        p.RiskLevel == "HIGH" ? 3 :
                                        p.RiskLevel == "MEDIUM" ? 2 : 1)
                .ThenByDescending(p => p.BlockedCommentCount + p.WarningCount)
                .Select(p => new UserRiskProfileDto
                {
                    UserId = p.UserId,
                    Username = p.User != null ? p.User.Username : "Unknown",
                    DisplayName = p.User != null ? p.User.DisplayName : "Unknown",
                    AvatarUrl = p.User != null ? p.User.AvatarUrl : "",
                    RiskLevel = p.RiskLevel,
                    WarningCount = p.WarningCount,
                    BlockedCommentCount = p.BlockedCommentCount,
                    HarassmentCount = p.HarassmentCount,
                    ThreatCount = p.ThreatCount,
                    CyberbullyingFlagsCount = p.CyberbullyingFlagsCount,
                    LastIncidentAt = p.LastIncidentAt,
                    Status = p.User != null ? p.User.Status : "Active"
                })
                .ToListAsync();
        }

        public async Task<List<ToxicityTrendPointDto>> GetToxicityTrendsAsync()
        {
            // Group comments by recent days/intervals for trend graphs
            var now = DateTime.UtcNow;
            var points = new List<ToxicityTrendPointDto>();

            for (int i = 6; i >= 0; i--)
            {
                var dayStart = now.Date.AddDays(-i);
                var dayEnd = dayStart.AddDays(1);

                var dayComments = await _dbContext.Comments
                    .Include(c => c.ModerationResult)
                    .Where(c => c.CreatedAt >= dayStart && c.CreatedAt < dayEnd)
                    .ToListAsync();

                int totalCount = dayComments.Count;
                int toxicCount = dayComments.Count(c => c.ModerationResult != null && c.ModerationResult.IsToxic);
                double avgTox = totalCount > 0 
                    ? dayComments.Where(c => c.ModerationResult != null).Average(c => c.ModerationResult!.ToxicityScore) 
                    : 0.0;

                points.Add(new ToxicityTrendPointDto
                {
                    Timestamp = dayStart.ToString("MMM dd"),
                    CommentsCount = totalCount,
                    ToxicCount = toxicCount,
                    AverageToxicity = Math.Round(avgTox * 100, 1)
                });
            }

            return points;
        }
    }
}
