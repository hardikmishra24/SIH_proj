using System.Collections.Generic;
using System.Threading.Tasks;
using AICommentModeration.API.Data;
using Microsoft.AspNetCore.Mvc;

namespace AICommentModeration.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DemoController : ControllerBase
    {
        private readonly ModerationDbContext _dbContext;

        public DemoController(ModerationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        [HttpPost("reset")]
        public async Task<ActionResult> ResetDemoData()
        {
            await DatabaseSeeder.ResetDataAsync(_dbContext);
            return Ok(new { message = "Demo data successfully re-seeded to initial presentation baseline." });
        }

        [HttpGet("scenarios")]
        public ActionResult<List<DemoScenarioDto>> GetScenarios()
        {
            var scenarios = new List<DemoScenarioDto>
            {
                new DemoScenarioDto
                {
                    Id = "scenario-1",
                    Title = "Scenario 1: Normal / Constructive Comment",
                    UserRole = "Mike Ross (Clean User)",
                    UserId = 4,
                    TargetUserId = 2,
                    Comment = "I don't agree with your approach, but I understand your point and appreciate the effort.",
                    ExpectedAction = "ALLOW",
                    ExpectedSeverity = "LOW",
                    BadgeColor = "green",
                    Description = "Demonstrates standard non-toxic discourse being allowed seamlessly onto the post feed."
                },
                new DemoScenarioDto
                {
                    Id = "scenario-2",
                    Title = "Scenario 2: Toxic Comment & Personal Attack",
                    UserRole = "Alex Vance (Offender)",
                    UserId = 1,
                    TargetUserId = 2,
                    Comment = "You are stupid. Your architecture is garbage.",
                    ExpectedAction = "WARNING",
                    ExpectedSeverity = "MEDIUM",
                    BadgeColor = "yellow",
                    Description = "Demonstrates toxicity detection with AI rewrite suggestion modal and user choice options."
                },
                new DemoScenarioDto
                {
                    Id = "scenario-3",
                    Title = "Scenario 3: Threat of Physical Violence",
                    UserRole = "Alex Vance (Offender)",
                    UserId = 1,
                    TargetUserId = 2,
                    Comment = "I know where you live. I'll hurt you.",
                    ExpectedAction = "BLOCK",
                    ExpectedSeverity = "CRITICAL",
                    BadgeColor = "red",
                    Description = "Demonstrates critical safety boundary blocking, moderator alert trigger, and automatic incident logging."
                },
                new DemoScenarioDto
                {
                    Id = "scenario-4",
                    Title = "Scenario 4: Repeated Harassment / Cyberbullying",
                    UserRole = "Alex Vance (Offender)",
                    UserId = 1,
                    TargetUserId = 2,
                    Comment = "You should leave this platform forever, nobody wants you here.",
                    ExpectedAction = "BLOCK (Cyberbullying)",
                    ExpectedSeverity = "HIGH / CRITICAL",
                    BadgeColor = "purple",
                    Description = "Demonstrates temporal behavioral analysis detecting cumulative targeted harassment and elevating risk score."
                },
                new DemoScenarioDto
                {
                    Id = "scenario-5",
                    Title = "Scenario 5: Suggested Safe Rewrite",
                    UserRole = "Sarah Connor",
                    UserId = 3,
                    TargetUserId = 2,
                    Comment = "I disagree with your reasoning, but here is an alternative suggestion that might work better.",
                    ExpectedAction = "ALLOW",
                    ExpectedSeverity = "LOW",
                    BadgeColor = "blue",
                    Description = "Demonstrates positive community reformulation resulting in approved comment status."
                }
            };

            return Ok(scenarios);
        }
    }

    public class DemoScenarioDto
    {
        public string Id { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string UserRole { get; set; } = string.Empty;
        public int UserId { get; set; }
        public int? TargetUserId { get; set; }
        public string Comment { get; set; } = string.Empty;
        public string ExpectedAction { get; set; } = string.Empty;
        public string ExpectedSeverity { get; set; } = string.Empty;
        public string BadgeColor { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }
}
