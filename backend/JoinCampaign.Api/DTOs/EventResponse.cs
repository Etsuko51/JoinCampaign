namespace JoinCampaign.Api.DTOs;

/// <summary>Represents an event associated with a campaign.</summary>
public sealed record EventResponse(
    int Id,
    int CampaignId,
    string EventType,
    DateTime Timestamp);
