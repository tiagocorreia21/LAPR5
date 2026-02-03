﻿﻿using Domain.Model.VesselVisitNotification;
using Domain.Model.CargoManifest;
using Domain.Model.Dock;
using Domain.Model.Vessel;
using Domain.Model.ShippingAgentRepresentative;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using DataModel.ValueConverters;
using System;
using System.Collections.Generic;
using System.Linq;

namespace DataModel.EntityTypeConfiguration;

public class VesselVisitNotificationsEntityTypeConfiguration : IEntityTypeConfiguration<VisitNotification>
{
    public void Configure(EntityTypeBuilder<VisitNotification> builder)
    {
        builder.ToTable("VisitNotifications");

        // Primary Key - using EntityIdValueConverter
        builder.HasKey(v => v.Id);
        builder.Property(v => v.Id)
            .HasConversion(new EntityIdValueConverter<VisitNotificationID>())
            .IsRequired();

        // Enum: VisitStatus
        builder.Property(v => v.Status)
            .HasConversion<string>()
            .HasColumnName("Status")
            .HasMaxLength(50)
            .IsRequired();

        // Value Object: Volume (nullable - simple value conversion)
        builder.Property(v => v.Volume)
            .HasConversion(
                vol => vol != null ? vol.Value : (int?)null,
                value => value.HasValue ? new Volume(value.Value) : null)
            .HasColumnName("Volume")
            .IsRequired(false); // Nullable

        // Foreign Key: CargoManifestId (nullable - usando EntityIdValueConverter)
        builder.Property(v => v.CargoManifestId)
            .HasConversion(new EntityIdValueConverter<CargoManifestID>())
            .HasColumnName("CargoManifestId")
            .IsRequired(false); // Nullable - pode não ter manifest associado

        // Foreign Key: VesselRecordId (required)
        builder.Property(v => v.VesselRecordId)
            .HasConversion(new EntityIdValueConverter<VesselRecordID>())
            .HasColumnName("VesselRecordId")
            .IsRequired(); // Required - sempre tem que ter um vessel associado

        // Complex Value Object: CrewInfo (owned entity with multiple properties)
        // Não pode ser null - obrigatório
        builder.OwnsOne(v => v.CrewInfo, crew =>
        {
            crew.Property(c => c.CaptainName)
                .HasColumnName("CaptainName")
                .HasMaxLength(200)
                .IsRequired();
            
            crew.Property(c => c.CrewCount)
                .HasColumnName("CrewCount")
                .IsRequired();

            // Collection: SafetyOfficers (lista de strings) - armazenar como CSV
            var safetyOfficersConverter = new ValueConverter<List<string>, string>(
                officers => string.Join(",", (IEnumerable<string>)officers),
                value => string.IsNullOrEmpty(value) 
                    ? new List<string>() 
                    : value.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries).ToList()
            );
            
            crew.Property("_safetyOfficers")
                .HasColumnName("SafetyOfficers")
                .HasConversion(safetyOfficersConverter)
                .HasMaxLength(2000);

            // Collection: DetailedCrewList (lista de CrewMember) - armazenar como JSON
            var detailedCrewListConverter = new ValueConverter<List<CrewMember>?, string?>(
                v => v == null ? null : System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                v => v == null ? null : System.Text.Json.JsonSerializer.Deserialize<List<CrewMember>>(v, (System.Text.Json.JsonSerializerOptions?)null)
            );
            
            crew.Property("_detailedCrewList")
                .HasColumnName("DetailedCrewList")
                .HasConversion(detailedCrewListConverter)
                .IsRequired(false); // Nullable - só preenchido quando detalhes são necessários
            
            crew.Ignore(c => c.DetailedCrewList); // Ignore the public property, we use the backing field
        });
        builder.Navigation(v => v.CrewInfo).IsRequired(); // CrewInfo é obrigatório

        // Value Object: ETA (owned entity - não pode ser null)
        builder.OwnsOne(v => v.ETA, eta =>
        {
            eta.Property(e => e.EntryDate)
                .HasColumnName("EntryDate")
                .HasColumnType("timestamp with time zone")
                .IsRequired();
        });
        builder.Navigation(v => v.ETA).IsRequired(); // ETA é obrigatório

        // Value Object: ETD (owned entity - nullable)
        builder.OwnsOne(v => v.ETD, etd =>
        {
            etd.Property(e => e.ExitDate)
                .HasColumnName("ExitDate")
                .HasColumnType("timestamp with time zone")
                .IsRequired();
        });
        // ETD pode ser null - não marcar como Required na navigation

        // Value Object: RejectionReason (nullable - só tem valor quando Status = REJECTED)
        builder.Property(v => v.RejectionReason)
            .HasConversion(
                reason => reason != null ? reason.Value : null,
                value => value != null ? new RejectionReason(value) : null)
            .HasColumnName("RejectionReason")
            .HasMaxLength(500)
            .IsRequired(false); // Nullable - só preenchido quando rejeitado

        // Foreign Key: AssignedDockId (nullable - só preenchido quando aprovado)
        builder.Property(v => v.AssignedDockId)
            .HasConversion(new EntityIdValueConverter<DockID>())
            .HasColumnName("AssignedDockId")
            .IsRequired(false); // Nullable - só preenchido quando aprovado

        // Collection: DecisionLogs (audit trail - owned entity collection)
        builder.OwnsMany(v => v.DecisionLogs, decisionLog =>
        {
            decisionLog.ToTable("VisitNotificationDecisionLogs");
            
            decisionLog.WithOwner()
                .HasForeignKey("VisitNotificationId");
            
            decisionLog.Property<Guid>("Id")
                .ValueGeneratedOnAdd();
            
            decisionLog.HasKey("Id");
            
            decisionLog.Property(d => d.Timestamp)
                .HasColumnName("Timestamp")
                .HasColumnType("timestamp with time zone")
                .IsRequired();
            
            decisionLog.Property(d => d.OfficerId)
                .HasColumnName("OfficerId")
                .HasMaxLength(100)
                .IsRequired();
            
            decisionLog.Property(d => d.Outcome)
                .HasColumnName("Outcome")
                .HasConversion<string>()
                .HasMaxLength(50)
                .IsRequired();
        
        builder.HasIndex(v => v.VesselRecordId)
            .HasDatabaseName("IX_VisitNotification_VesselRecordId");
            
            decisionLog.Property(d => d.Notes)
                .HasColumnName("Notes")
                .HasMaxLength(1000)
                .IsRequired(false);
            
            // Index para facilitar auditoria
            decisionLog.HasIndex("VisitNotificationId", "Timestamp")
                .HasDatabaseName("IX_DecisionLog_VisitNotification_Timestamp");
        });

        // Indexes para otimizar buscas
        builder.HasIndex(v => v.Status)
            .HasDatabaseName("IX_VisitNotification_Status");

        // Index composto para buscar por status e data de entrada
        builder.HasIndex("Status")
            .HasDatabaseName("IX_VisitNotification_Status_EntryDate");
        
        // Index para AssignedDockId
        builder.HasIndex(v => v.AssignedDockId)
            .HasDatabaseName("IX_VisitNotification_AssignedDockId");
    }
}

