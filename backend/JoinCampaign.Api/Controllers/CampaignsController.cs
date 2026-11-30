using JoinCampaign.Api.DTOs;
using JoinCampaign.Api.Services;
using Microsoft.AspNetCore.Mvc;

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
    [ProducesResponseType(typeof(IReadOnlyList<CampaignResponse>), StatusCodes.Status200OK)]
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
    [ProducesResponseType(typeof(CampaignResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CampaignResponse>> GetById(
        int id,
        CancellationToken cancellationToken)
    {
        var campaign = await campaignService.GetByIdAsync(id, cancellationToken);
        return campaign is null ? NotFound() : Ok(campaign);
    }
}
