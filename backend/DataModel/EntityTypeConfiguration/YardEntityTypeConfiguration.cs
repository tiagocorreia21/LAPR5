using Domain.Model.Storage;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Domain.Model.Shared;

namespace DataModel.EntityTypeConfiguration;

public class YardEntityTypeConfiguration : IEntityTypeConfiguration<Yard>
{
    public void Configure(EntityTypeBuilder<Yard> builder)
    {
        // Value Object: Name (specific to Yard)
        builder.Property(y => y.Name)
            .HasConversion(
                name => name.NameString,
                value => new Name(value))
            .HasColumnName("Name")
            .HasMaxLength(200)
            .IsRequired();
    }
}

