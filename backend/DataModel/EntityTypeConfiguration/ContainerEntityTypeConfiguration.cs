﻿using Domain.Model.Container;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DataModel.ValueConverters;

namespace DataModel.EntityTypeConfiguration;

public class ContainerEntityTypeConfiguration : IEntityTypeConfiguration<Container>
{
    public void Configure(EntityTypeBuilder<Container> builder)
    {
        builder.ToTable("Containers");

        // Primary Key
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Id)
            .HasConversion(new EntityIdValueConverter<ContainerID>())
            .IsRequired();

        // Complex Value Object: ISO (owned entity)
        builder.OwnsOne(c => c.ISO, iso =>
        {
            iso.Property(i => i.OwnerCode)
                .HasColumnName("ISO_OwnerCode")
                .HasMaxLength(3)
                .IsRequired();
            
            iso.Property(i => i.CategoryIdentifier)
                .HasColumnName("ISO_CategoryIdentifier")
                .HasMaxLength(1)
                .IsRequired();
            
            iso.Property(i => i.SerialNumber)
                .HasColumnName("ISO_SerialNumber")
                .HasMaxLength(6)
                .IsRequired();
            
            iso.Property(i => i.CheckDigit)
                .HasColumnName("ISO_CheckDigit")
                .IsRequired();
        });
        builder.Navigation(c => c.ISO).IsRequired();

        // Enum: CargoType
        builder.Property(c => c.CargoType)
            .HasConversion<string>()
            .HasColumnName("CargoType")
            .HasMaxLength(50)
            .IsRequired();

        // Enum: ContainerStatus
        builder.Property(c => c.Status)
            .HasConversion<string>()
            .HasColumnName("Status")
            .HasMaxLength(50)
            .IsRequired();

        // Complex Value Object: Location (owned entity)
        builder.OwnsOne(c => c.Location, loc =>
        {
            loc.Property(l => l.Bay)
                .HasColumnName("Location_Bay")
                .IsRequired();
            
            loc.Property(l => l.Row)
                .HasColumnName("Location_Row")
                .IsRequired();
            
            loc.Property(l => l.Tier)
                .HasColumnName("Location_Tier")
                .IsRequired();
        });
        builder.Navigation(c => c.Location).IsRequired();

        // Indexes
        builder.HasIndex(c => c.Status)
            .HasDatabaseName("IX_Container_Status");
    }
}

