using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AICommentModeration.API.Data;
using AICommentModeration.API.DTOs;
using AICommentModeration.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AICommentModeration.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PostsController : ControllerBase
    {
        private readonly ModerationDbContext _dbContext;

        public PostsController(ModerationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        [HttpGet]
        public async Task<ActionResult<List<PostDto>>> GetPosts()
        {
            var posts = await _dbContext.Posts
                .Include(p => p.User)
                .Include(p => p.Comments)
                    .ThenInclude(c => c.User)
                .Include(p => p.Comments)
                    .ThenInclude(c => c.TargetUser)
                .Include(p => p.Comments)
                    .ThenInclude(c => c.ModerationResult)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new PostDto
                {
                    Id = p.Id,
                    UserId = p.UserId,
                    User = p.User != null ? new UserDto
                    {
                        Id = p.User.Id,
                        Username = p.User.Username,
                        DisplayName = p.User.DisplayName,
                        AvatarUrl = p.User.AvatarUrl,
                        Bio = p.User.Bio,
                        Status = p.User.Status
                    } : null,
                    Content = p.Content,
                    MediaUrl = p.MediaUrl,
                    Category = p.Category,
                    LikesCount = p.LikesCount,
                    CreatedAt = p.CreatedAt,
                    Comments = p.Comments
                        .OrderBy(c => c.CreatedAt)
                        .Select(c => new CommentResponseDto
                        {
                            Id = c.Id,
                            PostId = c.PostId,
                            UserId = c.UserId,
                            User = c.User != null ? new UserDto
                            {
                                Id = c.User.Id,
                                Username = c.User.Username,
                                DisplayName = c.User.DisplayName,
                                AvatarUrl = c.User.AvatarUrl,
                                Bio = c.User.Bio,
                                Status = c.User.Status
                            } : null,
                            TargetUserId = c.TargetUserId,
                            TargetUser = c.TargetUser != null ? new UserDto
                            {
                                Id = c.TargetUser.Id,
                                Username = c.TargetUser.Username,
                                DisplayName = c.TargetUser.DisplayName,
                                AvatarUrl = c.TargetUser.AvatarUrl,
                                Bio = c.TargetUser.Bio,
                                Status = c.TargetUser.Status
                            } : null,
                            Content = c.Content,
                            Status = c.Status,
                            CreatedAt = c.CreatedAt,
                            ModerationResult = c.ModerationResult != null ? new ModerationAnalysisResultDto
                            {
                                IsToxic = c.ModerationResult.IsToxic,
                                IsPersonalAttack = c.ModerationResult.IsPersonalAttack,
                                IsThreat = c.ModerationResult.IsThreat,
                                IsHarassment = c.ModerationResult.IsHarassment,
                                IsCyberbullying = c.ModerationResult.IsCyberbullying,
                                Severity = c.ModerationResult.Severity,
                                ToxicityScore = c.ModerationResult.ToxicityScore,
                                Action = c.ModerationResult.Action,
                                Reason = c.ModerationResult.Reason,
                                RewriteSuggestion = c.ModerationResult.RewriteSuggestion,
                                ModelUsed = c.ModerationResult.ModelUsed
                            } : null
                        }).ToList()
                })
                .ToListAsync();

            return Ok(posts);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PostDto>> GetPostById(int id)
        {
            var p = await _dbContext.Posts
                .Include(p => p.User)
                .Include(p => p.Comments)
                    .ThenInclude(c => c.User)
                .Include(p => p.Comments)
                    .ThenInclude(c => c.TargetUser)
                .Include(p => p.Comments)
                    .ThenInclude(c => c.ModerationResult)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (p == null) return NotFound();

            var dto = new PostDto
            {
                Id = p.Id,
                UserId = p.UserId,
                User = p.User != null ? new UserDto
                {
                    Id = p.User.Id,
                    Username = p.User.Username,
                    DisplayName = p.User.DisplayName,
                    AvatarUrl = p.User.AvatarUrl,
                    Bio = p.User.Bio,
                    Status = p.User.Status
                } : null,
                Content = p.Content,
                MediaUrl = p.MediaUrl,
                Category = p.Category,
                LikesCount = p.LikesCount,
                CreatedAt = p.CreatedAt,
                Comments = p.Comments
                    .OrderBy(c => c.CreatedAt)
                    .Select(c => new CommentResponseDto
                    {
                        Id = c.Id,
                        PostId = c.PostId,
                        UserId = c.UserId,
                        User = c.User != null ? new UserDto
                        {
                            Id = c.User.Id,
                            Username = c.User.Username,
                            DisplayName = c.User.DisplayName,
                            AvatarUrl = c.User.AvatarUrl,
                            Bio = c.User.Bio,
                            Status = c.User.Status
                        } : null,
                        TargetUserId = c.TargetUserId,
                        TargetUser = c.TargetUser != null ? new UserDto
                        {
                            Id = c.TargetUser.Id,
                            Username = c.TargetUser.Username,
                            DisplayName = c.TargetUser.DisplayName,
                            AvatarUrl = c.TargetUser.AvatarUrl,
                            Bio = c.TargetUser.Bio,
                            Status = c.TargetUser.Status
                        } : null,
                        Content = c.Content,
                        Status = c.Status,
                        CreatedAt = c.CreatedAt,
                        ModerationResult = c.ModerationResult != null ? new ModerationAnalysisResultDto
                        {
                            IsToxic = c.ModerationResult.IsToxic,
                            IsPersonalAttack = c.ModerationResult.IsPersonalAttack,
                            IsThreat = c.ModerationResult.IsThreat,
                            IsHarassment = c.ModerationResult.IsHarassment,
                            IsCyberbullying = c.ModerationResult.IsCyberbullying,
                            Severity = c.ModerationResult.Severity,
                            ToxicityScore = c.ModerationResult.ToxicityScore,
                            Action = c.ModerationResult.Action,
                            Reason = c.ModerationResult.Reason,
                            RewriteSuggestion = c.ModerationResult.RewriteSuggestion,
                            ModelUsed = c.ModerationResult.ModelUsed
                        } : null
                    }).ToList()
            };

            return Ok(dto);
        }

        [HttpPost]
        public async Task<ActionResult<PostDto>> CreatePost([FromBody] CreatePostRequestDto request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
            {
                return BadRequest(new { error = "Post content cannot be empty." });
            }

            var user = await _dbContext.Users.FindAsync(request.UserId);
            if (user == null)
            {
                return NotFound(new { error = "User not found." });
            }

            var post = new Post
            {
                UserId = request.UserId,
                Content = request.Content,
                MediaUrl = request.MediaUrl,
                Category = string.IsNullOrWhiteSpace(request.Category) ? "General" : request.Category,
                LikesCount = 0,
                CreatedAt = DateTime.UtcNow
            };

            _dbContext.Posts.Add(post);
            await _dbContext.SaveChangesAsync();

            return CreatedAtAction(nameof(GetPostById), new { id = post.Id }, new PostDto
            {
                Id = post.Id,
                UserId = post.UserId,
                User = new UserDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    DisplayName = user.DisplayName,
                    AvatarUrl = user.AvatarUrl,
                    Bio = user.Bio,
                    Status = user.Status
                },
                Content = post.Content,
                MediaUrl = post.MediaUrl,
                Category = post.Category,
                LikesCount = post.LikesCount,
                CreatedAt = post.CreatedAt,
                Comments = new List<CommentResponseDto>()
            });
        }

        [HttpPost("{id}/like")]
        public async Task<ActionResult> LikePost(int id)
        {
            var post = await _dbContext.Posts.FindAsync(id);
            if (post == null) return NotFound();

            post.LikesCount += 1;
            await _dbContext.SaveChangesAsync();

            return Ok(new { likesCount = post.LikesCount });
        }
    }
}
