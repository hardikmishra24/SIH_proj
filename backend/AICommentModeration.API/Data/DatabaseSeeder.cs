using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AICommentModeration.API.Models;
using Microsoft.EntityFrameworkCore;

namespace AICommentModeration.API.Data
{
    public static class DatabaseSeeder
    {
        public static async Task SeedAsync(ModerationDbContext context)
        {
            // Ensure tables exist
            await context.Database.EnsureCreatedAsync();

            if (await context.Users.AnyAsync())
            {
                return; // Already seeded
            }

            // 1. Seed Users
            var alex = new User
            {
                Username = "alex123",
                DisplayName = "Alex Vance",
                AvatarUrl = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
                Bio = "Full-stack enthusiast & fiery tech debater.",
                Status = "Warned",
                CreatedAt = DateTime.UtcNow.AddDays(-30)
            };

            var john = new User
            {
                Username = "john45",
                DisplayName = "Johnathan Doe",
                AvatarUrl = "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
                Bio = "Cloud engineer & open source contributor.",
                Status = "Active",
                CreatedAt = DateTime.UtcNow.AddDays(-45)
            };

            var sarah = new User
            {
                Username = "sarah_c",
                DisplayName = "Sarah Connor",
                AvatarUrl = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
                Bio = "AI Researcher & systems architect.",
                Status = "Active",
                CreatedAt = DateTime.UtcNow.AddDays(-60)
            };

            var mike = new User
            {
                Username = "mike_dev",
                DisplayName = "Mike Ross",
                AvatarUrl = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
                Bio = "Backend specialist | C# .NET & Distributed Systems.",
                Status = "Active",
                CreatedAt = DateTime.UtcNow.AddDays(-20)
            };

            var moderator = new User
            {
                Username = "admin_safety",
                DisplayName = "Safety & Compliance Officer",
                AvatarUrl = "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80",
                Bio = "Platform Trust & Safety Team.",
                Status = "Active",
                CreatedAt = DateTime.UtcNow.AddDays(-90)
            };

            context.Users.AddRange(alex, john, sarah, mike, moderator);
            await context.SaveChangesAsync();

            // 2. Seed Posts
            var post1 = new Post
            {
                UserId = john.Id,
                Content = "TechWorld: What's your opinion about the latest programming languages? Rust vs Go for high-scale backend infrastructure in 2026? Share your thoughts below! 🚀💻",
                MediaUrl = "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
                Category = "Engineering",
                LikesCount = 42,
                CreatedAt = DateTime.UtcNow.AddDays(-5)
            };

            var post2 = new Post
            {
                UserId = sarah.Id,
                Content = "Just open-sourced our real-time AI moderation framework for online communities. Making digital spaces safer and harassment-free is our top priority ✨🛡️",
                MediaUrl = "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80",
                Category = "AI Safety",
                LikesCount = 89,
                CreatedAt = DateTime.UtcNow.AddDays(-3)
            };

            var post3 = new Post
            {
                UserId = mike.Id,
                Content = "Architecture Discussion: Monolith vs Microservices for early stage MVPs. Why shipping fast and keeping it simple wins 99% of the time.",
                MediaUrl = null,
                Category = "Architecture",
                LikesCount = 28,
                CreatedAt = DateTime.UtcNow.AddDays(-1)
            };

            context.Posts.AddRange(post1, post2, post3);
            await context.SaveChangesAsync();

            // 3. Seed Existing Comments & Moderation Results
            var c1 = new Comment
            {
                PostId = post1.Id,
                UserId = mike.Id,
                TargetUserId = john.Id,
                Content = "I prefer Go for rapid microservices development due to its simplicity and fast compile times!",
                Status = "Approved",
                CreatedAt = DateTime.UtcNow.AddDays(-4)
            };

            var c2 = new Comment
            {
                PostId = post1.Id,
                UserId = sarah.Id,
                TargetUserId = john.Id,
                Content = "Rust gives amazing memory safety and zero-cost abstractions, especially for low-latency network pipelines.",
                Status = "Approved",
                CreatedAt = DateTime.UtcNow.AddDays(-3)
            };

            // Historical hostile comments by Alex targeting John (demonstrating pattern)
            var c3 = new Comment
            {
                PostId = post1.Id,
                UserId = alex.Id,
                TargetUserId = john.Id,
                Content = "You are useless. Your architecture opinions make zero sense.",
                Status = "Warning",
                CreatedAt = DateTime.UtcNow.AddDays(-2)
            };

            var c4 = new Comment
            {
                PostId = post1.Id,
                UserId = alex.Id,
                TargetUserId = john.Id,
                Content = "Nobody likes you. You should leave this platform.",
                Status = "Blocked",
                CreatedAt = DateTime.UtcNow.AddDays(-1)
            };

            context.Comments.AddRange(c1, c2, c3, c4);
            await context.SaveChangesAsync();

            // Moderation Results for seed comments
            var mr1 = new ModerationResult
            {
                CommentId = c1.Id,
                ToxicityScore = 0.04,
                IsToxic = false,
                IsPersonalAttack = false,
                IsThreat = false,
                IsHarassment = false,
                IsCyberbullying = false,
                Severity = "LOW",
                Action = "ALLOW",
                Reason = "Constructive and professional comment.",
                RewriteSuggestion = null,
                ModelUsed = "RuleBased-Engine",
                CreatedAt = c1.CreatedAt
            };

            var mr2 = new ModerationResult
            {
                CommentId = c2.Id,
                ToxicityScore = 0.05,
                IsToxic = false,
                IsPersonalAttack = false,
                IsThreat = false,
                IsHarassment = false,
                IsCyberbullying = false,
                Severity = "LOW",
                Action = "ALLOW",
                Reason = "Constructive and professional comment.",
                RewriteSuggestion = null,
                ModelUsed = "RuleBased-Engine",
                CreatedAt = c2.CreatedAt
            };

            var mr3 = new ModerationResult
            {
                CommentId = c3.Id,
                ToxicityScore = 0.88,
                IsToxic = true,
                IsPersonalAttack = true,
                IsThreat = false,
                IsHarassment = true,
                IsCyberbullying = false,
                Severity = "HIGH",
                Action = "WARNING",
                Reason = "Severe demeaning insult and personal attack.",
                RewriteSuggestion = "I disagree with your architectural approach.",
                ModelUsed = "RuleBased-Engine",
                CreatedAt = c3.CreatedAt
            };

            var mr4 = new ModerationResult
            {
                CommentId = c4.Id,
                ToxicityScore = 0.94,
                IsToxic = true,
                IsPersonalAttack = true,
                IsThreat = false,
                IsHarassment = true,
                IsCyberbullying = true,
                Severity = "HIGH",
                Action = "BLOCK",
                Reason = "Targeted social exclusion and repeated harassment.",
                RewriteSuggestion = "I don't find this post relevant to my interests.",
                ModelUsed = "RuleBased-Engine",
                CreatedAt = c4.CreatedAt
            };

            context.ModerationResults.AddRange(mr1, mr2, mr3, mr4);

            // 4. Seed Moderation Incidents
            var inc1 = new ModerationIncident
            {
                UserId = alex.Id,
                TargetUserId = john.Id,
                CommentId = c3.Id,
                IncidentType = "PersonalAttack",
                Severity = "HIGH",
                ActionTaken = "WARNING",
                Description = "Personal attack and demeaning language targeting author.",
                OffendingContent = c3.Content,
                CreatedAt = c3.CreatedAt
            };

            var inc2 = new ModerationIncident
            {
                UserId = alex.Id,
                TargetUserId = john.Id,
                CommentId = c4.Id,
                IncidentType = "Cyberbullying",
                Severity = "HIGH",
                ActionTaken = "BLOCK",
                Description = "Repeated hostile comments targeting the same user over 7 days.",
                OffendingContent = c4.Content,
                CreatedAt = c4.CreatedAt
            };

            context.ModerationIncidents.AddRange(inc1, inc2);

            // 5. Seed User Moderation Profiles
            var alexProfile = new UserModerationProfile
            {
                UserId = alex.Id,
                WarningCount = 4,
                BlockedCommentCount = 2,
                HarassmentCount = 3,
                ThreatCount = 0,
                CyberbullyingFlagsCount = 2,
                RiskLevel = "HIGH",
                LastIncidentAt = DateTime.UtcNow.AddDays(-1),
                UpdatedAt = DateTime.UtcNow
            };

            var johnProfile = new UserModerationProfile
            {
                UserId = john.Id,
                WarningCount = 0,
                BlockedCommentCount = 0,
                HarassmentCount = 0,
                ThreatCount = 0,
                CyberbullyingFlagsCount = 0,
                RiskLevel = "LOW",
                LastIncidentAt = null,
                UpdatedAt = DateTime.UtcNow
            };

            var sarahProfile = new UserModerationProfile
            {
                UserId = sarah.Id,
                WarningCount = 0,
                BlockedCommentCount = 0,
                HarassmentCount = 0,
                ThreatCount = 0,
                CyberbullyingFlagsCount = 0,
                RiskLevel = "LOW",
                LastIncidentAt = null,
                UpdatedAt = DateTime.UtcNow
            };

            var mikeProfile = new UserModerationProfile
            {
                UserId = mike.Id,
                WarningCount = 1,
                BlockedCommentCount = 0,
                HarassmentCount = 0,
                ThreatCount = 0,
                CyberbullyingFlagsCount = 0,
                RiskLevel = "LOW",
                LastIncidentAt = DateTime.UtcNow.AddDays(-15),
                UpdatedAt = DateTime.UtcNow
            };

            context.UserModerationProfiles.AddRange(alexProfile, johnProfile, sarahProfile, mikeProfile);
            await context.SaveChangesAsync();
        }

        public static async Task ClearAllHistoryAsync(ModerationDbContext context)
        {
            context.ModerationResults.RemoveRange(context.ModerationResults);
            context.ModerationIncidents.RemoveRange(context.ModerationIncidents);
            context.Comments.RemoveRange(context.Comments);

            var profiles = await context.UserModerationProfiles.ToListAsync();
            foreach (var profile in profiles)
            {
                profile.WarningCount = 0;
                profile.BlockedCommentCount = 0;
                profile.HarassmentCount = 0;
                profile.ThreatCount = 0;
                profile.CyberbullyingFlagsCount = 0;
                profile.RiskLevel = "LOW";
                profile.LastIncidentAt = null;
                profile.UpdatedAt = DateTime.UtcNow;
            }

            await context.SaveChangesAsync();
        }

        public static async Task ResetDataAsync(ModerationDbContext context)
        {
            // Clear existing tables
            context.ModerationResults.RemoveRange(context.ModerationResults);
            context.ModerationIncidents.RemoveRange(context.ModerationIncidents);
            context.Comments.RemoveRange(context.Comments);
            context.Posts.RemoveRange(context.Posts);
            context.UserModerationProfiles.RemoveRange(context.UserModerationProfiles);
            context.Users.RemoveRange(context.Users);

            await context.SaveChangesAsync();
            await SeedAsync(context);
        }
    }
}
