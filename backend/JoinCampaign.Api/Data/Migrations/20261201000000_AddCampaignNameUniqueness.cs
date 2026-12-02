using JoinCampaign.Api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JoinCampaign.Api.Data.Migrations;

[DbContext(typeof(CampaignDbContext))]
[Migration("20261201000000_AddCampaignNameUniqueness")]
public partial class AddCampaignNameUniqueness : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(
            """UPDATE "Campaigns" SET "Name" = trim("Name");""");

        migrationBuilder.Sql(
            """CREATE UNIQUE INDEX "IX_Campaigns_Name" ON "Campaigns" ("Name" COLLATE NOCASE);""");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_Campaigns_Name",
            table: "Campaigns");
    }
}
