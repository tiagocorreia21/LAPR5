using Domain.Model.Shared;
using Domain.Model.ShippingAgentRepresentative;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataModel.EntityTypeConfiguration;

public class ShippingAgentRepresentativeEntityTypeConfiguration : IEntityTypeConfiguration<ShippingAgentRepresentative>
{
    public void Configure(EntityTypeBuilder<ShippingAgentRepresentative> builder)
    {
        builder.ToTable("Shipping Agent Representatives");
        
        // primary key
        builder.HasKey(sar => sar.Id);
        builder.Property(sar => sar.Id).ValueGeneratedOnAdd();
        
        // name
        builder.Property(sar => sar.Name)
            .HasConversion(name => name.NameString, value => new Name(value))
            .HasColumnName("Name")
            .IsRequired();
        
        // email
        builder.Property(sar => sar.Email)
            .HasConversion(email => email.Value, value => new Email(value))
            .HasColumnName("Email")
            .IsRequired();
        
        // phone number
        builder.Property(sar => sar.PhoneNumber)
            .HasConversion(phoneNumber => phoneNumber._phoneNumber, value => new PhoneNumber(value))
            .HasColumnName("Phone Number")
            .IsRequired();
        
        // citizen id
        builder.Property(sar => sar.CitizenId)
            .HasConversion(citizenId => citizenId.CitizenIdL, value => new CitizenId(value))
            .HasColumnName("Citizen ID")
            .IsRequired();
        
        // status 
        builder.Property(sar => sar.Status)
            .HasConversion<string>()
            .HasColumnName("Status")
            .IsRequired();
        
        // Foreign Key Configuration
        builder.Property(sar => sar.ShippingAgentOrganizationId)
            .HasColumnName("Shipping Agent Organization ID")
            .IsRequired();
        
    }
}