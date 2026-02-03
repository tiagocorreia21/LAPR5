using Domain.Model.Storage;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Storage;

[TestSubject(typeof(MaxCapacity))]
public class MaxCapacityTest
{
    [Fact]
    public void Constructor_CreatesCapacityWithValidValue()
    {
        // Arrange & Act
        var capacity = new MaxCapacity(100);

        // Assert
        Assert.Equal(100, capacity.Capacity);
    }

    [Fact]
    public void Constructor_ThrowsArgumentException_WhenCapacityIsZero()
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => new MaxCapacity(0));
    }

    [Fact]
    public void Constructor_ThrowsArgumentException_WhenCapacityIsNegative()
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => new MaxCapacity(-1));
    }

    [Fact]
    public void Constructor_AllowsCapacityOfOne()
    {
        // Arrange & Act
        var capacity = new MaxCapacity(1);

        // Assert
        Assert.Equal(1, capacity.Capacity);
    }

    [Fact]
    public void ChangeCapacity_UpdatesCapacitySuccessfully()
    {
        // Arrange
        var capacity = new MaxCapacity(100);

        // Act
        capacity.ChangeCapacity(200);

        // Assert
        Assert.Equal(200, capacity.Capacity);
    }

    [Fact]
    public void ChangeCapacity_ThrowsArgumentException_WhenNewCapacityIsZero()
    {
        // Arrange
        var capacity = new MaxCapacity(100);

        // Act & Assert
        Assert.Throws<ArgumentException>(() => capacity.ChangeCapacity(0));
    }

    [Fact]
    public void ChangeCapacity_ThrowsArgumentException_WhenNewCapacityIsNegative()
    {
        // Arrange
        var capacity = new MaxCapacity(100);

        // Act & Assert
        Assert.Throws<ArgumentException>(() => capacity.ChangeCapacity(-50));
    }

    [Fact]
    public void ChangeCapacity_AllowsChangingToOne()
    {
        // Arrange
        var capacity = new MaxCapacity(100);

        // Act
        capacity.ChangeCapacity(1);

        // Assert
        Assert.Equal(1, capacity.Capacity);
    }
}

