using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class AddQualificationsAndDockAllowedVesselTypes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Remove the old AllowedVesselTypeIds column from Docks if it exists
            migrationBuilder.DropColumn(
                name: "AllowedVesselTypeIds",
                table: "Docks");

            // Create Qualifications table
            migrationBuilder.CreateTable(
                name: "Qualifications",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Code = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Designation = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Qualifications", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Qualification_Code",
                table: "Qualifications",
                column: "Code");

            // Create DockAllowedVesselTypes auxiliary table
            migrationBuilder.CreateTable(
                name: "DockAllowedVesselTypes",
                columns: table => new
                {
                    DockId = table.Column<string>(type: "text", nullable: false),
                    VesselTypeId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DockAllowedVesselTypes", x => new { x.DockId, x.VesselTypeId });
                    table.ForeignKey(
                        name: "FK_DockAllowedVesselTypes_Docks_DockId",
                        column: x => x.DockId,
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DockAllowedVesselTypes_DockId",
                table: "DockAllowedVesselTypes",
                column: "DockId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Drop DockAllowedVesselTypes table
            migrationBuilder.DropTable(
                name: "DockAllowedVesselTypes");

            // Drop Qualifications table
            migrationBuilder.DropTable(
                name: "Qualifications");

            // Re-add the AllowedVesselTypeIds column to Docks
            migrationBuilder.AddColumn<string>(
                name: "AllowedVesselTypeIds",
                table: "Docks",
                type: "text",
                nullable: true);
        }
    }
}

