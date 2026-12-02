using JoinCampaign.Api.DTOs;
using JoinCampaign.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace JoinCampaign.Api.Controllers;

/// <summary>Provides campaign detail endpoints.</summary>
[ApiController]
[Route("api/campaigns")]
public sealed class CampaignsController(ICampaignService campaignService) : ControllerBase
{
    /// <summary>Gets all campaigns and their related events.</summary>
    /// <param name="cancellationToken">The request cancellation token.</param>
    /// <returns>All campaigns and their events.</returns>
    [HttpGet]
    [EnableRateLimiting("campaign-read")]
    [ProducesResponseType(typeof(IReadOnlyList<CampaignResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status429TooManyRequests)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<IReadOnlyList<CampaignResponse>>> GetAll(
        CancellationToken cancellationToken)
    {
        var campaigns = await campaignService.GetAllAsync(cancellationToken);
        return Ok(campaigns);
    }

    /// <summary>Gets a campaign and its related events.</summary>
    /// <param name="id">The campaign identifier.</param>
    /// <param name="cancellationToken">The request cancellation token.</param>
    /// <returns>The campaign and its events, or 404 when it does not exist.</returns>
    [HttpGet("{id:int}")]
    [EnableRateLimiting("campaign-read")]
    [ProducesResponseType(typeof(CampaignResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status429TooManyRequests)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<CampaignResponse>> GetById(
        int id,
        CancellationToken cancellationToken)
    {
        var campaign = await campaignService.GetByIdAsync(id, cancellationToken);
        return campaign is null ? NotFound() : Ok(campaign);
    }

    /// <summary>Creates a campaign.</summary>
    /// <param name="request">The campaign details.</param>
    /// <param name="cancellationToken">The request cancellation token.</param>
    /// <returns>The created campaign.</returns>
    [HttpPost]
    [EnableRateLimiting("campaign-creation")]
    [RequestSizeLimit(16_384)]
    [ProducesResponseType(typeof(CampaignResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status429TooManyRequests)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<CampaignResponse>> Create(
        CreateCampaignRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var campaign = await campaignService.CreateAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = campaign.Id }, campaign);
        }
        catch (CampaignNameAlreadyExistsException)
        {
            var problem = new ValidationProblemDetails(
                new Dictionary<string, string[]>
                {
                    [nameof(request.Name)] = ["A campaign with this name already exists."]
                })
            {
                Status = StatusCodes.Status409Conflict,
                Title = "Campaign name already exists",
                Instance = HttpContext.Request.Path
            };

            return Conflict(problem);
        }
    }
}
