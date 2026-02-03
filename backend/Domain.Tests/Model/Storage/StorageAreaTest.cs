using Domain.Model.Dock;
using Domain.Model.Shared;
using Domain.Model.Storage;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Storage;

[TestSubject(typeof(StorageArea))]
public class StorageAreaTest
{
    private Location CreateTestLocation() => new Location("Warehouse Section A1");
    private MaxCapacity CreateTestMaxCapacity() => new MaxCapacity(100);
    private CurrentOccupancy CreateTestOccupancy() => new CurrentOccupancy(50);
    private DockID CreateTestDockId() => new DockID(Guid.NewGuid().ToString());

    [Fact]
    public void Constructor_WithId_CreatesStorageAreaWithAllProperties()
    {
        // Arrange
        var id = new StorageAreaID(Guid.NewGuid());
        var type = StorageType.WAREHOUSE;
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();
        var assignedDocks = new List<DockID> { CreateTestDockId() };

        // Act
        var storageArea = new StorageArea(id, type, location, maxCapacity, occupancy, assignedDocks);

        // Assert
        Assert.Equal(id, storageArea.Id);
        Assert.Equal(type, storageArea.Type);
        Assert.Equal(location, storageArea.Location);
        Assert.Equal(maxCapacity, storageArea.MaxCapacity);
        Assert.Equal(occupancy, storageArea.CurrentOccupancy);
        Assert.Single(storageArea.AssignedDocks);
        Assert.False(storageArea.ServesAllDocks);
    }

    [Fact]
    public void Constructor_WithoutId_GeneratesNewId()
    {
        // Arrange
        var type = StorageType.YARD;
        var location = CreateTestLocation();
        var maxCapacity = CreateTestMaxCapacity();
        var occupancy = CreateTestOccupancy();

        // Act
        var storageArea = new StorageArea(type, location, maxCapacity, occupancy);

        // Assert
        Assert.NotNull(storageArea.Id);
        Assert.Equal(type, storageArea.Type);
    }

    [Fact]
    public void Constructor_WithNullAssignedDocks_CreatesEmptyList()
    {
        // Arrange & Act
        var storageArea = new StorageArea(
            StorageType.YARD,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Assert
        Assert.Empty(storageArea.AssignedDocks);
        Assert.True(storageArea.ServesAllDocks);
    }

    [Fact]
    public void ServesAllDocks_ReturnsTrueWhenAssignedDocksIsEmpty()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.YARD,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy(),
            new List<DockID>());

        // Assert
        Assert.True(storageArea.ServesAllDocks);
    }

    [Fact]
    public void ServesAllDocks_ReturnsFalseWhenAssignedDocksHasItems()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.YARD,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy(),
            new List<DockID> { CreateTestDockId() });

        // Assert
        Assert.False(storageArea.ServesAllDocks);
    }

    [Fact]
    public void AddAssignedDock_AddsDockToList()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();

        // Act
        storageArea.AddAssignedDock(dockId);

        // Assert
        Assert.Contains(dockId, storageArea.AssignedDocks);
        Assert.False(storageArea.ServesAllDocks);
    }

    [Fact]
    public void AddAssignedDock_DoesNotAddDuplicateDock()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();

        // Act
        storageArea.AddAssignedDock(dockId);
        storageArea.AddAssignedDock(dockId);

        // Assert
        Assert.Single(storageArea.AssignedDocks);
    }

    [Fact]
    public void RemoveAssignedDock_RemovesDockFromList()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy(),
            new List<DockID> { dockId });

        // Act
        storageArea.RemoveAssignedDock(dockId);

        // Assert
        Assert.DoesNotContain(dockId, storageArea.AssignedDocks);
    }

    [Fact]
    public void SetAssignedDocks_ReplacesExistingList()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy(),
            new List<DockID> { CreateTestDockId() });
        var newDocks = new List<DockID> { CreateTestDockId(), CreateTestDockId() };

        // Act
        storageArea.SetAssignedDocks(newDocks);

        // Assert
        Assert.Equal(2, storageArea.AssignedDocks.Count);
    }

    [Fact]
    public void UpdateLocation_UpdatesLocationSuccessfully()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.YARD,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var newLocation = new Location("Warehouse Section B2");

        // Act
        storageArea.UpdateLocation(newLocation);

        // Assert
        Assert.Equal(newLocation, storageArea.Location);
    }

    [Fact]
    public void UpdateLocation_ThrowsArgumentNullException_WhenLocationIsNull()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.YARD,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => storageArea.UpdateLocation(null!));
    }

    [Fact]
    public void UpdateMaxCapacity_UpdatesCapacitySuccessfully()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var newCapacity = new MaxCapacity(200);

        // Act
        storageArea.UpdateMaxCapacity(newCapacity);

        // Assert
        Assert.Equal(newCapacity, storageArea.MaxCapacity);
    }

    [Fact]
    public void UpdateMaxCapacity_ThrowsArgumentNullException_WhenCapacityIsNull()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => storageArea.UpdateMaxCapacity(null!));
    }

    [Fact]
    public void UpdateOccupancy_UpdatesOccupancySuccessfully()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.YARD,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var newOccupancy = new CurrentOccupancy(75);

        // Act
        storageArea.UpdateOccupancy(newOccupancy);

        // Assert
        Assert.Equal(newOccupancy, storageArea.CurrentOccupancy);
    }

    [Fact]
    public void UpdateOccupancy_ThrowsInvalidOperationException_WhenOccupancyExceedsCapacity()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.YARD,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var invalidOccupancy = new CurrentOccupancy(150);

        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => storageArea.UpdateOccupancy(invalidOccupancy));
    }

    [Fact]
    public void HasAvailableSpace_ReturnsTrue_WhenSpaceIsAvailable()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            new MaxCapacity(100),
            new CurrentOccupancy(50));

        // Act & Assert
        Assert.True(storageArea.HasAvailableSpace());
    }

    [Fact]
    public void HasAvailableSpace_ReturnsFalse_WhenFull()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            new MaxCapacity(100),
            new CurrentOccupancy(100));

        // Act & Assert
        Assert.False(storageArea.HasAvailableSpace());
    }

    [Fact]
    public void GetAvailableSpace_ReturnsCorrectValue()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.YARD,
            CreateTestLocation(),
            new MaxCapacity(100),
            new CurrentOccupancy(30));

        // Act
        var availableSpace = storageArea.GetAvailableSpace();

        // Assert
        Assert.Equal(70, availableSpace);
    }

    [Fact]
    public void AddDockDistance_AddsDistanceSuccessfully()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 150.5m);

        // Act
        storageArea.AddDockDistance(dockDistance);

        // Assert
        Assert.Contains(dockDistance, storageArea.DockDistances);
    }

    [Fact]
    public void AddDockDistance_ThrowsArgumentNullException_WhenDistanceIsNull()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => storageArea.AddDockDistance(null!));
    }

    [Fact]
    public void AddDockDistance_ThrowsInvalidOperationException_WhenDistanceAlreadyExists()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();
        var dockDistance1 = new DockDistance(dockId, 150.5m);
        var dockDistance2 = new DockDistance(dockId, 200.0m);
        storageArea.AddDockDistance(dockDistance1);

        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => storageArea.AddDockDistance(dockDistance2));
    }

    [Fact]
    public void UpdateDockDistance_UpdatesDistanceSuccessfully()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 150.5m);
        storageArea.AddDockDistance(dockDistance);

        // Act
        storageArea.UpdateDockDistance(dockId, 200.0m);

        // Assert
        var updatedDistance = storageArea.GetDistanceToDock(dockId);
        Assert.Equal(200.0m, updatedDistance);
    }

    [Fact]
    public void UpdateDockDistance_ThrowsArgumentNullException_WhenDockIdIsNull()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => storageArea.UpdateDockDistance(null!, 200.0m));
    }

    [Fact]
    public void UpdateDockDistance_ThrowsInvalidOperationException_WhenDistanceDoesNotExist()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();

        // Act & Assert
        Assert.Throws<InvalidOperationException>(() => storageArea.UpdateDockDistance(dockId, 200.0m));
    }

    [Fact]
    public void RemoveDockDistance_RemovesDistanceSuccessfully()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 150.5m);
        storageArea.AddDockDistance(dockDistance);

        // Act
        storageArea.RemoveDockDistance(dockId);

        // Assert
        Assert.DoesNotContain(dockDistance, storageArea.DockDistances);
    }

    [Fact]
    public void RemoveDockDistance_ThrowsArgumentNullException_WhenDockIdIsNull()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => storageArea.RemoveDockDistance(null!));
    }

    [Fact]
    public void SetDockDistances_ReplacesExistingDistances()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var newDistances = new List<DockDistance>
        {
            new DockDistance(CreateTestDockId(), 100.0m),
            new DockDistance(CreateTestDockId(), 200.0m)
        };

        // Act
        storageArea.SetDockDistances(newDistances);

        // Assert
        Assert.Equal(2, storageArea.DockDistances.Count);
    }

    [Fact]
    public void GetDistanceToDock_ReturnsCorrectDistance()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 150.5m);
        storageArea.AddDockDistance(dockDistance);

        // Act
        var distance = storageArea.GetDistanceToDock(dockId);

        // Assert
        Assert.Equal(150.5m, distance);
    }

    [Fact]
    public void GetDistanceToDock_ReturnsNull_WhenDockNotFound()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());
        var dockId = CreateTestDockId();

        // Act
        var distance = storageArea.GetDistanceToDock(dockId);

        // Assert
        Assert.Null(distance);
    }

    [Fact]
    public void GetDistanceToDock_ReturnsNull_WhenDockIdIsNull()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act
        var distance = storageArea.GetDistanceToDock(null!);

        // Assert
        Assert.Null(distance);
    }

    [Fact]
    public void ServesDock_ReturnsTrue_WhenServesAllDocks()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy(),
            new List<DockID>());
        var dockId = CreateTestDockId();

        // Act & Assert
        Assert.True(storageArea.ServesDock(dockId));
    }

    [Fact]
    public void ServesDock_ReturnsTrue_WhenDockIsInAssignedList()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy(),
            new List<DockID> { dockId });

        // Act & Assert
        Assert.True(storageArea.ServesDock(dockId));
    }

    [Fact]
    public void ServesDock_ReturnsFalse_WhenDockIsNotInAssignedList()
    {
        // Arrange
        var assignedDockId = CreateTestDockId();
        var otherDockId = CreateTestDockId();
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy(),
            new List<DockID> { assignedDockId });

        // Act & Assert
        Assert.False(storageArea.ServesDock(otherDockId));
    }

    [Fact]
    public void ServesDock_ThrowsArgumentNullException_WhenDockIdIsNull()
    {
        // Arrange
        var storageArea = new StorageArea(
            StorageType.WAREHOUSE,
            CreateTestLocation(),
            CreateTestMaxCapacity(),
            CreateTestOccupancy());

        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => storageArea.ServesDock(null!));
    }
}

