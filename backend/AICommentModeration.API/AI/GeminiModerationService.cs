using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using AICommentModeration.API.DTOs;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace AICommentModeration.API.AI
{
    public interface IGeminiModerationService
    {
        Task<(bool Success, ModerationAnalysisResultDto? Result, string ErrorMessage)> AnalyzeCommentAsync(
            string commentContent, 
            string? targetUsername = null, 
            List<string>? recentTargetComments = null);
        bool IsConfigured { get; }
        string ModelName { get; }
    }

    public class GeminiModerationService : IGeminiModerationService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly ILogger<GeminiModerationService> _logger;
        private readonly string? _apiKey;
        private readonly string _modelName;

        public bool IsConfigured => !string.IsNullOrWhiteSpace(_apiKey) && _apiKey != "YOUR_GEMINI_API_KEY_HERE";
        public string ModelName => _modelName;

        public GeminiModerationService(
            HttpClient httpClient,
            IConfiguration configuration,
            ILogger<GeminiModerationService> logger)
        {
            _httpClient = httpClient;
            _configuration = configuration;
            _logger = logger;

            var key = Environment.GetEnvironmentVariable("GEMINI_API_KEY");
            if (string.IsNullOrWhiteSpace(key))
            {
                key = _configuration["Gemini:ApiKey"] ?? _configuration["GEMINI_API_KEY"];
            }
            _apiKey = key;

            var model = Environment.GetEnvironmentVariable("GEMINI_MODEL");
            if (string.IsNullOrWhiteSpace(model))
            {
                model = _configuration["Gemini:Model"] ?? "gemini-1.5-flash";
            }
            _modelName = model;
        }

        public async Task<(bool Success, ModerationAnalysisResultDto? Result, string ErrorMessage)> AnalyzeCommentAsync(
            string commentContent, 
            string? targetUsername = null, 
            List<string>? recentTargetComments = null)
        {
            if (!IsConfigured)
            {
                return (false, null, "Gemini API key is not configured.");
            }

            try
            {
                var historyContext = string.Empty;
                if (recentTargetComments != null && recentTargetComments.Count > 0)
                {
                    historyContext = "\nPREVIOUS COMMENTS BY THIS AUTHOR TOWARDS TARGET (" + (targetUsername ?? "User") + "):\n" +
                                     string.Join("\n", recentTargetComments.ConvertAll(c => "- " + c));
                }

                var prompt = $@"
You are an advanced AI Content Moderation & Cyberbullying Detection Engine for a social media platform.
Analyze the following user comment and its history context.

COMMENT CONTENT:
""{commentContent}""
{historyContext}

EVALUATION INSTRUCTIONS:
1. Detect toxicity, personal attack, harassment, threats, hate speech, and cyberbullying indicators.
2. If there are multiple abusive comments in history against the same target, flag IsCyberbullying as true.
3. Compute a toxicityScore from 0.00 (clean) to 1.00 (extremely abusive).
4. Assign severity: 'LOW', 'MEDIUM', 'HIGH', or 'CRITICAL'.
5. Assign recommended action:
   - 'ALLOW': clean or healthy disagreement.
   - 'WARNING': mild/medium toxicity or personal attack (provide a safe, polite rewriteSuggestion).
   - 'BLOCK': severe toxicity, threats of violence, hate speech, or explicit harassment.
   - 'FLAG_FOR_REVIEW': edge cases or subtle repetitive cyberbullying.
6. Provide a concise, professional explanation for the reason.
7. Provide a 'rewriteSuggestion' if action is WARNING or BLOCK, converting the intent into a constructive, non-offensive critique. If clean, leave null.

RESPOND ONLY WITH STRICT RAW JSON (no markdown formatting, no code ticks, no comments):
{{
  ""isToxic"": boolean,
  ""isPersonalAttack"": boolean,
  ""isThreat"": boolean,
  ""isHarassment"": boolean,
  ""isCyberbullying"": boolean,
  ""severity"": ""LOW"" | ""MEDIUM"" | ""HIGH"" | ""CRITICAL"",
  ""toxicityScore"": number (0.0 to 1.0),
  ""action"": ""ALLOW"" | ""WARNING"" | ""BLOCK"" | ""FLAG_FOR_REVIEW"",
  ""reason"": ""string explanation"",
  ""rewriteSuggestion"": ""string or null""
}}";

                var requestBody = new
                {
                    contents = new[]
                    {
                        new
                        {
                            parts = new[]
                            {
                                new { text = prompt }
                            }
                        }
                    },
                    generationConfig = new
                    {
                        temperature = 0.1,
                        responseMimeType = "application/json"
                    }
                };

                var jsonPayload = JsonSerializer.Serialize(requestBody);
                var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_modelName}:generateContent?key={_apiKey}";

                var content = new StringContent(jsonPayload, Encoding.UTF8, "application/json");
                var response = await _httpClient.PostAsync(url, content);

                if (!response.IsSuccessStatusCode)
                {
                    var errBody = await response.Content.ReadAsStringAsync();
                    _logger.LogWarning("Gemini API returned error code {StatusCode}: {ErrorBody}", response.StatusCode, errBody);
                    return (false, null, $"Gemini API error: {response.StatusCode}");
                }

                var responseString = await response.Content.ReadAsStringAsync();
                using var doc = JsonDocument.Parse(responseString);
                
                var candidates = doc.RootElement.GetProperty("candidates");
                if (candidates.GetArrayLength() == 0)
                {
                    return (false, null, "No candidate response from Gemini.");
                }

                var rawText = candidates[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString();

                if (string.IsNullOrWhiteSpace(rawText))
                {
                    return (false, null, "Empty response text from Gemini.");
                }

                // Clean markdown code fence if present
                var cleanedJson = rawText.Trim();
                if (cleanedJson.StartsWith("```json"))
                {
                    cleanedJson = cleanedJson.Substring(7);
                }
                if (cleanedJson.StartsWith("```"))
                {
                    cleanedJson = cleanedJson.Substring(3);
                }
                if (cleanedJson.EndsWith("```"))
                {
                    cleanedJson = cleanedJson.Substring(0, cleanedJson.Length - 3);
                }
                cleanedJson = cleanedJson.Trim();

                var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                var parsedResult = JsonSerializer.Deserialize<ModerationAnalysisResultDto>(cleanedJson, options);

                if (parsedResult != null)
                {
                    parsedResult.ModelUsed = $"Gemini ({_modelName})";
                    return (true, parsedResult, string.Empty);
                }

                return (false, null, "Failed to parse structured JSON from Gemini.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Exception while calling Gemini API.");
                return (false, null, ex.Message);
            }
        }
    }
}
