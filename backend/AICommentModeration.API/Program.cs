using System;
using System.IO;
using AICommentModeration.API.AI;
using AICommentModeration.API.Data;
using AICommentModeration.API.Services;
using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

// Automatically load .env file from root or parent directories if present
void LoadDotEnv()
{
    var currentDir = new DirectoryInfo(Directory.GetCurrentDirectory());
    var baseDir = new DirectoryInfo(AppContext.BaseDirectory);

    var dirsToSearch = new List<DirectoryInfo> { currentDir, baseDir };

    foreach (var start in dirsToSearch)
    {
        var cursor = start;
        while (cursor != null)
        {
            var envPath = Path.Combine(cursor.FullName, ".env");
            if (File.Exists(envPath))
            {
                foreach (var line in File.ReadAllLines(envPath))
                {
                    var trimmed = line.Trim();
                    if (string.IsNullOrWhiteSpace(trimmed) || trimmed.StartsWith("#")) continue;
                    var parts = trimmed.Split('=', 2);
                    if (parts.Length == 2)
                    {
                        var key = parts[0].Trim();
                        var val = parts[1].Trim().Trim('"', '\'');
                        Environment.SetEnvironmentVariable(key, val);
                    }
                }
                return;
            }
            cursor = cursor.Parent;
        }
    }
}

LoadDotEnv();

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

// Configure Database (SQL Server / LocalDB with resilient fallback)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? "Server=(localdb)\\mssqllocaldb;Database=AICommentModerationDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True";

builder.Services.AddDbContext<ModerationDbContext>(options =>
{
    try
    {
        options.UseSqlServer(connectionString, sqlOptions =>
        {
            sqlOptions.EnableRetryOnFailure(maxRetryCount: 3, maxRetryDelay: TimeSpan.FromSeconds(2), errorNumbersToAdd: null);
        });
    }
    catch
    {
        options.UseSqlite("Data Source=AICommentModeration.db");
    }
});

// Configure CORS for React UI
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Register HTTP Client for Gemini API
builder.Services.AddHttpClient<IGeminiModerationService, GeminiModerationService>(client =>
{
    client.Timeout = TimeSpan.FromSeconds(15);
});

// Register Domain Services
builder.Services.AddScoped<IRuleBasedModerationService, RuleBasedModerationService>();
builder.Services.AddScoped<IBehavioralAnalysisService, BehavioralAnalysisService>();
builder.Services.AddScoped<IModerationService, ModerationService>();

// Add Swagger / OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "AI Comment Moderation API", Version = "v1", Description = "Full-stack AI-powered social media comment moderation & cyberbullying detection platform API" });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();

// Seed Database automatically on startup
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    try
    {
        var context = services.GetRequiredService<ModerationDbContext>();
        try
        {
            await DatabaseSeeder.SeedAsync(context);
            logger.LogInformation("Database verified and seeded successfully.");
        }
        catch (Exception dbEx)
        {
            logger.LogWarning(dbEx, "Primary database connection failed. Falling back to SQLite local database.");
            // Switch to SQLite in runtime fallback if SQL Server is not running
            var sqliteOptions = new DbContextOptionsBuilder<ModerationDbContext>()
                .UseSqlite("Data Source=AICommentModeration.db")
                .Options;
            using var fallbackContext = new ModerationDbContext(sqliteOptions);
            await DatabaseSeeder.SeedAsync(fallbackContext);
            logger.LogInformation("SQLite fallback database initialized and seeded successfully.");
        }
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "An error occurred during database seeding.");
    }
}

app.Run();
