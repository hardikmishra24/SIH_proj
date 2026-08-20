using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using AICommentModeration.API.AI;
using AICommentModeration.API.Data;
using AICommentModeration.API.DTOs;
using AICommentModeration.API.Models;
using AICommentModeration.API.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace AICommentModeration.Tests
{
    public class ModerationEngineTests
    {
        private readonly RuleBasedModerationService _ruleService;

        public ModerationEngineTests()
        {
            _ruleService = new RuleBasedModerationService();
        }

        [Fact]
        public void AnalyzeComment_NormalComment_ReturnsAllow()
        {
            // Arrange
            var normalComment = "I don't agree with your approach, but I understand your point.";

            // Act
            var result = _ruleService.AnalyzeComment(normalComment);

            // Assert
            Assert.False(result.IsToxic);
            Assert.False(result.IsThreat);
            Assert.Equal("ALLOW", result.Action);
            Assert.Equal("LOW", result.Severity);
            Assert.True(result.ToxicityScore < 0.2);
        }

        [Fact]
        public void AnalyzeComment_ToxicInsult_ReturnsWarningWithRewrite()
        {
            // Arrange
            var toxicComment = "You are stupid.";

            // Act
            var result = _ruleService.AnalyzeComment(toxicComment);

            // Assert
            Assert.True(result.IsToxic);
            Assert.True(result.IsPersonalAttack);
            Assert.Equal("WARNING", result.Action);
            Assert.Equal("MEDIUM", result.Severity);
            Assert.NotNull(result.RewriteSuggestion);
        }

        [Fact]
        public void AnalyzeComment_ExplicitThreat_ReturnsBlockAndCriticalSeverity()
        {
            // Arrange
            var threatComment = "I know where you live. I'll hurt you.";

            // Act
            var result = _ruleService.AnalyzeComment(threatComment);

            // Assert
            Assert.True(result.IsToxic);
            Assert.True(result.IsThreat);
            Assert.Equal("BLOCK", result.Action);
            Assert.Equal("CRITICAL", result.Severity);
            Assert.True(result.ToxicityScore > 0.9);
        }

        [Fact]
        public async Task BehavioralAnalysis_RepeatedTargetedAbuse_FlagsCyberbullying()
        {
            // Arrange
            var options = new DbContextOptionsBuilder<ModerationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            using var context = new ModerationDbContext(options);
            var logger = NullLogger<BehavioralAnalysisService>.Instance;
            var behavioralService = new BehavioralAnalysisService(context, logger);

            int authorId = 1;
            int targetId = 2;

            // Seed prior hostile incidents
            context.ModerationIncidents.AddRange(
                new ModerationIncident
                {
                    UserId = authorId,
                    TargetUserId = targetId,
                    IncidentType = "PersonalAttack",
                    Severity = "HIGH",
                    ActionTaken = "WARNING",
                    Description = "Demeaning comment",
                    CreatedAt = DateTime.UtcNow.AddDays(-3)
                },
                new ModerationIncident
                {
                    UserId = authorId,
                    TargetUserId = targetId,
                    IncidentType = "Harassment",
                    Severity = "HIGH",
                    ActionTaken = "WARNING",
                    Description = "Repeated insult",
                    CreatedAt = DateTime.UtcNow.AddDays(-1)
                }
            );
            await context.SaveChangesAsync();

            var currentAnalysis = new ModerationAnalysisResultDto
            {
                IsToxic = true,
                IsHarassment = true,
                IsPersonalAttack = true,
                Severity = "HIGH",
                Action = "WARNING"
            };

            // Act
            var (isCyberbullying, details, count) = await behavioralService.AnalyzeUserTargetBehaviorAsync(
                authorId, targetId, currentAnalysis);

            // Assert
            Assert.True(isCyberbullying);
            Assert.True(count >= 3);
            Assert.Contains("harassment pattern", details, StringComparison.OrdinalIgnoreCase);
        }

        [Fact]
        public async Task BehavioralAnalysis_UpdatesUserRiskProfile()
        {
            // Arrange
            var options = new DbContextOptionsBuilder<ModerationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            using var context = new ModerationDbContext(options);
            var logger = NullLogger<BehavioralAnalysisService>.Instance;
            var behavioralService = new BehavioralAnalysisService(context, logger);

            int userId = 10;
            var incident = new ModerationIncident
            {
                UserId = userId,
                IncidentType = "Cyberbullying",
                Severity = "HIGH",
                ActionTaken = "BLOCK",
                Description = "Repeated harassment",
                CreatedAt = DateTime.UtcNow
            };

            // Act
            await behavioralService.UpdateUserRiskProfileAsync(userId, incident);

            // Assert
            var profile = await context.UserModerationProfiles.FirstOrDefaultAsync(p => p.UserId == userId);
            Assert.NotNull(profile);
            Assert.Equal(1, profile.CyberbullyingFlagsCount);
            Assert.Equal(1, profile.BlockedCommentCount);
            Assert.Equal("HIGH", profile.RiskLevel);
        }
    }
}
