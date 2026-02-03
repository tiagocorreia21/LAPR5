using Domain.Model.Dock;
using Domain.Model.Storage;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Storage;

[TestSubject(typeof(DockDistance))]
public class DockDistanceTest
{
    private DockID CreateTestDockId() => new DockID(Guid.NewGuid().ToString());

    [Fact]
    public void Constructor_CreatesDistanceWithValidValues()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var distance = 150.5m;

        // Act
        var dockDistance = new DockDistance(dockId, distance);

        // Assert
        Assert.Equal(dockId, dockDistance.DockId);
        Assert.Equal(distance, dockDistance.DistanceInMeters);
    }

    [Fact]
    public void Constructor_ThrowsArgumentNullException_WhenDockIdIsNull()
    {
        // Act & Assert
        Assert.Throws<ArgumentNullException>(() => new DockDistance(null!, 150.5m));
    }

    [Fact]
    public void Constructor_ThrowsArgumentException_WhenDistanceIsNegative()
    {
        // Arrange
        var dockId = CreateTestDockId();

        // Act & Assert
        Assert.Throws<ArgumentException>(() => new DockDistance(dockId, -10m));
    }

    [Fact]
    public void Constructor_AllowsZeroDistance()
    {
        // Arrange
        var dockId = CreateTestDockId();

        // Act
        var dockDistance = new DockDistance(dockId, 0m);

        // Assert
        Assert.Equal(0m, dockDistance.DistanceInMeters);
    }

    [Fact]
    public void UpdateDistance_UpdatesDistanceSuccessfully()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 150.5m);

        // Act
        dockDistance.UpdateDistance(200.0m);

        // Assert
        Assert.Equal(200.0m, dockDistance.DistanceInMeters);
    }

    [Fact]
    public void UpdateDistance_ThrowsArgumentException_WhenNewDistanceIsNegative()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 150.5m);

        // Act & Assert
        Assert.Throws<ArgumentException>(() => dockDistance.UpdateDistance(-50m));
    }

    [Fact]
    public void UpdateDistance_AllowsUpdatingToZero()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 150.5m);

        // Act
        dockDistance.UpdateDistance(0m);

        // Assert
        Assert.Equal(0m, dockDistance.DistanceInMeters);
    }

    [Fact]
    public void Equals_ReturnsTrue_WhenDockIdAndDistanceAreEqual()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var dockDistance1 = new DockDistance(dockId, 150.5m);
        var dockDistance2 = new DockDistance(dockId, 150.5m);

        // Act & Assert
        Assert.True(dockDistance1.Equals(dockDistance2));
    }

    [Fact]
    public void Equals_ReturnsFalse_WhenDistancesDifferent()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var dockDistance1 = new DockDistance(dockId, 150.5m);
        var dockDistance2 = new DockDistance(dockId, 200.0m);

        // Act & Assert
        Assert.False(dockDistance1.Equals(dockDistance2));
    }

    [Fact]
    public void Equals_ReturnsFalse_WhenDockIdsDifferent()
    {
        // Arrange
        var dockId1 = CreateTestDockId();
        var dockId2 = CreateTestDockId();
        var dockDistance1 = new DockDistance(dockId1, 150.5m);
        var dockDistance2 = new DockDistance(dockId2, 150.5m);

        // Act & Assert
        Assert.False(dockDistance1.Equals(dockDistance2));
    }

    [Fact]
    public void Equals_ReturnsFalse_WhenComparingWithNull()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var dockDistance = new DockDistance(dockId, 150.5m);

        // Act & Assert
        Assert.False(dockDistance.Equals(null));
    }

    [Fact]
    public void GetHashCode_ReturnsSameValue_ForEqualObjects()
    {
        // Arrange
        var dockId = CreateTestDockId();
        var dockDistance1 = new DockDistance(dockId, 150.5m);
        var dockDistance2 = new DockDistance(dockId, 150.5m);

        // Act & Assert
        Assert.Equal(dockDistance1.GetHashCode(), dockDistance2.GetHashCode());
    }
}

