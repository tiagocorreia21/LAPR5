﻿using Domain.Model;
using Domain.Model.Shared;
using Domain.Model.ShippingAgentOrganization;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataModel.EntityTypeConfiguration;

public class ShippingAgentOrganizationEntityTypeConfiguration : IEntityTypeConfiguration<ShippingAgentOrganization>
{
    public void Configure(EntityTypeBuilder<ShippingAgentOrganization> builder)
    {
        builder.ToTable("Shipping Agent Organizations");
        
        // primary key
        builder.HasKey(sao => sao.Id);
        builder.Property(sao => sao.Id).ValueGeneratedOnAdd();
        
        // legal name
        builder.Property(sao => sao.LegalName)
            .HasConversion(name => name.NameString, value => new Name(value))
            .HasColumnName("Legal Name")
            .IsRequired();
        
        // alternative name
        builder.Property(sao => sao.AlternativeName)
            .HasConversion(name => name.NameString, value => new Name(value))
            .HasColumnName("Alternative Name")
            .IsRequired();
        
        // identifier
        builder.Property(sao => sao.Identifier)
            .HasConversion(identifier => identifier.Identifier, value => new ShippingAgentOrganizationIdentifier(value))
            .HasColumnName("Identifier")
            .IsRequired();
        
        // address
        builder.OwnsOne(sao => sao.Address, addressBuilder =>
        {
            addressBuilder.Property(a => a.Street)
                .HasColumnName("Street")
                .IsRequired();

            addressBuilder.Property(a => a.PostalCode)
                .HasColumnName("Postal Code")
                .IsRequired();
        });
        
        // tax number 
        builder.Property(sao => sao.TaxNumber)
            .HasConversion(taxNumber => taxNumber.FullVatNumber, value => TaxNumber.Create(value))
            .HasColumnName("Tax Number")
            .IsRequired();
        
        // One-to-Many Configuration
        builder.HasMany(sao => sao.Representatives)
            .WithOne(sar => sar.ShippingAgentOrganization)
            .HasForeignKey(sar => sar.ShippingAgentOrganizationId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
