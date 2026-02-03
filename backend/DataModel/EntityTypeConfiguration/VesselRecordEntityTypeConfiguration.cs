using Domain.Model.Vessel;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DataModel.ValueConverters;
using Domain.Model.Shared;

namespace DataModel.EntityTypeConfiguration;

public class VesselRecordEntityTypeConfiguration : IEntityTypeConfiguration<VesselRecord>
{
    public void Configure(EntityTypeBuilder<VesselRecord> builder)
    {
        builder.ToTable("VesselRecords");

        // Primary Key - using EntityIdValueConverter
        builder.HasKey(v => v.Id);
        builder.Property(v => v.Id)
            .HasConversion(new EntityIdValueConverter<VesselRecordID>())
            .IsRequired();

        // Value Object: ImoNumber (simple value conversion)
        builder.Property(v => v.ImoNumber)
            .HasConversion(
                imoNumber => imoNumber.Value,
                value => new ImoNumber(value))
            .HasColumnName("ImoNumber")
            .HasMaxLength(10)
            .IsRequired();

        // Value Object: VesselName (Name - simple value conversion)
        builder.Property(v => v.VesselName)
            .HasConversion(
                name => name.NameString,
                value => new Name(value))
            .HasColumnName("VesselName")
            .HasMaxLength(200)
            .IsRequired();

        // Value Object: VesselTypeId (EntityId conversion)
        builder.Property(v => v.VesselTypeId)
            .HasConversion(new EntityIdValueConverter<VesselTypeID>())
            .HasColumnName("VesselTypeId")
            .IsRequired();

        // Value Object: Operator (simple value conversion)
        builder.Property(v => v.Operator)
            .HasConversion(
                op => op.Value,
                value => new Operator(value))
            .HasColumnName("Operator")
            .HasMaxLength(200)
            .IsRequired();

        // Indexes
        builder.HasIndex(v => v.ImoNumber)
            .IsUnique()
            .HasDatabaseName("IX_VesselRecord_ImoNumber");

        builder.HasIndex(v => v.VesselName)
            .HasDatabaseName("IX_VesselRecord_VesselName");

        builder.HasIndex(v => v.Operator)
            .HasDatabaseName("IX_VesselRecord_Operator");
    }
}