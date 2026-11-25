namespace JoinCampaign.Api.Models;

public class Event
{
    public int Id { get; set; }
    public string EventType { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public int CampaignId { get; set; }
}
