using JoinCampaign.Api.Data;
using Microsoft.EntityFrameworkCore;

#nullable disable

namespace JoinCampaign.Api.Data.Migrations;

partial class AddCampaignNameUniqueness
{
    protected override void BuildTargetModel(ModelBuilder modelBuilder)
    {
        modelBuilder
            .HasAnnotation("ProductVersion", "10.0.0")
            .HasAnnotation("Relational:MaxIdentifierLength", 64);

        modelBuilder.Entity("JoinCampaign.Api.Models.Campaign", entity =>
        {
            entity.Property<int>("Id")
                .ValueGeneratedOnAdd()
                .HasColumnType("INTEGER")
                .HasAnnotation("Sqlite:Autoincrement", true);
            entity.Property<DateTime>("EndDate").HasColumnType("TEXT");
            entity.Property<string>("Name").IsRequired().HasColumnType("TEXT");
            entity.Property<DateTime>("StartDate").HasColumnType("TEXT");
            entity.HasKey("Id");
            entity.HasIndex("Name")
                .IsUnique();
            entity.ToTable("Campaigns");
        });

        modelBuilder.Entity("JoinCampaign.Api.Models.Event", entity =>
        {
            entity.Property<int>("Id")
                .ValueGeneratedOnAdd()
                .HasColumnType("INTEGER")
                .HasAnnotation("Sqlite:Autoincrement", true);
            entity.Property<int>("CampaignId").HasColumnType("INTEGER");
            entity.Property<string>("EventType").IsRequired().HasColumnType("TEXT");
            entity.Property<DateTime>("Timestamp").HasColumnType("TEXT");
            entity.HasKey("Id");
            entity.HasIndex("CampaignId");
            entity.ToTable("Events");
        });

        modelBuilder.Entity("JoinCampaign.Api.Models.Event", entity =>
        {
            entity.HasOne("JoinCampaign.Api.Models.Campaign", null)
                .WithMany("Events")
                .HasForeignKey("CampaignId")
                .OnDelete(DeleteBehavior.Cascade)
                .IsRequired();
        });

        modelBuilder.Entity("JoinCampaign.Api.Models.Campaign", entity =>
        {
            entity.Navigation("Events");
        });
    }
}
