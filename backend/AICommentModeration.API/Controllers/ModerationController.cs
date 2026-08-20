using System.Threading.Tasks;
using AICommentModeration.API.DTOs;
using AICommentModeration.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace AICommentModeration.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ModerationController : ControllerBase
    {
        private readonly IModerationService _moderationService;

        public ModerationController(IModerationService moderationService)
        {
            _moderationService = moderationService;
        }

        [HttpPost("analyze")]
        public async Task<ActionResult<ModerationAnalysisResultDto>> AnalyzeComment([FromBody] AnalyzeCommentRequestDto request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
            {
                return BadRequest(new { error = "Comment content cannot be empty." });
            }

            var result = await _moderationService.AnalyzeCommentAsync(request.UserId, request.TargetUserId, request.Content);
            return Ok(result);
        }

        [HttpGet("config")]
        public ActionResult<ModerationConfigDto> GetConfig()
        {
            var config = _moderationService.GetConfiguration();
            return Ok(config);
        }
    }
}
