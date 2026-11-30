using JoinCampaign.Api.Data;
using JoinCampaign.Api.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.Sqlite;

var builder = WebApplication.CreateBuilder(args);

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? [];

var campaignConnection = new SqliteConnectionStringBuilder(
    builder.Configuration.GetConnectionString("Campaigns") ?? "Data Source=JoinCampaign.db");
if (campaignConnection.DataSource != ":memory:" &&
    !Path.IsPathRooted(campaignConnection.DataSource))
{
    campaignConnection.DataSource = Path.GetFullPath(
        campaignConnection.DataSource,
        builder.Environment.ContentRootPath);
}

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod());
});
builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddDbContext<CampaignDbContext>(options =>
    options.UseSqlite(campaignConnection.ConnectionString));
builder.Services.AddScoped<ICampaignService, CampaignService>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseCors();
app.MapControllers();

await CampaignDatabaseInitializer.InitializeAsync(app.Services);

app.Run();
