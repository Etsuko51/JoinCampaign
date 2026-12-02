using JoinCampaign.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace JoinCampaign.Api.Data;

public sealed class CampaignDbContext(DbContextOptions<CampaignDbContext> options)
    : DbContext(options)
{
    public DbSet<Campaign> Campaigns => Set<Campaign>();
    public DbSet<Event> Events => Set<Event>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Campaign>()
            .HasIndex(campaign => campaign.Name)
            .IsUnique();

        modelBuilder.Entity<Campaign>()
            .HasMany(campaign => campaign.Events)
            .WithOne()
            .HasForeignKey(campaignEvent => campaignEvent.CampaignId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
