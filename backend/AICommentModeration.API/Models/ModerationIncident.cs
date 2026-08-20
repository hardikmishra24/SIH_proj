using System;

namespace AICommentModeration.API.Models
{
    public class ModerationIncident
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User? User { get; set; }
        public int? TargetUserId { get; set; }
        public User? TargetUser { get; set; }
        public int? CommentId { get; set; }
        public Comment? Comment { get; set; }
        public string IncidentType { get; set; } = "Toxicity"; // Toxicity, PersonalAttack, Threat, Harassment, Cyberbullying
        public string Severity { get; set; } = "MEDIUM"; // LOW, MEDIUM, HIGH, CRITICAL
        public string ActionTaken { get; set; } = "WARNING"; // WARNING, BLOCK, ACCOUNT_RESTRICTED, FLAGGED
        public string Description { get; set; } = string.Empty;
        public string OffendingContent { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
