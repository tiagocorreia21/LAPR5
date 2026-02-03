using Domain.Model.Vessel;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DataModel.ValueConverters;
using Domain.Model.Shared;
using Domain.Model.VesselType;

namespace DataModel.EntityTypeConfiguration;

public class VesselTypeEntityTypeConfiguration : IEntityTypeConfiguration<VesselType>
{
    public void Configure(EntityTypeBuilder<VesselType> builder)
    {
        builder.ToTable("VesselTypes");

        builder.HasKey(v => v.Id);
        builder.Property(v => v.Id)
            .HasConversion(new EntityIdValueConverter<VesselTypeID>())
            .IsRequired();

        builder.Property(v => v.Name)
            .HasConversion(
                name => name.NameString,
                value => new Name(value))
            .HasColumnName("Name")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(v => v.Description)
            .HasConversion(
                description => description.Value,
                value => new Description(value))
            .HasColumnName("Description")
            .HasMaxLength(500)
            .IsRequired(false);

        builder.OwnsOne(v => v.Capacity, capacity =>
        {
            capacity.Property(c => c.Value)
                .HasColumnName("Capacity")
                .IsRequired();
    
            capacity.Property(c => c.Category)
                .HasConversion(
                    cat => cat.Value.ToString(),
                    value => new Category(value))
                .HasColumnName("Category")
                .HasMaxLength(50)
                .IsRequired();
    
            capacity.HasIndex(c => c.Category)
                .HasDatabaseName("IX_VesselType_Category");
        });




        builder.Property(v => v.MaxRows)
            .HasConversion(
                maxRows => maxRows.Value,
                value => new MaxRows(value))
            .HasColumnName("MaxRows")
            .IsRequired();

        builder.Property(v => v.MaxBays)
            .HasConversion(
                maxBays => maxBays.Value,
                value => new MaxBays(value))
            .HasColumnName("MaxBays")
            .IsRequired();

        builder.Property(v => v.MaxTiers)
            .HasConversion(
                maxTiers => maxTiers.Value,
                value => new MaxTiers(value))
            .HasColumnName("MaxTiers")
            .IsRequired();

        builder.HasIndex(v => v.Name)
            .IsUnique()
            .HasDatabaseName("IX_VesselType_Name");

    }
}