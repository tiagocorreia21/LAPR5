using DataModel;
using Domain.Model;
using Domain.Model.Shared;
using Domain.Model.ShippingAgentOrganization;
using Domain.Model.ShippingAgentRepresentative;
using Domain.Model.Vessel;
using Domain.Model.VesselType;
using Domain.Model.Dock;
using Domain.Model.Storage;
using Domain.Model.StaffMember;
using Domain.Model.VesselVisitNotification;
using TodoApi.Models.Qualification;
using TodoApi.Models.Staff;
using TodoApi.Models.Shared;
using TodoApi.Models.FisicalResources;

namespace WebApi;

public class DataSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();

        var context = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();

        // --- Seed VesselTypes (para testar AllowedVesselTypeIds dos Docks) ---
        if (!context.Set<VesselType>().Any())
        {
            var vesselTypes = new[]
            {
                new VesselType(
                    new Name("Feeder Vessel"),
                    new Description("Small regional feeder vessel, limited TEU capacity"),
                    new Capacity(1500, new Category(Category.CategoryType.FeederVessels)),
                    new MaxRows(10),
                    new MaxBays(15),
                    new MaxTiers(5)
                ),
                new VesselType(
                    new Name("Panamax Vessel"),
                    new Description("Medium-size vessel that fits through the Panama Canal"),
                    new Capacity(5000, new Category(Category.CategoryType.PanamaxVessels)),
                    new MaxRows(18),
                    new MaxBays(25),
                    new MaxTiers(8)
                ),
                new VesselType(
                    new Name("Post-Panamax Vessel"),
                    new Description("Larger vessel requiring deeper berths and more cranes"),
                    new Capacity(12000, new Category(Category.CategoryType.PostPanamaxVessels)),
                    new MaxRows(22),
                    new MaxBays(30),
                    new MaxTiers(10)
                )
            };

            context.Set<VesselType>().AddRange(vesselTypes);
        }

        // Seed ShippingAgentOrganization (3 sample objects)
        if (!context.Set<ShippingAgentOrganization>().Any())
        {
            var orgs = new[]
            {
                new ShippingAgentOrganization(
                    new ShippingAgentOrganizationIdentifier("Org A"),
                    new Name("Organization name 1"),
                    new Name("Alternative name 1"),
                    new Address("street 1", "postal code 1"),
                    TaxNumber.Create("PT123456789")),

                new ShippingAgentOrganization(
                    new ShippingAgentOrganizationIdentifier("Org B"),
                    new Name("Organization name 2"),
                    new Name("Alternative name 2"),
                    new Address("street 2", "postal code 2"),
                    TaxNumber.Create("PT123456798")),

                new ShippingAgentOrganization(
                    new ShippingAgentOrganizationIdentifier("Org C"),
                    new Name("Organization name 3"),
                    new Name("Alternative name 3"),
                    new Address("street 1", "postal code 3"),
                    TaxNumber.Create("PT123456987"))
            };

            context.Set<ShippingAgentOrganization>().AddRange(orgs);
            await context.SaveChangesAsync();
        }

        // Seed Docks (3 sample objects)
        // Note: Resources will be assigned to docks after resources are created
        if (!context.Set<Dock>().Any())
        {

            var docks = new[]
            {
                new Dock(
                    new Name("North Terminal Dock"),
                    new Dockside("North"),
                    new DockLocation(1),
                    new DockLength(250.0),
                    new DockDepth(15.0),
                    new MaxTEU(5000),
                    new MaxDraftMeters(12.5),
                    null, // Resources will be assigned later
                    null  // No vessel type restrictions
                ),

                new Dock(
                    new Name("South Terminal Dock"),
                    new Dockside("South"),
                    new DockLocation(2),
                    new DockLength(300.0),
                    new DockDepth(18.0),
                    new MaxTEU(12000),
                    new MaxDraftMeters(16.0),
                    null, // Resources will be assigned later
                    null  // No vessel type restrictions
                ),

                new Dock(
                    new Name("East Container Terminal"),
                    new Dockside("East"),
                    new DockLocation(3),
                    new DockLength(280.0),
                    new DockDepth(16.0),
                    new MaxTEU(8000),
                    new MaxDraftMeters(14.0),
                    null, // Resources will be assigned later
                    null  // No vessel type restrictions
                )
            };

            context.Set<Dock>().AddRange(docks);
        }

        // Save docks first to get their IDs
        await context.SaveChangesAsync();

        // Seed StorageAreas (6 sample objects: Warehouses and Yards)
        if (!context.Set<StorageArea>().Any())
        {
            // Get the created docks to reference their IDs
            var allDocks = context.Set<Dock>().ToList();
            var northDock = allDocks.FirstOrDefault(d => d.Name.NameString == "North Terminal Dock");
            var southDock = allDocks.FirstOrDefault(d => d.Name.NameString == "South Terminal Dock");
            var eastDock = allDocks.FirstOrDefault(d => d.Name.NameString == "East Container Terminal");

            var storageAreas = new List<StorageArea>();

            // 1. WAREHOUSE - Central Warehouse (serves all docks)
            var warehouse1 = new Warehouse(
                new Name("Central Warehouse"),
                new Location("Zone A - Main Warehouse"),
                new MaxCapacity(50000),
                new CurrentOccupancy(12500),
                new List<DockID>() // Empty = serves all docks
            );

            if (northDock != null)
                warehouse1.AddDockDistance(new DockDistance(northDock.Id, 120.0m));
            if (southDock != null)
                warehouse1.AddDockDistance(new DockDistance(southDock.Id, 250.5m));
            if (eastDock != null)
                warehouse1.AddDockDistance(new DockDistance(eastDock.Id, 180.0m));

            storageAreas.Add(warehouse1);

            // 2. WAREHOUSE - Cold Storage Unit (serves South and East docks)
            var warehouse2 = new Warehouse(
                new Name("Refrigerated Warehouse"),
                new Location("Zone B - Cold Storage"),
                new MaxCapacity(8000),
                new CurrentOccupancy(6400),
                new List<DockID>()
            );

            if (southDock != null)
            {
                warehouse2.AddAssignedDock(southDock.Id);
                warehouse2.AddDockDistance(new DockDistance(southDock.Id, 95.0m));
            }

            if (eastDock != null)
            {
                warehouse2.AddAssignedDock(eastDock.Id);
                warehouse2.AddDockDistance(new DockDistance(eastDock.Id, 140.0m));
            }

            storageAreas.Add(warehouse2);

            // 3. YARD - North Container Yard (serves North dock only)
            var yard1 = new Yard(
                new Name("North Container Yard"),
                new Location("Yard A - North Terminal"),
                new MaxCapacity(100000),
                new CurrentOccupancy(65000),
                northDock != null ? new List<DockID> { northDock.Id } : new List<DockID>()
            );

            if (northDock != null)
                yard1.AddDockDistance(new DockDistance(northDock.Id, 50.0m));

            storageAreas.Add(yard1);

            // 4. WAREHOUSE - Hazmat Storage (North dock only)
            var warehouse3 = new Warehouse(
                new Name("Hazmat Storage"),
                new Location("Zone C - Isolated Area"),
                new MaxCapacity(3000),
                new CurrentOccupancy(750),
                northDock != null ? new List<DockID> { northDock.Id } : new List<DockID>()
            );

            if (northDock != null)
                warehouse3.AddDockDistance(new DockDistance(northDock.Id, 80.0m));

            storageAreas.Add(warehouse3);

            // 5. YARD - South Vehicle Yard (South and East docks)
            var yard2 = new Yard(
                new Name("Vehicle Storage Yard"),
                new Location("Yard B - Vehicle Lot"),
                new MaxCapacity(500),
                new CurrentOccupancy(180),
                new List<DockID>()
            );

            if (southDock != null)
            {
                yard2.AddAssignedDock(southDock.Id);
                yard2.AddDockDistance(new DockDistance(southDock.Id, 110.0m));
            }

            if (eastDock != null)
            {
                yard2.AddAssignedDock(eastDock.Id);
                yard2.AddDockDistance(new DockDistance(eastDock.Id, 130.0m));
            }

            storageAreas.Add(yard2);

            // 6. WAREHOUSE - Bulk Cargo Storage (serves all docks)
            var warehouse4 = new Warehouse(
                new Name("Bulk Cargo Warehouse"),
                new Location("Zone D - Bulk Handling"),
                new MaxCapacity(75000),
                new CurrentOccupancy(30000),
                new List<DockID>() // Empty = serves all docks
            );

            if (northDock != null)
                warehouse4.AddDockDistance(new DockDistance(northDock.Id, 200.0m));
            if (southDock != null)
                warehouse4.AddDockDistance(new DockDistance(southDock.Id, 150.0m));
            if (eastDock != null)
                warehouse4.AddDockDistance(new DockDistance(eastDock.Id, 120.0m));

            storageAreas.Add(warehouse4);

            context.Set<StorageArea>().AddRange(storageAreas);
        }

        await context.SaveChangesAsync();

        // Seed Vessels (3 sample objects)
        if (!context.Set<VesselRecord>().Any())
        {
            var vesselTypes = context.Set<VesselType>().ToList();

            // Find some VesselTypeIds to use
            var feederType = vesselTypes.FirstOrDefault(v => v.Name.NameString == "Feeder Vessel");
            var panamaxType = vesselTypes.FirstOrDefault(v => v.Name.NameString == "Panamax Vessel");
            var postPanamaxType = vesselTypes.FirstOrDefault(v => v.Name.NameString == "Post-Panamax Vessel");

            var vessels = new List<VesselRecord>
            {
                // 1. Santa Maria (explicit id)
                new VesselRecord(
                    new VesselRecordID(Guid.Parse("b1486597-c958-138d-d9b7-921b2e9f26c5")),
                    new ImoNumber("IMO9487457"),
                    new Name("Santa Maria"),
                    postPanamaxType != null ? postPanamaxType.Id : new VesselTypeID(Guid.NewGuid()),
                    new Operator("Maersk Group")
                ),

                // 2. Ocean Voyager
                new VesselRecord(
                    new ImoNumber("IMO9732101"),
                    new Name("Ocean Voyager"),
                    panamaxType != null ? panamaxType.Id : new VesselTypeID(Guid.NewGuid()),
                    new Operator("MSC Shipping")
                ),

                // 3. Atlantic Spirit
                new VesselRecord(
                    new ImoNumber("IMO9876543"),
                    new Name("Atlantic Spirit"),
                    feederType != null ? feederType.Id : new VesselTypeID(Guid.NewGuid()),
                    new Operator("CMA CGM Group")
                )
            };

            context.Set<VesselRecord>().AddRange(vessels);
        }

        await context.SaveChangesAsync();

        // Seed Qualifications (5 sample objects)
        if (!context.Set<Qualification>().Any())
        {
            var qualifications = new[]
            {
                new Qualification(
                    new QualificationDesignation("Crane Operator License"),
                    new QualificationCode("CRANE-01"),
                    new QualificationDescription("Certified to operate STS cranes and gantry cranes")
                ),
                new Qualification(
                    new QualificationDesignation("Forklift Certification"),
                    new QualificationCode("FORK-01"),
                    new QualificationDescription("Authorized to operate forklifts up to 10 tons")
                ),
                new Qualification(
                    new QualificationDesignation("Port Safety Training"),
                    new QualificationCode("SAFE-01"),
                    new QualificationDescription("Completed port safety and hazard awareness training")
                ),
                new Qualification(
                    new QualificationDesignation("Cargo Handler Certificate"),
                    new QualificationCode("CARGO-01"),
                    new QualificationDescription("Trained in cargo loading, unloading, and securing procedures")
                ),
                new Qualification(
                    new QualificationDesignation("First Aid Responder"),
                    new QualificationCode("MED-01"),
                    new QualificationDescription("Certified in emergency first aid and CPR")
                )
            };

            context.Set<Qualification>().AddRange(qualifications);
        }
        
        await context.SaveChangesAsync();

        // Seed Staff Members (5 sample objects)
        // Note: Staff-Qualification relationships can be added later via API
        if (!context.Set<Staff>().Any())
        {
            var staffMembers = new[]
            {
                // 1. John Silva - Crane Operator
                new Staff(
                    new MecanographicNumber("STF001"),
                    new PhoneNumber("+351912345001"),
                    "J.Silva",
                    null, // No qualifications initially (can be added via API)
                    null, // Default operational window
                    new FullName("John Silva"),
                    new Email("john.silva@port.com")
                ),

                // 2. Maria Santos - Forklift Driver
                new Staff(
                    new MecanographicNumber("STF002"),
                    new PhoneNumber("+351912345002"),
                    "M.Santos",
                    null,
                    null,
                    new FullName("Maria Santos"),
                    new Email("maria.santos@port.com")
                ),

                // 3. Pedro Costa - Cargo Handler
                new Staff(
                    new MecanographicNumber("STF003"),
                    new PhoneNumber("+351912345003"),
                    "P.Costa",
                    null,
                    null,
                    new FullName("Pedro Costa"),
                    new Email("pedro.costa@port.com")
                ),

                // 4. Ana Ferreira - Senior Supervisor
                new Staff(
                    new MecanographicNumber("STF004"),
                    new PhoneNumber("+351912345004"),
                    "A.Ferreira",
                    null,
                    null,
                    new FullName("Ana Ferreira"),
                    new Email("ana.ferreira@port.com")
                ),

                // 5. Carlos Mendes - Multi-qualified Operator
                new Staff(
                    new MecanographicNumber("STF005"),
                    new PhoneNumber("+351912345005"),
                    "C.Mendes",
                    null,
                    null,
                    new FullName("Carlos Mendes"),
                    new Email("carlos.mendes@port.com")
                )
            };

            context.Set<Staff>().AddRange(staffMembers);
        }

        await context.SaveChangesAsync();

        // Seed Physical Resources (6 sample objects: cranes, trucks, tractors)
        // Note: Resource-Qualification relationships can be added later via API
        if (!context.Set<Resource>().Any())
        {
            var resources = new[]
            {
                // 1. STS Crane - North Terminal
                new Resource(
                    null, // No qualifications initially (can be added via API)
                    null, // Default operational window
                    ResourceType.STS_CRANE,
                    ResourceStatus.AVAILABLE,
                    new ConfigTime(45.0), // 45 minutes config time
                    new OperationalCapacity("65 tons"),
                    "Ship-to-Shore Crane at North Terminal - Liebherr LHM 600"
                ),

                // 2. STS Crane - South Terminal
                new Resource(
                    null,
                    null,
                    ResourceType.STS_CRANE,
                    ResourceStatus.AVAILABLE,
                    new ConfigTime(45.0),
                    new OperationalCapacity("70 tons"),
                    "Ship-to-Shore Crane at South Terminal - Konecranes Gottwald"
                ),

                // 3. Yard Crane - Container Yard A
                new Resource(
                    null,
                    null,
                    ResourceType.YARD_CRANE,
                    ResourceStatus.AVAILABLE,
                    new ConfigTime(30.0), // 30 minutes config time
                    new OperationalCapacity("40 tons"),
                    "RTG Crane for container stacking in Yard A"
                ),

                // 4. Yard Crane - Under Maintenance
                new Resource(
                    null,
                    null,
                    ResourceType.YARD_CRANE,
                    ResourceStatus.MAINTENANCE,
                    new ConfigTime(30.0),
                    new OperationalCapacity("40 tons"),
                    "RTG Crane under scheduled maintenance - Yard B"
                ),

                // 5. Terminal Truck
                new Resource(
                    null,
                    null,
                    ResourceType.TRUCK,
                    ResourceStatus.AVAILABLE,
                    new ConfigTime(10.0), // 10 minutes config time
                    new OperationalCapacity("25 tons"),
                    "Container carrier truck for terminal operations"
                ),

                // 6. Yard Tractor
                new Resource(
                    null,
                    null,
                    ResourceType.TRACTOR,
                    ResourceStatus.AVAILABLE,
                    new ConfigTime(5.0), // 5 minutes config time
                    new OperationalCapacity("20 tons"),
                    "Terminal tractor for moving containers within the yard"
                )
            };

            context.Set<Resource>().AddRange(resources);
        }

        await context.SaveChangesAsync();

        // Assign Resources to Docks
        // After resources are created, we can assign them to docks
        var docksToUpdate = context.Set<Dock>().ToList();
        var allResources = context.Set<Resource>().ToList();

        if (docksToUpdate.Any() && allResources.Any())
        {
            var northDock = docksToUpdate.FirstOrDefault(d => d.Name.NameString == "North Terminal Dock");
            var southDock = docksToUpdate.FirstOrDefault(d => d.Name.NameString == "South Terminal Dock");
            var eastDock = docksToUpdate.FirstOrDefault(d => d.Name.NameString == "East Container Terminal");

            // Assign STS Cranes to docks
            var stsCrane1 = allResources.FirstOrDefault(r => 
                r.Description?.Contains("North Terminal") == true && r.Type == ResourceType.STS_CRANE);
            var stsCrane2 = allResources.FirstOrDefault(r => 
                r.Description?.Contains("South Terminal") == true && r.Type == ResourceType.STS_CRANE);
            var yardCrane1 = allResources.FirstOrDefault(r => 
                r.Type == ResourceType.YARD_CRANE && r.Status == ResourceStatus.AVAILABLE);

            // North Dock: STS Crane 1 + Yard Crane
            if (northDock != null)
            {
                if (stsCrane1 != null) northDock.AddResource(stsCrane1.Id);
                if (yardCrane1 != null) northDock.AddResource(yardCrane1.Id);
            }

            // South Dock: STS Crane 2
            if (southDock != null && stsCrane2 != null)
            {
                southDock.AddResource(stsCrane2.Id);
            }

            // East Dock: Any available truck
            var truck = allResources.FirstOrDefault(r => r.Type == ResourceType.TRUCK);
            if (eastDock != null && truck != null)
            {
                eastDock.AddResource(truck.Id);
            }
        }

        await context.SaveChangesAsync();

        // Seed Shipping Agent Representatives (3 sample objects)
        // These are needed for Vessel Visit Notifications
        if (!context.Set<Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative>().Any())
        {
            var orgs = context.Set<ShippingAgentOrganization>().ToList();
            
            var orgA = orgs.FirstOrDefault(o => o.Identifier.Identifier == "Org A");
            var orgB = orgs.FirstOrDefault(o => o.Identifier.Identifier == "Org B");
            var orgC = orgs.FirstOrDefault(o => o.Identifier.Identifier == "Org C");

            var representatives = new List<Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative>();

            if (orgA != null)
            {
                representatives.Add(new Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative(
                    new Name("John Doe"),
                    new Email("john.doe@orga.com"),
                    new PhoneNumber("+351912345100"),
                    new CitizenId("SAR100"),
                    orgA.Id
                ));
            }

            if (orgB != null)
            {
                representatives.Add(new Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative(
                    new Name("Jane Smith"),
                    new Email("jane.smith@orgb.com"),
                    new PhoneNumber("+351912345200"),
                    new CitizenId("SAR200"),
                    orgB.Id
                ));
            }

            if (orgC != null)
            {
                representatives.Add(new Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative(
                    new Name("Carlos Mendes"),
                    new Email("carlos.mendes@orgc.com"),
                    new PhoneNumber("+351912345300"),
                    new CitizenId("SAR300"),
                    orgC.Id
                ));
            }

            context.Set<Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative>().AddRange(representatives);
        }

        await context.SaveChangesAsync();

        // Seed Vessel Visit Notifications (8 sample objects with different statuses)
        // This tests all workflows: Admin CRUD, Port Authority approval/rejection, SAR status tracking
        if (!context.Set<VisitNotification>().Any())
        {
            var vessels = context.Set<VesselRecord>().ToList();
            var docks = context.Set<Dock>().ToList();
            var representatives = context.Set<Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative>().ToList();
            var sar1 = representatives.FirstOrDefault();
            
            if (sar1 == null)
            {
                // Cannot seed VisitNotifications without SAR
                return;
            }
            
            var sar1Id = new ShippingAgentRepresentativeID(sar1.Id, sar1.Id);

            var santaMaria = vessels.FirstOrDefault(v => v.VesselName.NameString == "Santa Maria");
            var oceanVoyager = vessels.FirstOrDefault(v => v.VesselName.NameString == "Ocean Voyager");
            var atlanticSpirit = vessels.FirstOrDefault(v => v.VesselName.NameString == "Atlantic Spirit");

            var northDock = docks.FirstOrDefault(d => d.Name.NameString == "North Terminal Dock");
            var southDock = docks.FirstOrDefault(d => d.Name.NameString == "South Terminal Dock");
            var eastDock = docks.FirstOrDefault(d => d.Name.NameString == "East Container Terminal");

            var visitNotifications = new List<VisitNotification>();

            // 1. PENDING - Santa Maria arriving tomorrow (awaiting Port Authority approval)
            if (santaMaria != null)
            {
                var visit1 = new VisitNotification(
                    new CrewInfo("Captain John Smith", 25, new List<string> { "Safety Officer A", "Safety Officer B" }),
                    new ETA(DateTime.UtcNow.AddDays(1).AddHours(8)), // Tomorrow at 8 AM
                    santaMaria.Id,
                    sar1Id,
                    new Volume(450), // 450 containers
                    new ETD(DateTime.UtcNow.AddDays(3).AddHours(18)) // Departure in 3 days at 6 PM
                );
                visitNotifications.Add(visit1);
            }

            // 2. APROVED - Ocean Voyager approved and assigned to North Dock
            if (oceanVoyager != null && northDock != null)
            {
                // Create actual Container entities (8 containers for 800 TEU)
                var containers2 = new List<Domain.Model.Container.Container>();
                var containerIds2 = new List<Domain.Model.Container.ContainerID>();
                var cargoTypes2 = new List<Domain.Model.Container.CargoType>();
                
                for (int i = 0; i < 8; i++)
                {
                    var cargoType = i % 2 == 0 ? Domain.Model.Container.CargoType.GENERAL : Domain.Model.Container.CargoType.REEFER;
                    // ISO format: 3 letters (owner) + 1 letter (category U/J/Z) + 6 digits (serial)
                    // Category: U=freight container, J=detachable equipment, Z=trailer
                    var isoCode = $"MSCU{(123456 + i):D6}"; // MSC + U + 6-digit serial (check digit auto-calculated)
                    var container = new Domain.Model.Container.Container(
                        Domain.Model.Container.ISO.Parse(isoCode),
                        cargoType,
                        new Domain.Model.Container.Location(1, i + 1, 1) // Bay 1, Row i+1, Tier 1
                    );
                    containers2.Add(container);
                    containerIds2.Add(container.Id);
                    cargoTypes2.Add(cargoType);
                }
                
                // Save containers to database
                context.Set<Domain.Model.Container.Container>().AddRange(containers2);
                await context.SaveChangesAsync();
                
                // Create cargo manifest referencing the actual containers
                var manifestEntry2 = new Domain.Model.CargoManifest.ManifestEntry(containerIds2, cargoTypes2);
                var cargoManifest2 = new Domain.Model.CargoManifest.CargoManifest(
                    Domain.Model.CargoManifest.ManifestType.UNLODING,
                    manifestEntry2
                );
                context.Set<Domain.Model.CargoManifest.CargoManifest>().Add(cargoManifest2);
                await context.SaveChangesAsync();
                
                var visit2 = new VisitNotification(
                    new CrewInfo("Captain Maria Santos", 30, new List<string> { "Safety Officer C", "Safety Officer D", "Safety Officer E" }),
                    new ETA(DateTime.UtcNow.AddDays(2).AddHours(14)),
                    oceanVoyager.Id,
                    sar1Id,
                    new Volume(800), // 800 TEU
                    new ETD(DateTime.UtcNow.AddDays(4).AddHours(10)),
                    cargoManifest2.Id
                );

                visit2.Approve(
                    northDock.Id,
                    "PAO-001"
                );

                visitNotifications.Add(visit2);
            }

            // 3. REJECTED - Atlantic Spirit rejected due to insufficient capacity
            if (atlanticSpirit != null)
            {
                var visit3 = new VisitNotification(
                    new CrewInfo("Captain Pedro Costa", 18, new List<string> { "Safety Officer F" }),
                    new ETA(DateTime.UtcNow.AddHours(12)), // Arriving in 12 hours
                    atlanticSpirit.Id,
                    sar1Id,
                    new Volume(200),
                    new ETD(DateTime.UtcNow.AddDays(1).AddHours(6)) // Quick turnaround
                );

                // Reject the visit
                visit3.Reject(
                    new RejectionReason("All docks are at full capacity. Please reschedule for next week."),
                    "PAO-002" // Different officer
                );

                visitNotifications.Add(visit3);
            }

            // 4. PENDING - Another Santa Maria visit (different timing)
            if (santaMaria != null)
            {
                var visit4 = new VisitNotification(
                    new CrewInfo("Captain John Smith", 25, new List<string> { "Safety Officer A", "Safety Officer B" }),
                    new ETA(DateTime.UtcNow.AddDays(5).AddHours(10)),
                    santaMaria.Id,
                    sar1Id,
                    new Volume(520),
                    new ETD(DateTime.UtcNow.AddDays(7).AddHours(15))
                );
                visitNotifications.Add(visit4);
            }

            // 5. APROVED - Ocean Voyager second visit to South Dock
            if (oceanVoyager != null && southDock != null)
            {
                // Create actual Container entities (10 containers for ~950 TEU)
                var containers5 = new List<Domain.Model.Container.Container>();
                var containerIds5 = new List<Domain.Model.Container.ContainerID>();
                var cargoTypes5 = new List<Domain.Model.Container.CargoType>();
                
                for (int i = 0; i < 10; i++)
                {
                    var cargoType = i % 3 == 0 ? Domain.Model.Container.CargoType.HAZMAT : Domain.Model.Container.CargoType.GENERAL;
                    // ISO format: Owner code (MSC) + Category (U=freight) + 6-digit serial
                    // Note: Category 'U' is standard for freight containers regardless of cargo type
                    var isoCode = $"MSCU{(234567 + i):D6}";
                    var container = new Domain.Model.Container.Container(
                        Domain.Model.Container.ISO.Parse(isoCode),
                        cargoType,
                        new Domain.Model.Container.Location(2, i + 1, 1) // Bay 2, Row i+1, Tier 1
                    );
                    containers5.Add(container);
                    containerIds5.Add(container.Id);
                    cargoTypes5.Add(cargoType);
                }
                
                // Save containers to database
                context.Set<Domain.Model.Container.Container>().AddRange(containers5);
                await context.SaveChangesAsync();
                
                // Create cargo manifest
                var manifestEntry5 = new Domain.Model.CargoManifest.ManifestEntry(containerIds5, cargoTypes5);
                var cargoManifest5 = new Domain.Model.CargoManifest.CargoManifest(
                    Domain.Model.CargoManifest.ManifestType.LOADING,
                    manifestEntry5
                );
                context.Set<Domain.Model.CargoManifest.CargoManifest>().Add(cargoManifest5);
                await context.SaveChangesAsync();
                
                var visit5 = new VisitNotification(
                    new CrewInfo("Captain Ana Ferreira", 28, new List<string> { "Safety Officer G", "Safety Officer H" }),
                    new ETA(DateTime.UtcNow.AddDays(10).AddHours(9)),
                    oceanVoyager.Id,
                    sar1Id,
                    new Volume(950),
                    new ETD(DateTime.UtcNow.AddDays(12).AddHours(20)),
                    cargoManifest5.Id
                );

                visit5.Approve(
                    southDock.Id,
                    "PAO-001"
                );

                visitNotifications.Add(visit5);
            }

            // 6. REJECTED - Atlantic Spirit rejected due to weather conditions
            if (atlanticSpirit != null)
            {
                var visit6 = new VisitNotification(
                    new CrewInfo("Captain Carlos Mendes", 20, new List<string> { }),
                    new ETA(DateTime.UtcNow.AddDays(3).AddHours(16)),
                    atlanticSpirit.Id,
                    sar1Id,
                    new Volume(150),
                    new ETD(DateTime.UtcNow.AddDays(4).AddHours(8))
                );

                visit6.Reject(
                    new RejectionReason("Severe weather forecast. Visit postponed for safety reasons."),
                    "PAO-003"
                );

                visitNotifications.Add(visit6);
            }

            // 7. APROVED - Atlantic Spirit finally approved to East Dock
            if (atlanticSpirit != null && eastDock != null)
            {
                // Create actual Container entities (2 containers for ~180 TEU)
                var containers7 = new List<Domain.Model.Container.Container>();
                var containerIds7 = new List<Domain.Model.Container.ContainerID>();
                var cargoTypes7 = new List<Domain.Model.Container.CargoType>();
                
                for (int i = 0; i < 2; i++)
                {
                    var cargoType = Domain.Model.Container.CargoType.REEFER;
                    // ISO format: Owner (MSC) + Category (U=freight) + 6-digit serial
                    // Note: 'U' is the standard category even for reefer containers
                    var isoCode = $"MSCU{(345678 + i):D6}";
                    var container = new Domain.Model.Container.Container(
                        Domain.Model.Container.ISO.Parse(isoCode),
                        cargoType,
                        new Domain.Model.Container.Location(3, i + 1, 1) // Bay 3, Row i+1, Tier 1
                    );
                    containers7.Add(container);
                    containerIds7.Add(container.Id);
                    cargoTypes7.Add(cargoType);
                }
                
                // Save containers to database
                context.Set<Domain.Model.Container.Container>().AddRange(containers7);
                await context.SaveChangesAsync();
                
                // Create cargo manifest
                var manifestEntry7 = new Domain.Model.CargoManifest.ManifestEntry(containerIds7, cargoTypes7);
                var cargoManifest7 = new Domain.Model.CargoManifest.CargoManifest(
                    Domain.Model.CargoManifest.ManifestType.UNLODING,
                    manifestEntry7
                );
                context.Set<Domain.Model.CargoManifest.CargoManifest>().Add(cargoManifest7);
                await context.SaveChangesAsync();
                
                var visit7 = new VisitNotification(
                    new CrewInfo("Captain Luis Silva", 19, new List<string> { "Safety Officer I" }),
                    new ETA(DateTime.UtcNow.AddDays(8).AddHours(11)),
                    atlanticSpirit.Id,
                    sar1Id,
                    new Volume(180),
                    new ETD(DateTime.UtcNow.AddDays(9).AddHours(17)),
                    cargoManifest7.Id
                );

                visit7.Approve(
                    eastDock.Id,
                    "PAO-001"
                );

                visitNotifications.Add(visit7);
            }

            // 8. PENDING - Santa Maria urgent request
            if (santaMaria != null)
            {
                var visit8 = new VisitNotification(
                    new CrewInfo("Captain John Smith", 26, new List<string> { "Safety Officer J", "Safety Officer K" }),
                    new ETA(DateTime.UtcNow.AddDays(15).AddHours(7)),
                    santaMaria.Id,
                    sar1Id,
                    new Volume(600),
                    new ETD(DateTime.UtcNow.AddDays(17).AddHours(19))
                );
                visitNotifications.Add(visit8);
            }

            // 9. SUBMITTED - Pacific Dream submitted and awaiting approval (NEW WORKFLOW)
            if (atlanticSpirit != null)
            {
                var visit9 = new VisitNotification(
                    new CrewInfo("Captain Thomas Anderson", 22, new List<string> { "Safety Officer K", "Safety Officer L" }),
                    new ETA(DateTime.UtcNow.AddDays(6).AddHours(14)),
                    atlanticSpirit.Id,
                    sar1Id,
                    new Volume(380),
                    new ETD(DateTime.UtcNow.AddDays(8).AddHours(11))
                );
                // Submit for approval (changes status from IN_PROGRESS to SUBMITTED)
                visit9.SubmitForApproval();
                visitNotifications.Add(visit9);
            }

            // 10. SUBMITTED - Another vessel awaiting approval
            if (santaMaria != null)
            {
                var visit10 = new VisitNotification(
                    new CrewInfo("Captain Sarah Williams", 26, new List<string> { "Safety Officer M" }),
                    new ETA(DateTime.UtcNow.AddDays(8).AddHours(16)),
                    santaMaria.Id,
                    sar1Id,
                    new Volume(420),
                    new ETD(DateTime.UtcNow.AddDays(10).AddHours(12))
                );
                visit10.SubmitForApproval();
                visitNotifications.Add(visit10);
            }

            // 11. IN_PROGRESS - Vessel notification still being edited by SAR
            if (oceanVoyager != null)
            {
                var visit11 = new VisitNotification(
                    new CrewInfo("Captain Robert Brown", 24, new List<string> { "Safety Officer N" }),
                    new ETA(DateTime.UtcNow.AddDays(12).AddHours(9)),
                    oceanVoyager.Id,
                    sar1Id,
                    new Volume(600),
                    new ETD(DateTime.UtcNow.AddDays(14).AddHours(15))
                );
                // Leave in IN_PROGRESS - not submitted yet
                visitNotifications.Add(visit11);
            }

            context.Set<VisitNotification>().AddRange(visitNotifications);
        }

        await context.SaveChangesAsync();
    }
}