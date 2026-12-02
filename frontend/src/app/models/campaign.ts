export interface Campaign {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  events: CampaignEvent[];
}

export interface CreateCampaignRequest {
  name: string;
  startDate: string;
  endDate: string;
}

export interface CampaignEvent {
  id: number;
  eventType: string;
  timestamp: string;
  campaignId: number;
}
