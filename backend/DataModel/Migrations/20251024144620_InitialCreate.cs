using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Docks",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Dockside = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Location = table.Column<int>(type: "integer", nullable: false),
                    MaxTEU = table.Column<int>(type: "integer", nullable: false),
                    MaxDraft = table.Column<double>(type: "numeric(10,2)", nullable: false),
                    STSCraneCount = table.Column<int>(type: "integer", nullable: false),
                    STSCraneModel = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Status = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Docks", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Resources",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    Type = table.Column<string>(type: "text", nullable: false),
                    ConfigTime = table.Column<double>(type: "double precision", nullable: false),
                    OperationalCapacity = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resources", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ResourceQualifications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    QualificationId = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    ResourceId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ResourceQualifications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ResourceQualifications_Resources_ResourceId",
                        column: x => x.ResourceId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Resource_OperationalWindow_Friday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindow_Friday_OwnerId = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resource_OperationalWindow_Friday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Resource_OperationalWindow_Friday_Resources_OperationalWeek~",
                        column: x => x.OperationalWeeklyWindow_Friday_OwnerId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Resource_OperationalWindow_Monday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindow_Monday_OwnerId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resource_OperationalWindow_Monday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Resource_OperationalWindow_Monday_Resources_OperationalWeek~",
                        column: x => x.OperationalWeeklyWindow_Monday_OwnerId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Resource_OperationalWindow_Saturday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindow_Saturday_OwnerId = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resource_OperationalWindow_Saturday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Resource_OperationalWindow_Saturday_Resources_OperationalWe~",
                        column: x => x.OperationalWeeklyWindow_Saturday_OwnerId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Resource_OperationalWindow_Sunday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindow_Sunday_OwnerId = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resource_OperationalWindow_Sunday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Resource_OperationalWindow_Sunday_Resources_OperationalWeek~",
                        column: x => x.OperationalWeeklyWindow_Sunday_OwnerId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Resource_OperationalWindow_Thursday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindow_Thursday_OwnerId = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resource_OperationalWindow_Thursday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Resource_OperationalWindow_Thursday_Resources_OperationalWe~",
                        column: x => x.OperationalWeeklyWindow_Thursday_OwnerId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Resource_OperationalWindow_Tuesday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindow_Tuesday_OwnerId = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resource_OperationalWindow_Tuesday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Resource_OperationalWindow_Tuesday_Resources_OperationalWee~",
                        column: x => x.OperationalWeeklyWindow_Tuesday_OwnerId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Resource_OperationalWindow_Wednesday",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Start = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    End = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    OperationalWeeklyWindow_Wednesday_OwnerId = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resource_OperationalWindow_Wednesday", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Resource_OperationalWindow_Wednesday_Resources_OperationalW~",
                        column: x => x.OperationalWeeklyWindow_Wednesday_OwnerId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Dock_Name",
                table: "Docks",
                column: "Name");

            migrationBuilder.CreateIndex(
                name: "IX_Dock_Status",
                table: "Docks",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_ResourceQualifications_ResourceId",
                table: "ResourceQualifications",
                column: "ResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Friday_OperationalWeeklyWindow_F~",
                table: "Resource_OperationalWindow_Friday",
                column: "OperationalWeeklyWindow_Friday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Monday_OperationalWeeklyWindow_M~",
                table: "Resource_OperationalWindow_Monday",
                column: "OperationalWeeklyWindow_Monday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Saturday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Saturday",
                column: "OperationalWeeklyWindow_Saturday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Sunday_OperationalWeeklyWindow_S~",
                table: "Resource_OperationalWindow_Sunday",
                column: "OperationalWeeklyWindow_Sunday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Thursday_OperationalWeeklyWindow~",
                table: "Resource_OperationalWindow_Thursday",
                column: "OperationalWeeklyWindow_Thursday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Tuesday_OperationalWeeklyWindow_~",
                table: "Resource_OperationalWindow_Tuesday",
                column: "OperationalWeeklyWindow_Tuesday_OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_Resource_OperationalWindow_Wednesday_OperationalWeeklyWindo~",
                table: "Resource_OperationalWindow_Wednesday",
                column: "OperationalWeeklyWindow_Wednesday_OwnerId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Docks");

            migrationBuilder.DropTable(
                name: "ResourceQualifications");

            migrationBuilder.DropTable(
                name: "Resource_OperationalWindow_Friday");

            migrationBuilder.DropTable(
                name: "Resource_OperationalWindow_Monday");

            migrationBuilder.DropTable(
                name: "Resource_OperationalWindow_Saturday");

            migrationBuilder.DropTable(
                name: "Resource_OperationalWindow_Sunday");

            migrationBuilder.DropTable(
                name: "Resource_OperationalWindow_Thursday");

            migrationBuilder.DropTable(
                name: "Resource_OperationalWindow_Tuesday");

            migrationBuilder.DropTable(
                name: "Resource_OperationalWindow_Wednesday");

            migrationBuilder.DropTable(
                name: "Resources");
        }
    }
}
