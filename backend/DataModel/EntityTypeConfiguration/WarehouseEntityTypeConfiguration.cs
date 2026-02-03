using Domain.Model.Storage;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Domain.Model.Shared;

namespace DataModel.EntityTypeConfiguration;

public class WarehouseEntityTypeConfiguration : IEntityTypeConfiguration<Warehouse>
{
    public void Configure(EntityTypeBuilder<Warehouse> builder)
    {
        // Value Object: Name (specific to Warehouse)
        builder.Property(w => w.Name)
            .HasConversion(
                name => name.NameString,
                value => new Name(value))
            .HasColumnName("Name")
            .HasMaxLength(200)
            .IsRequired();
    }
}

