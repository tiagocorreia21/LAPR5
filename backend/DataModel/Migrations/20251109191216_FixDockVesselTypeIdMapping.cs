using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class FixDockVesselTypeIdMapping : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ShippingAgentRepresentativeId",
                table: "VisitNotifications",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "VesselRecordId",
                table: "VisitNotifications",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Email = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Role = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_VisitNotification_ShippingAgentRepresentativeId",
                table: "VisitNotifications",
                column: "ShippingAgentRepresentativeId");

            migrationBuilder.CreateIndex(
                name: "IX_VisitNotification_VesselRecordId",
                table: "VisitNotifications",
                column: "VesselRecordId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropIndex(
                name: "IX_VisitNotification_ShippingAgentRepresentativeId",
                table: "VisitNotifications");

            migrationBuilder.DropIndex(
                name: "IX_VisitNotification_VesselRecordId",
                table: "VisitNotifications");

            migrationBuilder.DropColumn(
                name: "ShippingAgentRepresentativeId",
                table: "VisitNotifications");

            migrationBuilder.DropColumn(
                name: "VesselRecordId",
                table: "VisitNotifications");
        }
    }
}
