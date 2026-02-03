using Domain.Model.Storage;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DataModel.ValueConverters;
using Domain.Model.Shared;

namespace DataModel.EntityTypeConfiguration;

public class StorageAreaEntityTypeConfiguration : IEntityTypeConfiguration<StorageArea>
{
    public void Configure(EntityTypeBuilder<StorageArea> builder)
    {
        builder.ToTable("StorageAreas");

        // Primary Key - using EntityIdValueConverter
        builder.HasKey(s => s.Id);
        builder.Property(s => s.Id)
            .HasConversion(new EntityIdValueConverter<StorageAreaID>())
            .IsRequired();

        // Discriminator for TPH (Table Per Hierarchy) - to differentiate between Warehouse and Yard
        builder.HasDiscriminator<string>("StorageAreaType")
            .HasValue<Warehouse>("WAREHOUSE")
            .HasValue<Yard>("YARD");

        // Enum: StorageType
        builder.Property(s => s.Type)
            .HasConversion<string>()
            .HasColumnName("Type")
            .HasMaxLength(50)
            .IsRequired();

        // Value Object: Location (simple value conversion)
        builder.Property(s => s.Location)
            .HasConversion(
                location => location.LocationString,
                value => new Location(value))
            .HasColumnName("Location")
            .HasMaxLength(200)
            .IsRequired();

        // Value Object: MaxCapacity (simple value conversion)
        builder.Property(s => s.MaxCapacity)
            .HasConversion(
                maxCapacity => maxCapacity.Capacity,
                value => new MaxCapacity(value))
            .HasColumnName("MaxCapacity")
            .IsRequired();

        // Value Object: CurrentOccupancy (simple value conversion)
        builder.Property(s => s.CurrentOccupancy)
            .HasConversion(
                currentOccupancy => currentOccupancy.Occupancy,
                value => new CurrentOccupancy(value))
            .HasColumnName("CurrentOccupancy")
            .IsRequired();

        // Ignore the public read-only properties since we're using OwnsMany on the private fields
        builder.Ignore(s => s.AssignedDocks);
        builder.Ignore(s => s.DockDistances);
        builder.Ignore(s => s.ServesAllDocks);

        // Many-to-many relationship with Dock using auxiliary table
        builder.OwnsMany<Domain.Model.Dock.DockID>("_assignedDocks", navigationBuilder =>
        {
            navigationBuilder.ToTable("StorageAreaAssignedDocks");

            navigationBuilder.WithOwner()
                .HasForeignKey("StorageAreaId");

            navigationBuilder.Property<string>("StorageAreaId")
                .IsRequired();

            // Map the DockID as a value object - store the Guid as string
            navigationBuilder.Property<Guid>("Value")
                .HasColumnName("DockId")
                .IsRequired();

            navigationBuilder.HasKey("StorageAreaId", "Value");
        });

        // DockDistances - complementary information for logistics planning
        builder.OwnsMany<DockDistance>("_dockDistances", navigationBuilder =>
        {
            navigationBuilder.ToTable("StorageAreaDockDistances");

            navigationBuilder.WithOwner()
                .HasForeignKey("StorageAreaId");

            navigationBuilder.Property<string>("StorageAreaId")
                .IsRequired();

            // Map DockID
            navigationBuilder.Property(dd => dd.DockId)
                .HasConversion(
                    dockId => dockId.AsString(),
                    value => new Domain.Model.Dock.DockID(value))
                .HasColumnName("DockId")
                .IsRequired();

            // Map DistanceInMeters
            navigationBuilder.Property(dd => dd.DistanceInMeters)
                .HasColumnName("DistanceInMeters")
                .HasColumnType("decimal(10,2)")
                .IsRequired();

            navigationBuilder.HasKey("StorageAreaId", "DockId");
        });
    }
}


