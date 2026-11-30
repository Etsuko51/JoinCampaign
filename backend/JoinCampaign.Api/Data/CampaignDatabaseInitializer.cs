using Microsoft.EntityFrameworkCore;

namespace JoinCampaign.Api.Data;

public static class CampaignDatabaseInitializer
{
    public static async Task InitializeAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<CampaignDbContext>();

        await dbContext.Database.MigrateAsync();
    }
}
