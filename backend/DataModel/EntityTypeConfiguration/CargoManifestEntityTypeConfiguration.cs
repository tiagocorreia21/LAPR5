using Domain.Model.CargoManifest;
using Domain.Model.Container;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using DataModel.ValueConverters;
using System;
using System.Linq;
using System.Collections.Generic;

namespace DataModel.EntityTypeConfiguration;

public class CargoManifestEntityTypeConfiguration : IEntityTypeConfiguration<CargoManifest>
{
    public void Configure(EntityTypeBuilder<CargoManifest> builder)
    {
        builder.ToTable("CargoManifests");

        // Primary Key
        builder.HasKey(cm => cm.Id);
        builder.Property(cm => cm.Id)
            .HasConversion(new EntityIdValueConverter<CargoManifestID>())
            .IsRequired();

        // Enum: ManifestType
        builder.Property(cm => cm.ManifestType)
            .HasConversion<string>()
            .HasColumnName("ManifestType")
            .HasMaxLength(50)
            .IsRequired();

        // Complex Value Object: ManifestEntry (owned entity)
        builder.OwnsOne(cm => cm.ManifestEntry, entry =>
        {
            // Ignore the public read-only properties to prevent EF from treating them as navigation properties
            entry.Ignore(e => e.ContainerIDs);
            entry.Ignore(e => e.CargoTypes);
            
            // ContainerIDs - armazenar como string delimitada (CSV)
            var containerIdsConverter = new ValueConverter<List<ContainerID>, string>(
                ids => string.Join(",", ids.Select(id => id.AsString())),
                str => string.IsNullOrEmpty(str) 
                    ? new List<ContainerID>() 
                    : str.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries)
                         .Select(s => new ContainerID(Guid.Parse(s)))
                         .ToList()
            );

            entry.Property("_containerIDs")
                .HasColumnName("ContainerIDs")
                .HasConversion(containerIdsConverter)
                .HasMaxLength(4000);

            // CargoTypes - armazenar como string delimitada (CSV)
            var cargoTypesConverter = new ValueConverter<List<CargoType>, string>(
                types => string.Join(",", types.Select(t => t.ToString())),
                str => string.IsNullOrEmpty(str)
                    ? new List<CargoType>()
                    : str.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries)
                         .Select(s => (CargoType)Enum.Parse(typeof(CargoType), s))
                         .ToList()
            );

            entry.Property("_cargoTypes")
                .HasColumnName("CargoTypes")
                .HasConversion(cargoTypesConverter)
                .HasMaxLength(2000);
        });
        builder.Navigation(cm => cm.ManifestEntry).IsRequired();

        // Indexes
        builder.HasIndex(cm => cm.ManifestType)
            .HasDatabaseName("IX_CargoManifest_ManifestType");
    }
}

