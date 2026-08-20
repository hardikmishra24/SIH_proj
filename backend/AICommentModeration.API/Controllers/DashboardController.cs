using System.Collections.Generic;
using System.Threading.Tasks;
using AICommentModeration.API.DTOs;
using AICommentModeration.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace AICommentModeration.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly IModerationService _moderationService;

        public DashboardController(IModerationService moderationService)
        {
            _moderationService = moderationService;
        }

        [HttpGet("summary")]
        public async Task<ActionResult<DashboardSummaryDto>> GetSummary()
        {
            var summary = await _moderationService.GetDashboardSummaryAsync();
            return Ok(summary);
        }

        [HttpGet("incidents")]
        public async Task<ActionResult<List<ModerationIncidentDto>>> GetIncidents([FromQuery] int limit = 50)
        {
            var incidents = await _moderationService.GetRecentIncidentsAsync(limit);
            return Ok(incidents);
        }

        [HttpGet("users-at-risk")]
        public async Task<ActionResult<List<UserRiskProfileDto>>> GetUsersAtRisk()
        {
            var users = await _moderationService.GetUsersAtRiskAsync();
            return Ok(users);
        }

        [HttpGet("toxicity-trends")]
        public async Task<ActionResult<List<ToxicityTrendPointDto>>> GetToxicityTrends()
        {
            var trends = await _moderationService.GetToxicityTrendsAsync();
            return Ok(trends);
        }
    }
}
