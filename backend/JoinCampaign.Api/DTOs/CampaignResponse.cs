namespace JoinCampaign.Api.DTOs;

/// <summary>Represents a campaign and its associated events.</summary>
public sealed record CampaignResponse(
    int Id,
    string Name,
    DateTime StartDate,
    DateTime EndDate,
    IReadOnlyList<EventResponse> Events);
