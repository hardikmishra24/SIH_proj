using Microsoft.EntityFrameworkCore;
using AICommentModeration.API.Models;

namespace AICommentModeration.API.Data
{
    public class ModerationDbContext : DbContext
    {
        public ModerationDbContext(DbContextOptions<ModerationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<Post> Posts => Set<Post>();
        public DbSet<Comment> Comments => Set<Comment>();
        public DbSet<ModerationResult> ModerationResults => Set<ModerationResult>();
        public DbSet<ModerationIncident> ModerationIncidents => Set<ModerationIncident>();
        public DbSet<UserModerationProfile> UserModerationProfiles => Set<UserModerationProfile>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User -> Post (1 to Many)
            modelBuilder.Entity<Post>()
                .HasOne(p => p.User)
                .WithMany(u => u.Posts)
                .HasForeignKey(p => p.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Post -> Comments (1 to Many)
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.Post)
                .WithMany(p => p.Comments)
                .HasForeignKey(c => c.PostId)
                .OnDelete(DeleteBehavior.Cascade);

            // Comment -> Author (User)
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.User)
                .WithMany(u => u.Comments)
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Comment -> TargetUser
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.TargetUser)
                .WithMany()
                .HasForeignKey(c => c.TargetUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Comment -> ModerationResult (1 to 1)
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.ModerationResult)
                .WithOne(m => m.Comment)
                .HasForeignKey<ModerationResult>(m => m.CommentId)
                .OnDelete(DeleteBehavior.Cascade);

            // User -> UserModerationProfile (1 to 1)
            modelBuilder.Entity<User>()
                .HasOne(u => u.ModerationProfile)
                .WithOne(p => p.User)
                .HasForeignKey<UserModerationProfile>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // User -> ModerationIncidents (Author / Offender)
            modelBuilder.Entity<ModerationIncident>()
                .HasOne(i => i.User)
                .WithMany(u => u.ModerationIncidents)
                .HasForeignKey(i => i.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // TargetUser -> ModerationIncidents (Target / Victim)
            modelBuilder.Entity<ModerationIncident>()
                .HasOne(i => i.TargetUser)
                .WithMany(u => u.TargetIncidents)
                .HasForeignKey(i => i.TargetUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // ModerationIncident -> Comment
            modelBuilder.Entity<ModerationIncident>()
                .HasOne(i => i.Comment)
                .WithMany()
                .HasForeignKey(i => i.CommentId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}
