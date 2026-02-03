﻿using TodoApi.Models.FisicalResources;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DataModel.ValueConverters;
using TodoApi.Models.Qualification;

namespace DataModel.EntityTypeConfiguration;

public class ResourceEntityTypeConfiguration : IEntityTypeConfiguration<Resource>
{
    public void Configure(EntityTypeBuilder<Resource> builder)
    {
        builder.ToTable("Resources");

        // Primary Key - using EntityIdValueConverter
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Id)
            .HasConversion(new EntityIdValueConverter<ResourceID>())
            .IsRequired();

        // Ignore duplicate ResourceId property (Id is already the primary key from base Entity class)
        builder.Ignore(r => r.ResourceId);

        // Collection: Qualifications (store as owned entities in separate table)
        builder.OwnsMany(r => r.Qualifications, q =>
        {
            q.WithOwner().HasForeignKey("ResourceId");
            q.Property<Guid>("QualificationIdValue").HasColumnName("QualificationId").IsRequired();
            q.HasKey("ResourceId", "QualificationIdValue");
            q.ToTable("ResourceQualifications");
        });

        // --- OperationalWindow (Value Object) ---
        // Using OwnsOne with OwnsMany for nested collections of TimeRange
        builder.OwnsOne(r => r.OperationalWindow, ow =>
        {
            ow.OwnsMany(w => w.Monday, tr => { ConfigureTimeRange(tr, "Monday"); });
            ow.OwnsMany(w => w.Tuesday, tr => { ConfigureTimeRange(tr, "Tuesday"); });
            ow.OwnsMany(w => w.Wednesday, tr => { ConfigureTimeRange(tr, "Wednesday"); });
            ow.OwnsMany(w => w.Thursday, tr => { ConfigureTimeRange(tr, "Thursday"); });
            ow.OwnsMany(w => w.Friday, tr => { ConfigureTimeRange(tr, "Friday"); });
            ow.OwnsMany(w => w.Saturday, tr => { ConfigureTimeRange(tr, "Saturday"); });
            ow.OwnsMany(w => w.Sunday, tr => { ConfigureTimeRange(tr, "Sunday"); });
        });
        builder.Navigation(r => r.OperationalWindow).IsRequired();  

        // --- Status (Enum) ---
        builder.Property(r => r.Status)
            .HasConversion<string>()
            .HasColumnName("Status")
            .IsRequired();

        // --- Type (Enum) ---
        builder.Property(r => r.Type)
            .HasConversion<string>()
            .HasColumnName("Type")
            .IsRequired();

        // Value Object: ConfigTime (simple value conversion)
        builder.Property(r => r.ConfigTime)
            .HasConversion(
                ct => ct.configTime,
                value => new ConfigTime(value))
            .HasColumnName("ConfigTime")
            .IsRequired();

        // Value Object: OperationalCapacity (simple value conversion)
        builder.Property(r => r.OperationalCapacity)
            .HasConversion(
                oc => oc.operationalCapacity,
                value => new OperationalCapacity(value))
            .HasColumnName("OperationalCapacity")
            .HasMaxLength(100)
            .IsRequired();
    }

    private void ConfigureTimeRange(Microsoft.EntityFrameworkCore.Metadata.Builders.OwnedNavigationBuilder<TodoApi.Models.Shared.OperationalWeeklyWindow, TodoApi.Models.Shared.TimeRange> builder, string dayName)
    {
        builder.Property<int>("Id");
        builder.HasKey("Id");
        
        builder.Property(tr => tr.Start)
            .HasColumnName("Start")
            .IsRequired();
        builder.Property(tr => tr.End)
            .HasColumnName("End")
            .IsRequired();
        builder.ToTable($"Resource_OperationalWindow_{dayName}");
    }
}