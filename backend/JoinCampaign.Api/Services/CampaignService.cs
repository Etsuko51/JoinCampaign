using JoinCampaign.Api.Data;
using JoinCampaign.Api.DTOs;
using JoinCampaign.Api.Models;
using Microsoft.Data.Sqlite;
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

    public async Task<CampaignResponse> CreateAsync(
        CreateCampaignRequest request,
        CancellationToken cancellationToken)
    {
        var name = request.Name.Trim();
        var nameExists = await dbContext.Campaigns
            .AnyAsync(
                campaign => EF.Functions.Collate(campaign.Name, "NOCASE") == name,
                cancellationToken);

        if (nameExists)
        {
            throw new CampaignNameAlreadyExistsException();
        }

        var campaign = new Campaign
        {
            Name = name,
            StartDate = request.StartDate.UtcDateTime,
            EndDate = request.EndDate.UtcDateTime
        };

        dbContext.Campaigns.Add(campaign);
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (
                    exception.InnerException is SqliteException
                    {
                        SqliteErrorCode: 19,
                        SqliteExtendedErrorCode: 2067
                    })
        {
            throw new CampaignNameAlreadyExistsException();
        }

        return new CampaignResponse(
            campaign.Id,
            campaign.Name,
            campaign.StartDate,
            campaign.EndDate,
            []);
    }
}

public sealed class CampaignNameAlreadyExistsException()
    : Exception("A campaign with this name already exists.");
