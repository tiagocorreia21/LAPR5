using TodoApi.Models.Qualification;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DataModel.ValueConverters;

namespace DataModel.EntityTypeConfiguration;

public class QualificationEntityTypeConfiguration : IEntityTypeConfiguration<Qualification>
{
    public void Configure(EntityTypeBuilder<Qualification> builder)
    {
        builder.ToTable("Qualifications");

        // Primary Key - using EntityIdValueConverter
        builder.HasKey(q => q.Id);
        builder.Property(q => q.Id)
            .HasConversion(new EntityIdValueConverter<QualificationId>())
            .IsRequired();

        // QualificationCode
        builder.Property(q => q.QualificationCode)
            .HasConversion(
                code => code.ToString(),
                v => new QualificationCode(v))
            .HasColumnName("Code")
            .HasMaxLength(100)
            .IsRequired();

        // QualificationDesignation
        builder.Property(q => q.QualificationDesignation)
            .HasConversion(
                d => d.Designation,
                v => new QualificationDesignation(v))
            .HasColumnName("Designation")
            .HasMaxLength(200)
            .IsRequired();

        // QualificationDescription
        builder.Property(q => q.QualificationDescription)
            .HasConversion(
                desc => desc.Description,
                v => new QualificationDescription(v))
            .HasColumnName("Description")
            .HasMaxLength(1000)
            .IsRequired(false);

        builder.HasIndex(q => q.QualificationCode).HasDatabaseName("IX_Qualification_Code");
    }
}
