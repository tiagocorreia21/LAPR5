using Domain.Model.Dock;
using Domain.Model.Shared;
using Domain.Model.Storage;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Storage;

[TestSubject(typeof(Yard))]
public class YardTest
{
    private Name CreateTestName() => new Name("Yard A");
    private Location CreateTestLocation() => new Location("Yard Section A1");
    private MaxCapacity CreateTestMaxCapacity() => new MaxCapacity(100);
    private CurrentOccupancy CreateTestOccupancy() => new CurrentOccupancy(50);
    private DockID CreateTestDockId() => new DockID(Guid.NewGuid().ToString());

    [Fact]
    public void Constructor_WithId_CreatesYardWithAllProperties()
    {
        // Arrange
        var id = new StorageAreaID(Guid.NewGuid());
        var name = CreateTestName();
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();
        var assignedDocks = new List<DockID> { CreateTestDockId() };

        // Act
        var yard = new Yard(id, name, location, maxCapacity, occupancy, assignedDocks);

        // Assert
        Assert.Equal(id, yard.Id);
        Assert.Equal(StorageType.YARD, yard.Type);
        Assert.Equal(name, yard.Name);
        Assert.Equal(location, yard.Location);
        Assert.Equal(maxCapacity, yard.MaxCapacity);
        Assert.Equal(occupancy, yard.CurrentOccupancy);
        Assert.Single(yard.AssignedDocks);
    }

    [Fact]
    public void Constructor_WithoutId_GeneratesNewIdAndCreatesYard()
    {
        // Arrange
        var name = CreateTestName();
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();

        // Act
        var yard = new Yard(name, location, maxCapacity, occupancy);

        // Assert
        Assert.NotNull(yard.Id);
        Assert.Equal(StorageType.YARD, yard.Type);
        Assert.Equal(name, yard.Name);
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
            new Yard(null!, location, maxCapacity, occupancy));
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
            new Yard(id, null!, location, maxCapacity, occupancy, assignedDocks));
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
        var yard = new Yard(name, location, maxCapacity, occupancy);

        // Assert
        Assert.Empty(yard.AssignedDocks);
        Assert.True(yard.ServesAllDocks);
    }

    [Fact]
    public void UpdateName_UpdatesNameSuccessfully()
    {
        // Arrange
        var yard = new Yard(
            CreateTestName(),
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var newName = new Name("Yard B");

        // Act
        yard.UpdateName(newName);

        // Assert
        Assert.Equal(newName, yard.Name);
    }

    [Fact]
    public void UpdateName_ThrowsArgumentNullException_WhenNameIsNull()
    {
        // Arrange
        var yard = new Yard(
            CreateTestName(),
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => yard.UpdateName(null!));
    }

    [Fact]
    public void Yard_InheritsStorageAreaFunctionality()
    {
        // Arrange
        var yard = new Yard(
            CreateTestName(),
            CreateTestLocation(),
            new MaxCapacity(100),
            new CurrentOccupancy(30));

        // Act & Assert
        Assert.True(yard.HasAvailableSpace());
        Assert.Equal(70, yard.GetAvailableSpace());
    }

    [Fact]
    public void Yard_CanManageAssignedDocks()
    {
        // Arrange
        var yard = new Yard(
            CreateTestName(),
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();

        // Act
        yard.AddAssignedDock(dockId);

        // Assert
        Assert.Contains(dockId, yard.AssignedDocks);
        Assert.False(yard.ServesAllDocks);
    }

    [Fact]
    public void Yard_CanManageDockDistances()
    {
        // Arrange
        var yard = new Yard(
            CreateTestName(),
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 80.5m);

        // Act
        yard.AddDockDistance(dockDistance);

        // Assert
        Assert.Contains(dockDistance, yard.DockDistances);
        Assert.Equal(80.5m, yard.GetDistanceToDock(dockId));
    }
}

