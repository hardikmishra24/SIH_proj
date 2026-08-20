using System;

namespace AICommentModeration.API.Models
{
    public class UserModerationProfile
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User? User { get; set; }
        public int WarningCount { get; set; } = 0;
        public int BlockedCommentCount { get; set; } = 0;
        public int HarassmentCount { get; set; } = 0;
        public int ThreatCount { get; set; } = 0;
        public int CyberbullyingFlagsCount { get; set; } = 0;
        public string RiskLevel { get; set; } = "LOW"; // LOW, MEDIUM, HIGH, CRITICAL
        public DateTime? LastIncidentAt { get; set; }
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
