using System;

namespace AICommentModeration.API.Models
{
    public class ModerationResult
    {
        public int Id { get; set; }
        public int CommentId { get; set; }
        public Comment? Comment { get; set; }
        public double ToxicityScore { get; set; } // 0.0 to 1.0
        public bool IsToxic { get; set; }
        public bool IsPersonalAttack { get; set; }
        public bool IsThreat { get; set; }
        public bool IsHarassment { get; set; }
        public bool IsCyberbullying { get; set; }
        public string Severity { get; set; } = "LOW"; // LOW, MEDIUM, HIGH, CRITICAL
        public string Action { get; set; } = "ALLOW"; // ALLOW, WARNING, BLOCK, FLAG_FOR_REVIEW
        public string Reason { get; set; } = string.Empty;
        public string? RewriteSuggestion { get; set; }
        public string ModelUsed { get; set; } = "Gemini"; // Gemini, RuleBased-Fallback
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
