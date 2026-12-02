using JoinCampaign.Api.DTOs;

namespace JoinCampaign.Api.Services;

public interface ICampaignService
{
    Task<IReadOnlyList<CampaignResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<CampaignResponse?> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<CampaignResponse> CreateAsync(
        CreateCampaignRequest request,
        CancellationToken cancellationToken);
}
