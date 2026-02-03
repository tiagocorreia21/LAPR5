using Domain.Model.Dock;
using Domain.Model.Shared;
using Domain.Model.Storage;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Storage;

[TestSubject(typeof(Warehouse))]
public class WarehouseTest
{
    private Name CreateTestName() => new Name("Warehouse A");
    private Location CreateTestLocation() => new Location("Warehouse Section A1");
    private MaxCapacity CreateTestMaxCapacity() => new MaxCapacity(100);
    private CurrentOccupancy CreateTestOccupancy() => new CurrentOccupancy(50);
    private DockID CreateTestDockId() => new DockID(Guid.NewGuid().ToString());

    [Fact]
    public void Constructor_WithId_CreatesWarehouseWithAllProperties()
    {
        // Arrange
        var id = new StorageAreaID(Guid.NewGuid());
        var name = CreateTestName();
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();
        var assignedDocks = new List<DockID> { CreateTestDockId() };

        // Act
        var warehouse = new Warehouse(id, name, location, maxCapacity, occupancy, assignedDocks);

        // Assert
        Assert.Equal(id, warehouse.Id);
        Assert.Equal(StorageType.WAREHOUSE, warehouse.Type);
        Assert.Equal(name, warehouse.Name);
        Assert.Equal(location, warehouse.Location);
        Assert.Equal(maxCapacity, warehouse.MaxCapacity);
        Assert.Equal(occupancy, warehouse.CurrentOccupancy);
        Assert.Single(warehouse.AssignedDocks);
    }

    [Fact]
    public void Constructor_WithoutId_GeneratesNewIdAndCreatesWarehouse()
    {
        // Arrange
        var name = CreateTestName();
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();

        // Act
        var warehouse = new Warehouse(name, location, maxCapacity, occupancy);

        // Assert
        Assert.NotNull(warehouse.Id);
        Assert.Equal(StorageType.WAREHOUSE, warehouse.Type);
        Assert.Equal(name, warehouse.Name);
    }

    [Fact]
    public void Constructor_ThrowsArgumentNullException_WhenNameIsNull()
    {
        // Arrange
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() =>
            new Warehouse(null!, location, maxCapacity, occupancy));
    }

    [Fact]
    public void Constructor_WithId_ThrowsArgumentNullException_WhenNameIsNull()
    {
        // Arrange
        var id = new StorageAreaID(Guid.NewGuid());
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();
        var assignedDocks = new List<DockID>();

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() =>
            new Warehouse(id, null!, location, maxCapacity, occupancy, assignedDocks));
    }

    [Fact]
    public void Constructor_WithNullAssignedDocks_CreatesEmptyList()
    {
        // Arrange
        var name = CreateTestName();
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();

        // Act
        var warehouse = new Warehouse(name, location, maxCapacity, occupancy);

        // Assert
        Assert.Empty(warehouse.AssignedDocks);
        Assert.True(warehouse.ServesAllDocks);
    }

    [Fact]
    public void UpdateName_UpdatesNameSuccessfully()
    {
        // Arrange
        var warehouse = new Warehouse(
            CreateTestName(),
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var newName = new Name("Warehouse B");

        // Act
        warehouse.UpdateName(newName);

        // Assert
        Assert.Equal(newName, warehouse.Name);
    }

    [Fact]
    public void UpdateName_ThrowsArgumentNullException_WhenNameIsNull()
    {
        // Arrange
        var warehouse = new Warehouse(
            CreateTestName(),
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => warehouse.UpdateName(null!));
    }

    [Fact]
    public void Warehouse_InheritsStorageAreaFunctionality()
    {
        // Arrange
        var warehouse = new Warehouse(
            CreateTestName(),
            CreateTestLocation(),
            new MaxCapacity(100),
            new CurrentOccupancy(30));

        // Act & Assert
        Assert.True(warehouse.HasAvailableSpace());
        Assert.Equal(70, warehouse.GetAvailableSpace());
    }

    [Fact]
    public void Warehouse_CanManageAssignedDocks()
    {
        // Arrange
        var warehouse = new Warehouse(
            CreateTestName(),
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();

        // Act
        warehouse.AddAssignedDock(dockId);

        // Assert
        Assert.Contains(dockId, warehouse.AssignedDocks);
        Assert.False(warehouse.ServesAllDocks);
    }

    [Fact]
    public void Warehouse_CanManageDockDistances()
    {
        // Arrange
        var warehouse = new Warehouse(
            CreateTestName(),
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 120.5m);

        // Act
        warehouse.AddDockDistance(dockDistance);

        // Assert
        Assert.Contains(dockDistance, warehouse.DockDistances);
        Assert.Equal(120.5m, warehouse.GetDistanceToDock(dockId));
    }
}

