using Domain.Model.Shared;
using Domain.Model.User;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TodoApi.Models;

namespace DataModel.EntityTypeConfiguration;

public class UserEntityTypeConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("Users");
        
        // primary key
        builder.HasKey(u => u.Id);
        builder.Property(u => u.Id).ValueGeneratedOnAdd();
        
        // email
        builder.Property(u => u.Email)
            .HasConversion(email => email.Value, value => new Email(value))
            .HasColumnName("Email")
            .IsRequired();
        
        builder.HasIndex(u => u.Email).IsUnique();
        
        // name
        builder.Property(u => u.Name)
            .HasConversion(name => name.NameString, value => new Name(value))
            .HasColumnName("Name")
            .IsRequired();
        
        // role
        builder.Property(u => u.Role)
            .HasConversion<string>()
            .HasColumnName("Role")
            .IsRequired();
    }
}
