using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AICommentModeration.API.Data;
using AICommentModeration.API.DTOs;
using AICommentModeration.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AICommentModeration.API.Services
{
    public interface IBehavioralAnalysisService
    {
        Task<(bool IsCyberbullying, string Details, int RepetitiveIncidentCount)> AnalyzeUserTargetBehaviorAsync(
            int authorUserId, 
            int? targetUserId, 
            ModerationAnalysisResultDto currentCommentAnalysis);
        
        Task UpdateUserRiskProfileAsync(int userId, ModerationIncident incident);
    }

    public class BehavioralAnalysisService : IBehavioralAnalysisService
    {
        private readonly ModerationDbContext _dbContext;
        private readonly ILogger<BehavioralAnalysisService> _logger;

        public BehavioralAnalysisService(
            ModerationDbContext dbContext,
            ILogger<BehavioralAnalysisService> logger)
        {
            _dbContext = dbContext;
            _logger = logger;
        }

        public async Task<(bool IsCyberbullying, string Details, int RepetitiveIncidentCount)> AnalyzeUserTargetBehaviorAsync(
            int authorUserId, 
            int? targetUserId, 
            ModerationAnalysisResultDto currentCommentAnalysis)
        {
            if (!targetUserId.HasValue || authorUserId == targetUserId.Value)
            {
                return (false, string.Empty, 0);
            }

            // Look back across recent days for history of hostile interactions between author and target
            var lookbackWindow = DateTime.UtcNow.AddDays(-14);

            var previousIncidents = await _dbContext.ModerationIncidents
                .Where(i => i.UserId == authorUserId 
                            && i.TargetUserId == targetUserId.Value 
                            && i.CreatedAt >= lookbackWindow)
                .OrderByDescending(i => i.CreatedAt)
                .ToListAsync();

            var recentToxicComments = await _dbContext.Comments
                .Include(c => c.ModerationResult)
                .Where(c => c.UserId == authorUserId 
                            && c.TargetUserId == targetUserId.Value 
                            && c.CreatedAt >= lookbackWindow
                            && c.ModerationResult != null 
                            && (c.ModerationResult.IsToxic || c.ModerationResult.IsHarassment || c.ModerationResult.IsPersonalAttack))
                .CountAsync();

            int combinedAbuseSignals = previousIncidents.Count + recentToxicComments;

            // If current comment is also toxic/harassing or threat, include it
            if (currentCommentAnalysis.IsToxic || currentCommentAnalysis.IsHarassment || currentCommentAnalysis.IsPersonalAttack || currentCommentAnalysis.IsThreat)
            {
                combinedAbuseSignals += 1;
            }

            // Cyberbullying criteria:
            // 1. Author repeatedly targets the same victim (>= 2 previous incidents or toxic interactions)
            // 2. Or current comment has harassment flag AND author has at least 1 prior strike against this target
            bool isCyberbullying = false;
            string details = string.Empty;

            if (combinedAbuseSignals >= 3)
            {
                isCyberbullying = true;
                details = $"Repeated targeted harassment pattern detected: {combinedAbuseSignals} abusive interactions recorded against target in the last 14 days.";
            }
            else if (combinedAbuseSignals >= 2 && (currentCommentAnalysis.IsHarassment || currentCommentAnalysis.IsThreat))
            {
                isCyberbullying = true;
                details = $"Targeted harassment pattern: User has repeated hostile interactions ({combinedAbuseSignals}) targeting the same individual.";
            }

            return (isCyberbullying, details, combinedAbuseSignals);
        }

        public async Task UpdateUserRiskProfileAsync(int userId, ModerationIncident incident)
        {
            var profile = await _dbContext.UserModerationProfiles
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (profile == null)
            {
                profile = new UserModerationProfile
                {
                    UserId = userId,
                    RiskLevel = "LOW",
                    UpdatedAt = DateTime.UtcNow
                };
                _dbContext.UserModerationProfiles.Add(profile);
            }

            if (incident.ActionTaken == "WARNING")
            {
                profile.WarningCount++;
            }
            else if (incident.ActionTaken == "BLOCK")
            {
                profile.BlockedCommentCount++;
            }

            if (incident.IncidentType == "Harassment")
            {
                profile.HarassmentCount++;
            }
            else if (incident.IncidentType == "Threat")
            {
                profile.ThreatCount++;
            }
            else if (incident.IncidentType == "Cyberbullying")
            {
                profile.CyberbullyingFlagsCount++;
            }

            profile.LastIncidentAt = DateTime.UtcNow;
            profile.UpdatedAt = DateTime.UtcNow;

            // Recalculate Risk Level
            int severeViolations = (profile.ThreatCount * 4) + (profile.CyberbullyingFlagsCount * 3) + (profile.BlockedCommentCount * 2) + profile.WarningCount;

            if (profile.ThreatCount > 0 || profile.CyberbullyingFlagsCount >= 2 || severeViolations >= 10)
            {
                profile.RiskLevel = "CRITICAL";
            }
            else if (profile.CyberbullyingFlagsCount == 1 || profile.BlockedCommentCount >= 2 || severeViolations >= 6)
            {
                profile.RiskLevel = "HIGH";
            }
            else if (profile.WarningCount >= 2 || profile.BlockedCommentCount == 1 || severeViolations >= 3)
            {
                profile.RiskLevel = "MEDIUM";
            }
            else
            {
                profile.RiskLevel = "LOW";
            }

            await _dbContext.SaveChangesAsync();
        }
    }
}
