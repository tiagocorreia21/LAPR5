using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class CreateAllMissingTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // As tabelas já foram criadas manualmente via SQL
            // Esta migração apenas documenta o estado atual da base de dados
            
            // VesselRecords já existe
            // StaffMembers já existe
            // StaffQualifications já existe
            // VisitNotifications já existe
            // CargoManifests já existe
            // Containers já existe
            // Shipping Agent Organizations já existe
            // Shipping Agent Representatives já existe
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Não fazer nada no rollback
        }
    }
}

