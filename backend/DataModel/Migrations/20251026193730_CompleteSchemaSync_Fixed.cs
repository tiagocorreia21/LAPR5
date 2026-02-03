using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class CompleteSchemaSync_Fixed : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Friday_Resources_OperationalWeek~",
                table: "Resource_OperationalWindow_Friday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Saturday_Resources_OperationalWe~",
                table: "Resource_OperationalWindow_Saturday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Sunday_Resources_OperationalWeek~",
                table: "Resource_OperationalWindow_Sunday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Thursday_Resources_OperationalWe~",
                table: "Resource_OperationalWindow_Thursday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Tuesday_Resources_OperationalWee~",
                table: "Resource_OperationalWindow_Tuesday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Wednesday_Resources_OperationalW~",
                table: "Resource_OperationalWindow_Wednesday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Wednesday_OperationalWeeklyWindo~",
                table: "Resource_OperationalWindow_Wednesday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Tuesday_OperationalWeeklyWindow_~",
                table: "Resource_OperationalWindow_Tuesday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Thursday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Thursday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Sunday_OperationalWeeklyWindow_S~",
                table: "Resource_OperationalWindow_Sunday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Saturday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Saturday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Friday_OperationalWeeklyWindow_F~",
                table: "Resource_OperationalWindow_Friday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindow_Wednesday_OwnerId",
                table: "Resource_OperationalWindow_Wednesday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindow_Tuesday_OwnerId",
                table: "Resource_OperationalWindow_Tuesday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindow_Thursday_OwnerId",
                table: "Resource_OperationalWindow_Thursday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindow_Sunday_OwnerId",
                table: "Resource_OperationalWindow_Sunday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindow_Saturday_OwnerId",
                table: "Resource_OperationalWindow_Saturday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindow_Friday_OwnerId",
                table: "Resource_OperationalWindow_Friday");

            migrationBuilder.RenameColumn(
                name: "OperationalWeeklyWindow_Monday_OwnerId",
                table: "Resource_OperationalWindow_Monday",
                newName: "OperationalWeeklyWindowResourceId");

            migrationBuilder.RenameIndex(
                name: "IX_Resource_OperationalWindow_Monday_OperationalWeeklyWindow_M~",
                table: "Resource_OperationalWindow_Monday",
                newName: "IX_Resource_OperationalWindow_Monday_OperationalWeeklyWindowRe~");

            migrationBuilder.AlterColumn<string>(
                name: "QualificationId",
                table: "ResourceQualifications",
                type: "text",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(255)",
                oldMaxLength: 255);

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Wednesday",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Tuesday",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Thursday",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Sunday",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Saturday",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Friday",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "CargoManifests",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    ManifestType = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    CargoTypes = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                    ContainerIDs = table.Column<string>(type: "character varying(4000)", maxLength: 4000, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CargoManifests", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Containers",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    ISO_OwnerCode = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    ISO_CategoryIdentifier = table.Column<char>(type: "character(1)", maxLength: 1, nullable: false),
                    ISO_SerialNumber = table.Column<string>(type: "character varying(6)", maxLength: 6, nullable: false),
                    ISO_CheckDigit = table.Column<int>(type: "integer", nullable: false),
                    CargoType = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Status = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Location_Bay = table.Column<int>(type: "integer", nullable: false),
                    Location_Row = table.Column<int>(type: "integer", nullable: false),
                    Location_Tier = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Containers", x => x.Id);
                });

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

            migrationBuilder.CreateTable(
                name: "Qualifications",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Designation = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Code = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Qualifications", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Shipping Agent Organizations",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    LegalName = table.Column<string>(name: "Legal Name", type: "text", nullable: false),
                    AlternativeName = table.Column<string>(name: "Alternative Name", type: "text", nullable: false),
                    Identifier = table.Column<string>(type: "text", nullable: false),
                    Street = table.Column<string>(type: "text", nullable: false),
                    PostalCode = table.Column<string>(name: "Postal Code", type: "text", nullable: false),
                    TaxNumber = table.Column<string>(name: "Tax Number", type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Shipping Agent Organizations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Staffs",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    ShortName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    Phone = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    Email = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Staffs", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "VesselRecords",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    ImoNumber = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    VesselName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    VesselTypeId = table.Column<string>(type: "text", nullable: false),
                    Operator = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselRecords", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "VesselTypes",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    Capacity = table.Column<int>(type: "integer", nullable: false),
                    Category = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    MaxRows = table.Column<int>(type: "integer", nullable: false),
                    MaxBays = table.Column<int>(type: "integer", nullable: false),
                    MaxTiers = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselTypes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "VisitNotifications",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Status = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Volume = table.Column<int>(type: "integer", nullable: true),
                    CaptainName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    CrewCount = table.Column<int>(type: "integer", nullable: false),
                    SafetyOfficers = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                    EntryDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ExitDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    RejectionReason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CargoManifestId = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VisitNotifications", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Staff_OperationalWindow_Friday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindowStaffId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Staff_OperationalWindow_Friday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Staff_OperationalWindow_Friday_Staffs_OperationalWeeklyWind~",
                        column: x => x.OperationalWeeklyWindowStaffId,
                        principalTable: "Staffs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Staff_OperationalWindow_Monday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindowStaffId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Staff_OperationalWindow_Monday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Staff_OperationalWindow_Monday_Staffs_OperationalWeeklyWind~",
                        column: x => x.OperationalWeeklyWindowStaffId,
                        principalTable: "Staffs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Staff_OperationalWindow_Saturday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindowStaffId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Staff_OperationalWindow_Saturday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Staff_OperationalWindow_Saturday_Staffs_OperationalWeeklyWi~",
                        column: x => x.OperationalWeeklyWindowStaffId,
                        principalTable: "Staffs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Staff_OperationalWindow_Sunday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindowStaffId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Staff_OperationalWindow_Sunday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Staff_OperationalWindow_Sunday_Staffs_OperationalWeeklyWind~",
                        column: x => x.OperationalWeeklyWindowStaffId,
                        principalTable: "Staffs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Staff_OperationalWindow_Thursday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindowStaffId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Staff_OperationalWindow_Thursday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Staff_OperationalWindow_Thursday_Staffs_OperationalWeeklyWi~",
                        column: x => x.OperationalWeeklyWindowStaffId,
                        principalTable: "Staffs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Staff_OperationalWindow_Tuesday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindowStaffId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Staff_OperationalWindow_Tuesday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Staff_OperationalWindow_Tuesday_Staffs_OperationalWeeklyWin~",
                        column: x => x.OperationalWeeklyWindowStaffId,
                        principalTable: "Staffs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Staff_OperationalWindow_Wednesday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindowStaffId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Staff_OperationalWindow_Wednesday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Staff_OperationalWindow_Wednesday_Staffs_OperationalWeeklyW~",
                        column: x => x.OperationalWeeklyWindowStaffId,
                        principalTable: "Staffs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "StaffQualifications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    QualificationId = table.Column<string>(type: "text", nullable: false),
                    StaffId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StaffQualifications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_StaffQualifications_Staffs_StaffId",
                        column: x => x.StaffId,
                        principalTable: "Staffs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Wednesday_OperationalWeeklyWindo~",
                table: "Resource_OperationalWindow_Wednesday",
                column: "OperationalWeeklyWindowResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Tuesday_OperationalWeeklyWindowR~",
                table: "Resource_OperationalWindow_Tuesday",
                column: "OperationalWeeklyWindowResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Thursday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Thursday",
                column: "OperationalWeeklyWindowResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Sunday_OperationalWeeklyWindowRe~",
                table: "Resource_OperationalWindow_Sunday",
                column: "OperationalWeeklyWindowResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Saturday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Saturday",
                column: "OperationalWeeklyWindowResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Friday_OperationalWeeklyWindowRe~",
                table: "Resource_OperationalWindow_Friday",
                column: "OperationalWeeklyWindowResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_CargoManifest_ManifestType",
                table: "CargoManifests",
                column: "ManifestType");

            migrationBuilder.CreateIndex(
                name: "IX_Container_Status",
                table: "Containers",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_Qualification_Code",
                table: "Qualifications",
                column: "Code");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_OperationalWindow_Friday_OperationalWeeklyWindowStaff~",
                table: "Staff_OperationalWindow_Friday",
                column: "OperationalWeeklyWindowStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_OperationalWindow_Monday_OperationalWeeklyWindowStaff~",
                table: "Staff_OperationalWindow_Monday",
                column: "OperationalWeeklyWindowStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_OperationalWindow_Saturday_OperationalWeeklyWindowSta~",
                table: "Staff_OperationalWindow_Saturday",
                column: "OperationalWeeklyWindowStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_OperationalWindow_Sunday_OperationalWeeklyWindowStaff~",
                table: "Staff_OperationalWindow_Sunday",
                column: "OperationalWeeklyWindowStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_OperationalWindow_Thursday_OperationalWeeklyWindowSta~",
                table: "Staff_OperationalWindow_Thursday",
                column: "OperationalWeeklyWindowStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_OperationalWindow_Tuesday_OperationalWeeklyWindowStaf~",
                table: "Staff_OperationalWindow_Tuesday",
                column: "OperationalWeeklyWindowStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_OperationalWindow_Wednesday_OperationalWeeklyWindowSt~",
                table: "Staff_OperationalWindow_Wednesday",
                column: "OperationalWeeklyWindowStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_StaffQualifications_StaffId",
                table: "StaffQualifications",
                column: "StaffId");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_ShortName",
                table: "Staffs",
                column: "ShortName");

            migrationBuilder.CreateIndex(
                name: "IX_Staff_Status",
                table: "Staffs",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_VesselRecord_ImoNumber",
                table: "VesselRecords",
                column: "ImoNumber",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_VesselRecord_Operator",
                table: "VesselRecords",
                column: "Operator");

            migrationBuilder.CreateIndex(
                name: "IX_VesselRecord_VesselName",
                table: "VesselRecords",
                column: "VesselName");

            migrationBuilder.CreateIndex(
                name: "IX_VesselType_Category",
                table: "VesselTypes",
                column: "Category");

            migrationBuilder.CreateIndex(
                name: "IX_VesselType_Name",
                table: "VesselTypes",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_VisitNotification_Status_EntryDate",
                table: "VisitNotifications",
                column: "Status");

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Friday_Resources_OperationalWeek~",
                table: "Resource_OperationalWindow_Friday",
                column: "OperationalWeeklyWindowResourceId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Saturday_Resources_OperationalWe~",
                table: "Resource_OperationalWindow_Saturday",
                column: "OperationalWeeklyWindowResourceId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Sunday_Resources_OperationalWeek~",
                table: "Resource_OperationalWindow_Sunday",
                column: "OperationalWeeklyWindowResourceId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Thursday_Resources_OperationalWe~",
                table: "Resource_OperationalWindow_Thursday",
                column: "OperationalWeeklyWindowResourceId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Tuesday_Resources_OperationalWee~",
                table: "Resource_OperationalWindow_Tuesday",
                column: "OperationalWeeklyWindowResourceId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Wednesday_Resources_OperationalW~",
                table: "Resource_OperationalWindow_Wednesday",
                column: "OperationalWeeklyWindowResourceId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Friday_Resources_OperationalWeek~",
                table: "Resource_OperationalWindow_Friday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Saturday_Resources_OperationalWe~",
                table: "Resource_OperationalWindow_Saturday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Sunday_Resources_OperationalWeek~",
                table: "Resource_OperationalWindow_Sunday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Thursday_Resources_OperationalWe~",
                table: "Resource_OperationalWindow_Thursday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Tuesday_Resources_OperationalWee~",
                table: "Resource_OperationalWindow_Tuesday");

            migrationBuilder.DropForeignKey(
                name: "FK_Resource_OperationalWindow_Wednesday_Resources_OperationalW~",
                table: "Resource_OperationalWindow_Wednesday");

            migrationBuilder.DropTable(
                name: "CargoManifests");

            migrationBuilder.DropTable(
                name: "Containers");

            migrationBuilder.DropTable(
                name: "DockAllowedVesselTypes");

            migrationBuilder.DropTable(
                name: "Qualifications");

            migrationBuilder.DropTable(
                name: "Shipping Agent Organizations");

            migrationBuilder.DropTable(
                name: "Staff_OperationalWindow_Friday");

            migrationBuilder.DropTable(
                name: "Staff_OperationalWindow_Monday");

            migrationBuilder.DropTable(
                name: "Staff_OperationalWindow_Saturday");

            migrationBuilder.DropTable(
                name: "Staff_OperationalWindow_Sunday");

            migrationBuilder.DropTable(
                name: "Staff_OperationalWindow_Thursday");

            migrationBuilder.DropTable(
                name: "Staff_OperationalWindow_Tuesday");

            migrationBuilder.DropTable(
                name: "Staff_OperationalWindow_Wednesday");

            migrationBuilder.DropTable(
                name: "StaffQualifications");

            migrationBuilder.DropTable(
                name: "VesselRecords");

            migrationBuilder.DropTable(
                name: "VesselTypes");

            migrationBuilder.DropTable(
                name: "VisitNotifications");

            migrationBuilder.DropTable(
                name: "Staffs");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Wednesday_OperationalWeeklyWindo~",
                table: "Resource_OperationalWindow_Wednesday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Tuesday_OperationalWeeklyWindowR~",
                table: "Resource_OperationalWindow_Tuesday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Thursday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Thursday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Sunday_OperationalWeeklyWindowRe~",
                table: "Resource_OperationalWindow_Sunday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Saturday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Saturday");

            migrationBuilder.DropIndex(
                name: "IX_Resource_OperationalWindow_Friday_OperationalWeeklyWindowRe~",
                table: "Resource_OperationalWindow_Friday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Wednesday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Tuesday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Thursday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Sunday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Saturday");

            migrationBuilder.DropColumn(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Friday");

            migrationBuilder.RenameColumn(
                name: "OperationalWeeklyWindowResourceId",
                table: "Resource_OperationalWindow_Monday",
                newName: "OperationalWeeklyWindow_Monday_OwnerId");

            migrationBuilder.RenameIndex(
                name: "IX_Resource_OperationalWindow_Monday_OperationalWeeklyWindowRe~",
                table: "Resource_OperationalWindow_Monday",
                newName: "IX_Resource_OperationalWindow_Monday_OperationalWeeklyWindow_M~");

            migrationBuilder.AlterColumn<string>(
                name: "QualificationId",
                table: "ResourceQualifications",
                type: "character varying(255)",
                maxLength: 255,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindow_Wednesday_OwnerId",
                table: "Resource_OperationalWindow_Wednesday",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindow_Tuesday_OwnerId",
                table: "Resource_OperationalWindow_Tuesday",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindow_Thursday_OwnerId",
                table: "Resource_OperationalWindow_Thursday",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindow_Sunday_OwnerId",
                table: "Resource_OperationalWindow_Sunday",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindow_Saturday_OwnerId",
                table: "Resource_OperationalWindow_Saturday",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "OperationalWeeklyWindow_Friday_OwnerId",
                table: "Resource_OperationalWindow_Friday",
                type: "text",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Wednesday_OperationalWeeklyWindo~",
                table: "Resource_OperationalWindow_Wednesday",
                column: "OperationalWeeklyWindow_Wednesday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Tuesday_OperationalWeeklyWindow_~",
                table: "Resource_OperationalWindow_Tuesday",
                column: "OperationalWeeklyWindow_Tuesday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Thursday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Thursday",
                column: "OperationalWeeklyWindow_Thursday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Sunday_OperationalWeeklyWindow_S~",
                table: "Resource_OperationalWindow_Sunday",
                column: "OperationalWeeklyWindow_Sunday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Saturday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Saturday",
                column: "OperationalWeeklyWindow_Saturday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Friday_OperationalWeeklyWindow_F~",
                table: "Resource_OperationalWindow_Friday",
                column: "OperationalWeeklyWindow_Friday_OwnerId");

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Friday_Resources_OperationalWeek~",
                table: "Resource_OperationalWindow_Friday",
                column: "OperationalWeeklyWindow_Friday_OwnerId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Saturday_Resources_OperationalWe~",
                table: "Resource_OperationalWindow_Saturday",
                column: "OperationalWeeklyWindow_Saturday_OwnerId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Sunday_Resources_OperationalWeek~",
                table: "Resource_OperationalWindow_Sunday",
                column: "OperationalWeeklyWindow_Sunday_OwnerId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Thursday_Resources_OperationalWe~",
                table: "Resource_OperationalWindow_Thursday",
                column: "OperationalWeeklyWindow_Thursday_OwnerId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Tuesday_Resources_OperationalWee~",
                table: "Resource_OperationalWindow_Tuesday",
                column: "OperationalWeeklyWindow_Tuesday_OwnerId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Resource_OperationalWindow_Wednesday_Resources_OperationalW~",
                table: "Resource_OperationalWindow_Wednesday",
                column: "OperationalWeeklyWindow_Wednesday_OwnerId",
                principalTable: "Resources",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
