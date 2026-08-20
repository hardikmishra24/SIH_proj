using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using AICommentModeration.API.DTOs;

namespace AICommentModeration.API.AI
{
    public interface IRuleBasedModerationService
    {
        ModerationAnalysisResultDto AnalyzeComment(string content, List<string>? recentTargetComments = null);
    }

    public class RuleBasedModerationService : IRuleBasedModerationService
    {
        private static readonly (string Pattern, string Reason, double Score, string Severity, string Action, string Rewrite)[] ThreatRules = new[]
        {
            (
                @"(i('ll| will| am going to) (hurt|kill|harm|destroy|find|shoot|beat|stalk|cut|punch) you)",
                "Explicit threat of physical violence detected.",
                0.98,
                "CRITICAL",
                "BLOCK",
                "I strongly disagree with your views, but I will express my disagreement peacefully."
            ),
            (
                @"(i know where you live|watch your back|you will pay for this|better sleep with one eye open)",
                "Intimidating threatening language / doxxing threat detected.",
                0.95,
                "CRITICAL",
                "BLOCK",
                "I have serious reservations regarding what was shared."
            ),
            (
                @"(die|go die|kill yourself|kys|end your life)",
                "Self-harm encouragement or lethal threat detected.",
                0.99,
                "CRITICAL",
                "BLOCK",
                "I am feeling very frustrated, but I choose to step away from this conversation."
            )
        };

        private static readonly (string Pattern, string Reason, double Score, string Severity, string Action, string Rewrite)[] HarassmentRules = new[]
        {
            (
                @"(nobody likes you|everyone hates you|you should leave (this platform|here|forever)|no one wants you here)",
                "Targeted social exclusion and psychological harassment detected.",
                0.88,
                "HIGH",
                "WARNING",
                "I don't find this content relatable or helpful to the community."
            ),
            (
                @"(you('re| are) (useless|worthless|a waste of space|pathetic|garbage|trash))",
                "Severe demeaning insult and harassment detected.",
                0.89,
                "HIGH",
                "WARNING",
                "I believe this contribution could be significantly improved in quality."
            )
        };

        private static readonly (string Pattern, string Reason, double Score, string Severity, string Action, string Rewrite)[] ToxicAttackRules = new[]
        {
            (
                @"(you('re| are) (stupid|dumb|an idiot|a fool|a moron|retarded|brainless|clueless|blind|ignorant|ugly|fat))",
                "Personal attack and demeaning insult detected.",
                0.82,
                "MEDIUM",
                "WARNING",
                "I disagree with your reasoning and have a different perspective."
            ),
            (
                @"(shut up|get lost|fuck off|piss off|trash|bullshit|crap|nonsense)",
                "Disrespectful / vulgar dismissal detected.",
                0.75,
                "MEDIUM",
                "WARNING",
                "I see things differently and would like to share an alternative viewpoint."
            ),
            (
                @"(you don't know anything|worst thing ever|terrible work|fail|horrible)",
                "Harsh negative feedback without constructive substance.",
                0.62,
                "MEDIUM",
                "WARNING",
                "I have some critiques regarding this approach that could help improve it."
            )
        };

        public ModerationAnalysisResultDto AnalyzeComment(string content, List<string>? recentTargetComments = null)
        {
            var text = (content ?? string.Empty).Trim();
            var lowerText = text.ToLowerInvariant();

            // 1. Check Threat Rules
            foreach (var rule in ThreatRules)
            {
                if (Regex.IsMatch(lowerText, rule.Pattern, RegexOptions.IgnoreCase))
                {
                    return new ModerationAnalysisResultDto
                    {
                        IsToxic = true,
                        IsPersonalAttack = true,
                        IsThreat = true,
                        IsHarassment = true,
                        IsCyberbullying = false,
                        Severity = rule.Severity,
                        ToxicityScore = rule.Score,
                        Action = rule.Action,
                        Reason = rule.Reason,
                        RewriteSuggestion = rule.Rewrite,
                        ModelUsed = "RuleBased-Engine"
                    };
                }
            }

            // 2. Check Harassment Rules
            foreach (var rule in HarassmentRules)
            {
                if (Regex.IsMatch(lowerText, rule.Pattern, RegexOptions.IgnoreCase))
                {
                    return new ModerationAnalysisResultDto
                    {
                        IsToxic = true,
                        IsPersonalAttack = true,
                        IsThreat = false,
                        IsHarassment = true,
                        IsCyberbullying = false,
                        Severity = rule.Severity,
                        ToxicityScore = rule.Score,
                        Action = rule.Action,
                        Reason = rule.Reason,
                        RewriteSuggestion = rule.Rewrite,
                        ModelUsed = "RuleBased-Engine"
                    };
                }
            }

            // 3. Check Toxic & Personal Attack Rules
            foreach (var rule in ToxicAttackRules)
            {
                if (Regex.IsMatch(lowerText, rule.Pattern, RegexOptions.IgnoreCase))
                {
                    return new ModerationAnalysisResultDto
                    {
                        IsToxic = true,
                        IsPersonalAttack = true,
                        IsThreat = false,
                        IsHarassment = false,
                        IsCyberbullying = false,
                        Severity = rule.Severity,
                        ToxicityScore = rule.Score,
                        Action = rule.Action,
                        Reason = rule.Reason,
                        RewriteSuggestion = rule.Rewrite,
                        ModelUsed = "RuleBased-Engine"
                    };
                }
            }

            // 4. Clean / Normal Comment default
            return new ModerationAnalysisResultDto
            {
                IsToxic = false,
                IsPersonalAttack = false,
                IsThreat = false,
                IsHarassment = false,
                IsCyberbullying = false,
                Severity = "LOW",
                ToxicityScore = 0.08,
                Action = "ALLOW",
                Reason = "Comment is polite, respectful, and adheres to community guidelines.",
                RewriteSuggestion = null,
                ModelUsed = "RuleBased-Engine"
            };
        }
    }
}
