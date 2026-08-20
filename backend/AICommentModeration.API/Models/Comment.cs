using System;

namespace AICommentModeration.API.Models
{
    public class Comment
    {
        public int Id { get; set; }
        public int PostId { get; set; }
        public Post? Post { get; set; }
        public int UserId { get; set; }
        public User? User { get; set; }
        public int? TargetUserId { get; set; }
        public User? TargetUser { get; set; }
        public string Content { get; set; } = string.Empty;
        public string Status { get; set; } = "Approved"; // Approved, Warning, Blocked, Flagged
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ModerationResult? ModerationResult { get; set; }
    }
}
