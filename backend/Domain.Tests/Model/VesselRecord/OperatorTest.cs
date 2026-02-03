using Domain.Model.Vessel;
using JetBrains.Annotations;

namespace Domain.Tests.Model.VesselRecord;

[TestSubject(typeof(Operator))]
public class OperatorTest
{
    [Fact]
    public void Constructor_WithValidValue_ShouldCreateInstance()
    {
        // Arrange & Act
        var @operator = new Operator("Maersk Line");

        // Assert
        Assert.Equal("Maersk Line", @operator.Value);
    }
    
    [Fact]
    public void Constructor_WithNullValue_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        Assert.Throws<ArgumentException>(() => 
            new Operator(null)
        );
    }

    [Fact]
    public void Constructor_WithEmptyString_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        Assert.Throws<ArgumentException>(() => 
            new Operator("")
        );
    }

    [Fact]
    public void Constructor_WithWhitespace_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        Assert.Throws<ArgumentException>(() => 
            new Operator("   ")
        );
    }
    
    [Fact]
    public void Equals_WithSameValue_ShouldReturnTrue()
    {
        // Arrange
        var operator1 = new Operator("Maersk Line");
        var operator2 = new Operator("Maersk Line");

        // Act & Assert
        Assert.True(operator1.Equals(operator2));
    }

    [Fact]
    public void Equals_WithDifferentValue_ShouldReturnFalse()
    {
        // Arrange
        var operator1 = new Operator("Maersk Line");
        var operator2 = new Operator("MSC");

        // Act & Assert
        Assert.False(operator1.Equals(operator2));
    }
    
    [Fact]
    public void GetHashCode_WithSameValue_ShouldReturnSameHashCode()
    {
        // Arrange
        var operator1 = new Operator("Maersk Line");
        var operator2 = new Operator("Maersk Line");

        // Act & Assert
        Assert.Equal(operator1.GetHashCode(), operator2.GetHashCode());
    }

    [Fact]
    public void ImplicitOperator_ShouldConvertToString()
    {
        // Arrange
        var @operator = new Operator("Maersk Line");

        // Act
        string result = @operator;

        // Assert
        Assert.Equal("Maersk Line", result);
    }
    
}