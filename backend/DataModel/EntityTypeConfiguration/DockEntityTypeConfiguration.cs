using Domain.Model.Dock;
using Domain.Model.Storage;
using Domain.Model.Vessel;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DataModel.ValueConverters;
using Domain.Model.Shared;
using TodoApi.Models.FisicalResources;
using System.Linq;

namespace DataModel.EntityTypeConfiguration;

public class DockEntityTypeConfiguration : IEntityTypeConfiguration<Dock>
{
    public void Configure(EntityTypeBuilder<Dock> builder)
    {
        builder.ToTable("Docks");

        // Primary Key - using EntityIdValueConverter
        builder.HasKey(d => d.Id);
        builder.Property(d => d.Id)
            .HasConversion(new EntityIdValueConverter<DockID>())
            .IsRequired();

        // Ignore the public read-only properties since we're using OwnsMany on the private fields
        builder.Ignore(d => d.AllowedVesselTypeIds);
        builder.Ignore(d => d.ResourceIds);
        builder.Ignore(d => d.StorageAreaIds);

        // Value Object: Name (simple value conversion)
        builder.Property(d => d.Name)
            .HasConversion(
                name => name.NameString,
                value => new Name(value))
            .HasColumnName("Name")
            .HasMaxLength(200)
            .IsRequired();

        // Value Object: Dockside (simple value conversion)
        builder.Property(d => d.Dockside)
            .HasConversion(
                dockside => dockside.Value,
                value => new Dockside(value))
            .HasColumnName("Dockside")
            .HasMaxLength(50)
            .IsRequired();

        // Value Object: Location (simple value conversion)
        builder.Property(d => d.Location)
            .HasConversion(
                location => location.BayNumber,
                value => new DockLocation(value))
            .HasColumnName("Location")
            .IsRequired();

        // Value Object: Length (simple value conversion)
        builder.Property(d => d.Length)
            .HasConversion(
                length => length.Value,
                value => new DockLength(value))
            .HasColumnName("Length")
            .HasColumnType("decimal(10,2)")
            .IsRequired();

        // Value Object: Depth (simple value conversion)
        builder.Property(d => d.Depth)
            .HasConversion(
                depth => depth.Value,
                value => new DockDepth(value))
            .HasColumnName("Depth")
            .HasColumnType("decimal(10,2)")
            .IsRequired();

        // Value Object: MaxTEU (simple value conversion)
        builder.Property(d => d.MaxTEU)
            .HasConversion(
                maxTeu => maxTeu.Value,
                value => new MaxTEU(value))
            .HasColumnName("MaxTEU")
            .IsRequired();

        // Value Object: MaxDraft (simple value conversion)
        builder.Property(d => d.MaxDraft)
            .HasConversion(
                maxDraft => maxDraft.Value,
                value => new MaxDraftMeters(value))
            .HasColumnName("MaxDraft")
            .HasColumnType("decimal(10,2)")
            .IsRequired();

        // Enum: DockStatus
        builder.Property(d => d.Status)
            .HasConversion<string>()
            .HasColumnName("Status")
            .HasMaxLength(50)
            .IsRequired();

        // Many-to-many relationship with Resource using auxiliary table
        builder.OwnsMany<ResourceID>("_resourceIds", navigationBuilder =>
        {
            navigationBuilder.ToTable("DockResources");

            navigationBuilder.WithOwner()
                .HasForeignKey("DockId");

            navigationBuilder.Property<string>("DockId")
                .IsRequired();

            // Map the ResourceID as a value object with conversion
            navigationBuilder.Property(r => r.Value)
                .HasConversion(
                    guid => guid.ToString(),
                    str => Guid.Parse(str))
                .HasColumnName("ResourceId")
                .IsRequired();

            navigationBuilder.HasKey("DockId", "Value");
        });

        // Many-to-many relationship with VesselType using auxiliary table
        builder.OwnsMany<VesselTypeID>("_allowedVesselTypeIds", navigationBuilder =>
        {
            navigationBuilder.ToTable("DockAllowedVesselTypes");

            navigationBuilder.WithOwner()
                .HasForeignKey("DockId");

            navigationBuilder.Property<string>("DockId")
                .IsRequired();

            // Map the VesselTypeID as a value object with conversion
            navigationBuilder.Property(v => v.Value)
                .HasConversion(
                    guid => guid.ToString(),
                    str => Guid.Parse(str))
                .HasColumnName("VesselTypeId")
                .IsRequired();

            navigationBuilder.HasKey("DockId", "Value");
        });

        // Many-to-many relationship with StorageArea using auxiliary table
        builder.OwnsMany<StorageAreaID>("_storageAreaIds", navigationBuilder =>
        {
            navigationBuilder.ToTable("DockStorageAreas");

            navigationBuilder.WithOwner()
                .HasForeignKey("DockId");

            navigationBuilder.Property<string>("DockId")
                .IsRequired();

            // Map the StorageAreaID as a value object with conversion
            navigationBuilder.Property(s => s.Value)
                .HasConversion(
                    guid => guid.ToString(),
                    str => Guid.Parse(str))
                .HasColumnName("StorageAreaId")
                .IsRequired();

            navigationBuilder.HasKey("DockId", "Value");
        });

        // Indexes
        builder.HasIndex(d => d.Name)
            .HasDatabaseName("IX_Dock_Name");

        builder.HasIndex(d => d.Status)
            .HasDatabaseName("IX_Dock_Status");
    }
}
