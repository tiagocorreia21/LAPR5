using TodoApi.Models.Staff;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DataModel.ValueConverters;
using TodoApi.Models.Shared;
using Domain.Model.Shared;
using Domain.Model.StaffMember;
using TodoApi.Models.Qualification;

namespace DataModel.EntityTypeConfiguration;

public class StaffEntityTypeConfiguration : IEntityTypeConfiguration<Staff>
{
    public void Configure(EntityTypeBuilder<Staff> builder)
    {
        builder.ToTable("Staffs");

        // Primary Key - using StaffId converter
        builder.HasKey(s => s.Id);
        builder.Property(s => s.Id)
            .HasConversion(new EntityIdValueConverter<StaffId>())
            .IsRequired();

        // MecanographicNumber, Email, Phone are stored as primitive strings with unique indexes
        // They are already configured in the Staff entity with [Column] and [Index] attributes
        // No need for converters here - EF will use the value properties directly
        builder.Ignore(s => s.MecanographicNumber);
        builder.Ignore(s => s.Email);
        builder.Ignore(s => s.Phone);

        // ShortName
        builder.Property(s => s.ShortName)
            .HasColumnName("ShortName")
            .HasMaxLength(200)
            .IsRequired(false);

        // Value Object: Name (FullName)
        builder.Property(s => s.Name)
            .HasConversion(
                name => name.fullName,
                v => new FullName(v))
            .HasColumnName("Name")
            .HasMaxLength(300)
            .IsRequired(false);

        // Collection: Qualifications (store as owned entities in separate table)
        builder.OwnsMany(s => s.Qualifications, q =>
        {
            q.WithOwner().HasForeignKey("StaffId");
            q.Property<int>("Id");
            q.HasKey("Id");
            
            // Ignore the Value property from QualificationId (it's a Guid)
            q.Ignore(p => p.Value);
            
            // Map the QualificationId as a string shadow property (no converter needed)
            q.Property<string>("QualificationId")
                .IsRequired();
            
            q.ToTable("StaffQualifications");
        });

        // --- OperationalWindow (Value Object) ---
        builder.OwnsOne(s => s.OperationalWindow, ow =>
        {
            ow.OwnsMany(w => w.Monday, tr => { ConfigureTimeRange(tr, "Monday"); });
            ow.OwnsMany(w => w.Tuesday, tr => { ConfigureTimeRange(tr, "Tuesday"); });
            ow.OwnsMany(w => w.Wednesday, tr => { ConfigureTimeRange(tr, "Wednesday"); });
            ow.OwnsMany(w => w.Thursday, tr => { ConfigureTimeRange(tr, "Thursday"); });
            ow.OwnsMany(w => w.Friday, tr => { ConfigureTimeRange(tr, "Friday"); });
            ow.OwnsMany(w => w.Saturday, tr => { ConfigureTimeRange(tr, "Saturday"); });
            ow.OwnsMany(w => w.Sunday, tr => { ConfigureTimeRange(tr, "Sunday"); });
        });
        builder.Navigation(s => s.OperationalWindow).IsRequired();

        // --- Status (Enum) ---
        builder.Property(s => s.Status)
            .HasConversion<string>()
            .HasColumnName("Status")
            .IsRequired();

        // Indexes
        builder.HasIndex(s => s.ShortName).HasDatabaseName("IX_Staff_ShortName");
        builder.HasIndex(s => s.Status).HasDatabaseName("IX_Staff_Status");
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
        builder.ToTable($"Staff_OperationalWindow_{dayName}");
    }
}
