using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AICommentModeration.API.Data;
using AICommentModeration.API.DTOs;
using AICommentModeration.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AICommentModeration.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CommentsController : ControllerBase
    {
        private readonly IModerationService _moderationService;
        private readonly ModerationDbContext _dbContext;

        public CommentsController(
            IModerationService moderationService,
            ModerationDbContext dbContext)
        {
            _moderationService = moderationService;
            _dbContext = dbContext;
        }

        [HttpGet("/api/posts/{postId}/comments")]
        public async Task<ActionResult<List<CommentResponseDto>>> GetCommentsByPostId(int postId)
        {
            var comments = await _dbContext.Comments
                .Include(c => c.User)
                .Include(c => c.TargetUser)
                .Include(c => c.ModerationResult)
                .Where(c => c.PostId == postId)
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
                })
                .ToListAsync();

            return Ok(comments);
        }

        [HttpGet("history")]
        public async Task<ActionResult<List<CommentResponseDto>>> GetCommentHistory([FromQuery] int limit = 100)
        {
            var comments = await _dbContext.Comments
                .Include(c => c.User)
                .Include(c => c.TargetUser)
                .Include(c => c.ModerationResult)
                .OrderByDescending(c => c.CreatedAt)
                .Take(limit)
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
                })
                .ToListAsync();

            return Ok(comments);
        }

        [HttpDelete("history")]
        public async Task<ActionResult> ClearHistory()
        {
            await DatabaseSeeder.ClearAllHistoryAsync(_dbContext);
            return Ok(new { message = "All saved comment history has been cleared successfully." });
        }

        [HttpPost]
        public async Task<ActionResult<CommentResponseDto>> CreateComment([FromBody] CreateCommentRequestDto request)
        {
            try
            {
                var result = await _moderationService.ProcessAndSaveCommentAsync(request);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "An internal error occurred while creating the comment.", details = ex.Message });
            }
        }
    }
}
