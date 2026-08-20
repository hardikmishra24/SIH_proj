using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace AICommentModeration.API.Models
{
    public class User
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string AvatarUrl { get; set; } = string.Empty;
        public string Bio { get; set; } = string.Empty;
        public string Status { get; set; } = "Active"; // Active, Warned, Restricted, Banned
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [JsonIgnore]
        public ICollection<Post> Posts { get; set; } = new List<Post>();

        [JsonIgnore]
        public ICollection<Comment> Comments { get; set; } = new List<Comment>();

        [JsonIgnore]
        public ICollection<ModerationIncident> ModerationIncidents { get; set; } = new List<ModerationIncident>();

        [JsonIgnore]
        public ICollection<ModerationIncident> TargetIncidents { get; set; } = new List<ModerationIncident>();

        public UserModerationProfile? ModerationProfile { get; set; }
    }
}
