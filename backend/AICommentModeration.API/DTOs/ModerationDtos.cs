using System;
using System.Collections.Generic;

namespace AICommentModeration.API.DTOs
{
    public class UserDto
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string AvatarUrl { get; set; } = string.Empty;
        public string Bio { get; set; } = string.Empty;
        public string Status { get; set; } = "Active";
    }

    public class PostDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public UserDto? User { get; set; }
        public string Content { get; set; } = string.Empty;
        public string? MediaUrl { get; set; }
        public string Category { get; set; } = "General";
        public int LikesCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<CommentResponseDto> Comments { get; set; } = new();
    }

    public class CreatePostRequestDto
    {
        public int UserId { get; set; }
        public string Content { get; set; } = string.Empty;
        public string? MediaUrl { get; set; }
        public string Category { get; set; } = "General";
    }

    public class CreateCommentRequestDto
    {
        public int PostId { get; set; }
        public int UserId { get; set; }
        public int? TargetUserId { get; set; }
        public string Content { get; set; } = string.Empty;
        public bool PostAnyway { get; set; } = false; // When user acknowledges warning and chooses to post anyway
    }

    public class CommentResponseDto
    {
        public int Id { get; set; }
        public int PostId { get; set; }
        public int UserId { get; set; }
        public UserDto? User { get; set; }
        public int? TargetUserId { get; set; }
        public UserDto? TargetUser { get; set; }
        public string Content { get; set; } = string.Empty;
        public string Status { get; set; } = "Approved";
        public DateTime CreatedAt { get; set; }
        public ModerationAnalysisResultDto? ModerationResult { get; set; }
    }

    public class AnalyzeCommentRequestDto
    {
        public int UserId { get; set; }
        public int? TargetUserId { get; set; }
        public string Content { get; set; } = string.Empty;
    }

    public class ModerationAnalysisResultDto
    {
        public bool IsToxic { get; set; }
        public bool IsPersonalAttack { get; set; }
        public bool IsThreat { get; set; }
        public bool IsHarassment { get; set; }
        public bool IsCyberbullying { get; set; }
        public string Severity { get; set; } = "LOW"; // LOW, MEDIUM, HIGH, CRITICAL
        public double ToxicityScore { get; set; } // 0.00 to 1.00
        public string Action { get; set; } = "ALLOW"; // ALLOW, WARNING, BLOCK, FLAG_FOR_REVIEW
        public string Reason { get; set; } = string.Empty;
        public string? RewriteSuggestion { get; set; }
        public string ModelUsed { get; set; } = "Gemini";
        public bool IsCyberbullyingPatternDetected { get; set; }
        public string? CyberbullyingDetails { get; set; }
    }

    public class DashboardSummaryDto
    {
        public int TotalComments { get; set; }
        public int ApprovedComments { get; set; }
        public int WarningComments { get; set; }
        public int BlockedComments { get; set; }
        public int FlaggedComments { get; set; }
        public int ThreatIncidents { get; set; }
        public int ToxicComments { get; set; }
        public int CyberbullyingCases { get; set; }
        public double OverallToxicityRate { get; set; }
        public string ActiveAiModel { get; set; } = "Gemini";
    }

    public class ModerationIncidentDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string UserDisplayName { get; set; } = string.Empty;
        public string UserAvatarUrl { get; set; } = string.Empty;
        public int? TargetUserId { get; set; }
        public string? TargetUsername { get; set; }
        public string? TargetDisplayName { get; set; }
        public int? CommentId { get; set; }
        public string IncidentType { get; set; } = string.Empty;
        public string Severity { get; set; } = string.Empty;
        public string ActionTaken { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string OffendingContent { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class UserRiskProfileDto
    {
        public int UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string AvatarUrl { get; set; } = string.Empty;
        public string RiskLevel { get; set; } = "LOW";
        public int WarningCount { get; set; }
        public int BlockedCommentCount { get; set; }
        public int HarassmentCount { get; set; }
        public int ThreatCount { get; set; }
        public int CyberbullyingFlagsCount { get; set; }
        public DateTime? LastIncidentAt { get; set; }
        public string Status { get; set; } = "Active";
    }

    public class ToxicityTrendPointDto
    {
        public string Timestamp { get; set; } = string.Empty;
        public double AverageToxicity { get; set; }
        public int CommentsCount { get; set; }
        public int ToxicCount { get; set; }
    }

    public class ModerationConfigDto
    {
        public string ModerationMode { get; set; } = "Gemini"; // Gemini or Demo/RuleBased
        public string ModelName { get; set; } = "gemini-1.5-flash";
        public bool HasApiKeyConfigured { get; set; }
    }
}
