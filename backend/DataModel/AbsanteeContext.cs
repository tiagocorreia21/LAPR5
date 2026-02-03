﻿using DataModel.EntityTypeConfiguration;
using Domain.Model.Dock;
using Domain.Model.Vessel;
using Domain.Model.VesselVisitNotification;
using Domain.Model.CargoManifest;
using Domain.Model.Container;
using TodoApi.Models.Qualification;
using Microsoft.EntityFrameworkCore;
using TodoApi.Models.FisicalResources;
using Domain.Model.ShippingAgentOrganization;
using Domain.Model.ShippingAgentRepresentative;
using Domain.Model.StaffMember;
using Domain.Model.Storage;
using Domain.Model.User;

namespace DataModel;

public class AbsanteeContext : DbContext
{
    public DbSet<StorageArea> StorageAreas { get; set; }
    public DbSet<Dock> Docks { get; set; }
    public DbSet<Resource> Resources { get; set; }
    public DbSet<VesselRecord> VesselRecords { get; set; }

    public DbSet<Staff> StaffMembers { get; set; }

    public DbSet<Qualification> Qualifications { get; set; }
    public DbSet<VisitNotification> VisitNotifications { get; set; }
    public DbSet<CargoManifest> CargoManifests { get; set; }
    public DbSet<Container> Containers { get; set; }
    public DbSet<VesselType> VesselTypes { get; set; }

    public DbSet<ShippingAgentOrganization> ShippingAgentOrganizations { get; set; }

    public DbSet<ShippingAgentRepresentative> ShippingAgentRepresentatives { get; set; }
    
    public DbSet<User> Users { get; set; }
    
    public AbsanteeContext(DbContextOptions<AbsanteeContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Apply entity configurations - each configuration handles its own value object mappings
        modelBuilder.ApplyConfiguration(new DockEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new StorageAreaEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new WarehouseEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new YardEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new ResourceEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new VesselRecordEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new StaffEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new QualificationEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new VesselVisitNotificationsEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new CargoManifestEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new ContainerEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new VesselTypeEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new ShippingAgentOrganizationEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new ShippingAgentRepresentativeEntityTypeConfiguration());
        modelBuilder.ApplyConfiguration(new UserEntityTypeConfiguration());
    }
}