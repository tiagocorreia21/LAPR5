using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class AddDockAssignmentAndAuditLogs : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AssignedDockId",
                table: "VisitNotifications",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "VisitNotificationDecisionLogs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Timestamp = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OfficerId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Outcome = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Notes = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    VisitNotificationId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VisitNotificationDecisionLogs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VisitNotificationDecisionLogs_VisitNotifications_VisitNotif~",
                        column: x => x.VisitNotificationId,
                        principalTable: "VisitNotifications",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_VisitNotification_AssignedDockId",
                table: "VisitNotifications",
                column: "AssignedDockId");

            migrationBuilder.CreateIndex(
                name: "IX_DecisionLog_VisitNotification_Timestamp",
                table: "VisitNotificationDecisionLogs",
                columns: new[] { "VisitNotificationId", "Timestamp" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "VisitNotificationDecisionLogs");

            migrationBuilder.DropIndex(
                name: "IX_VisitNotification_AssignedDockId",
                table: "VisitNotifications");

            migrationBuilder.DropColumn(
                name: "AssignedDockId",
                table: "VisitNotifications");
        }
    }
}
