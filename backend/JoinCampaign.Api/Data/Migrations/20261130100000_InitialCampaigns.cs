using JoinCampaign.Api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JoinCampaign.Api.Data.Migrations;

[DbContext(typeof(CampaignDbContext))]
[Migration("20261130100000_InitialCampaigns")]
public partial class InitialCampaigns : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(
            """
            CREATE TABLE IF NOT EXISTS "Campaigns" (
                "Id" INTEGER NOT NULL CONSTRAINT "PK_Campaigns" PRIMARY KEY AUTOINCREMENT,
                "Name" TEXT NOT NULL,
                "StartDate" TEXT NOT NULL,
                "EndDate" TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS "Events" (
                "Id" INTEGER NOT NULL CONSTRAINT "PK_Events" PRIMARY KEY AUTOINCREMENT,
                "EventType" TEXT NOT NULL,
                "Timestamp" TEXT NOT NULL,
                "CampaignId" INTEGER NOT NULL,
                CONSTRAINT "FK_Events_Campaigns_CampaignId"
                    FOREIGN KEY ("CampaignId") REFERENCES "Campaigns" ("Id") ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS "IX_Events_CampaignId" ON "Events" ("CampaignId");

            INSERT OR IGNORE INTO "Campaigns" ("Id", "Name", "StartDate", "EndDate") VALUES
                (1, 'JoinCampaign Live Concert', '2026-12-12 00:00:00+08:00', '2026-12-20 23:59:00+08:00'),
                (2, 'Together Stronger', '2026-12-27 00:00:00+08:00', '2026-12-27 23:59:00+08:00'),
                (3, 'Dream Bigger Workshop', '2026-12-30 00:00:00+08:00', '2026-12-30 23:59:00+08:00');

            INSERT OR IGNORE INTO "Events" ("Id", "EventType", "Timestamp", "CampaignId") VALUES
                (101, 'Doors open', '2026-12-20 18:00:00+08:00', 1),
                (102, 'Live concert', '2026-12-20 19:30:00+08:00', 1),
                (201, 'Community gathering', '2026-12-27 10:00:00+08:00', 2),
                (301, 'Dream Bigger workshop', '2026-12-30 14:00:00+08:00', 3);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "Events");
        migrationBuilder.DropTable(name: "Campaigns");
    }
}
