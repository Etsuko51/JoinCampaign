using JoinCampaign.Api.Data;
using JoinCampaign.Api.Services;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.Sqlite;
using System.Net;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

var apiPermitLimit = builder.Configuration.GetValue("ApiRateLimit:PermitLimit", 120);
var apiWindowMinutes = builder.Configuration.GetValue("ApiRateLimit:WindowMinutes", 1);
var campaignCreationPermitLimit = builder.Configuration.GetValue(
    "CampaignCreationRateLimit:PermitLimit",
    5);
var campaignCreationWindowMinutes = builder.Configuration.GetValue(
    "CampaignCreationRateLimit:WindowMinutes",
    15);
var campaignReadPermitLimit = builder.Configuration.GetValue(
    "CampaignReadRateLimit:PermitLimit",
    60);
var campaignReadWindowMinutes = builder.Configuration.GetValue(
    "CampaignReadRateLimit:WindowMinutes",
    1);
if (apiPermitLimit < 1 ||
    apiWindowMinutes < 1 ||
    campaignCreationPermitLimit < 1 ||
    campaignCreationWindowMinutes < 1 ||
    campaignReadPermitLimit < 1 ||
    campaignReadWindowMinutes < 1)
{
    throw new InvalidOperationException(
        "API rate-limit values must be greater than zero.");
}

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? [];
if (allowedOrigins.Length == 0)
{
    throw new InvalidOperationException(
        "Cors:AllowedOrigins must contain at least one allowed frontend origin.");
}

var knownProxies = builder.Configuration
    .GetSection("ForwardedHeaders:KnownProxies")
    .Get<string[]>() ?? [];
var httpsPort = builder.Configuration.GetValue("Https:Port", 443);
if (httpsPort is < 1 or > 65535)
{
    throw new InvalidOperationException("Https:Port must be between 1 and 65535.");
}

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
            .WithMethods("GET", "POST")
            .WithHeaders("Content-Type"));
});
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardLimit = 1;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();

    if (knownProxies.Length == 0)
    {
        options.ForwardedHeaders = ForwardedHeaders.None;
        return;
    }

    options.ForwardedHeaders =
        ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    foreach (var proxyAddress in knownProxies)
    {
        if (!IPAddress.TryParse(proxyAddress, out var parsedProxyAddress))
        {
            throw new InvalidOperationException(
                $"ForwardedHeaders:KnownProxies contains an invalid IP address: '{proxyAddress}'.");
        }

        options.KnownProxies.Add(parsedProxyAddress);
    }
});
builder.Services.AddHttpsRedirection(options =>
{
    options.HttpsPort = httpsPort;
    options.RedirectStatusCode = StatusCodes.Status307TemporaryRedirect;
});
builder.Services.AddHsts(options =>
{
    options.MaxAge = TimeSpan.FromDays(365);
});
builder.Services.AddRateLimiter(options =>
{
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(
        httpContext => RateLimitPartition.GetSlidingWindowLimiter(
            GetClientAddress(httpContext),
            _ => CreateSlidingWindowOptions(apiPermitLimit, apiWindowMinutes)));
    options.AddPolicy("campaign-read", httpContext =>
        RateLimitPartition.GetSlidingWindowLimiter(
            GetClientAddress(httpContext),
            _ => CreateSlidingWindowOptions(
                campaignReadPermitLimit,
                campaignReadWindowMinutes)));
    options.AddPolicy("campaign-creation", httpContext =>
        RateLimitPartition.GetSlidingWindowLimiter(
            GetClientAddress(httpContext),
            _ => CreateSlidingWindowOptions(
                campaignCreationPermitLimit,
                campaignCreationWindowMinutes)));
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, cancellationToken) =>
    {
        var policyName = context.HttpContext.GetEndpoint()?.Metadata
            .GetMetadata<EnableRateLimitingAttribute>()?.PolicyName;
        var (title, detail) = policyName switch
        {
            "campaign-read" => (
                "Too many campaign read requests",
                "Please wait before requesting campaign data again."),
            "campaign-creation" => (
                "Too many campaign creation requests",
                "Please wait before trying to create another campaign."),
            _ => (
                "Too many API requests",
                "Please wait before making more requests.")
        };
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
        {
            context.HttpContext.Response.Headers["Retry-After"] =
                Math.Ceiling(retryAfter.TotalSeconds).ToString(
                    System.Globalization.CultureInfo.InvariantCulture);
        }

        await context.HttpContext.Response.WriteAsJsonAsync(
            new ProblemDetails
            {
                Status = StatusCodes.Status429TooManyRequests,
                Title = title,
                Detail = detail
            },
            cancellationToken);
    };
});
builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddDbContext<CampaignDbContext>(options =>
    options.UseSqlite(campaignConnection.ConnectionString));
builder.Services.AddScoped<ICampaignService, CampaignService>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseForwardedHeaders();
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}
app.UseStatusCodePages();
app.UseRouting();
app.UseCors();
app.Use(async (context, next) =>
{
    if (context.Connection.RemoteIpAddress is null)
    {
        app.Logger.LogError(
            "Request from {RequestPath} has no remote IP address; rejecting because API rate limits require a client address.",
            context.Request.Path);
        context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        await context.Response.WriteAsJsonAsync(
            new ProblemDetails
            {
                Status = StatusCodes.Status503ServiceUnavailable,
                Title = "Client address unavailable",
                Detail = "The API cannot apply request limits without a client address."
            });
        return;
    }

    await next();
});
app.UseRateLimiter();
app.MapControllers();

await CampaignDatabaseInitializer.InitializeAsync(app.Services);

app.Run();

static string GetClientAddress(HttpContext httpContext)
{
    var remoteIpAddress = httpContext.Connection.RemoteIpAddress;
    if (remoteIpAddress is null)
    {
        throw new InvalidOperationException(
            "A client IP address is required to apply API rate limits.");
    }

    return remoteIpAddress.ToString();
}

static SlidingWindowRateLimiterOptions CreateSlidingWindowOptions(
    int permitLimit,
    int windowMinutes)
{
    return new SlidingWindowRateLimiterOptions
    {
        PermitLimit = permitLimit,
        Window = TimeSpan.FromMinutes(windowMinutes),
        SegmentsPerWindow = 3,
        QueueLimit = 0,
        AutoReplenishment = true
    };
}
