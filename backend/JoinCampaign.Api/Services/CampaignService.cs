using JoinCampaign.Api.Data;
using JoinCampaign.Api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace JoinCampaign.Api.Services;

public sealed class CampaignService(CampaignDbContext dbContext) : ICampaignService
{
    public async Task<IReadOnlyList<CampaignResponse>> GetAllAsync(
        CancellationToken cancellationToken)
    {
        return await dbContext.Campaigns
            .AsNoTracking()
            .OrderBy(item => item.StartDate)
            .ThenBy(item => item.Id)
            .Select(item => new CampaignResponse(
                item.Id,
                item.Name,
                item.StartDate,
                item.EndDate,
                item.Events
                    .OrderBy(campaignEvent => campaignEvent.Timestamp)
                    .ThenBy(campaignEvent => campaignEvent.Id)
                    .Select(campaignEvent => new EventResponse(
                        campaignEvent.Id,
                        campaignEvent.CampaignId,
                        campaignEvent.EventType,
                        campaignEvent.Timestamp))
                    .ToArray()))
            .ToArrayAsync(cancellationToken);
    }

    public async Task<CampaignResponse?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken)
    {
        return await dbContext.Campaigns
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new CampaignResponse(
                item.Id,
                item.Name,
                item.StartDate,
                item.EndDate,
                item.Events
                    .OrderBy(campaignEvent => campaignEvent.Timestamp)
                    .ThenBy(campaignEvent => campaignEvent.Id)
                    .Select(campaignEvent => new EventResponse(
                        campaignEvent.Id,
                        campaignEvent.CampaignId,
                        campaignEvent.EventType,
                        campaignEvent.Timestamp))
                    .ToArray()))
            .SingleOrDefaultAsync(cancellationToken);
    }
}
