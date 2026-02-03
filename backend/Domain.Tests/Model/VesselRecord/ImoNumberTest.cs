using Domain.Model.Vessel;
using JetBrains.Annotations;

namespace Domain.Tests.Model.VesselRecord;

[TestSubject(typeof(ImoNumber))]
public class ImoNumberTest
{
    [Fact]
    public void Constructor_WithValidImoNumber_ShouldCreateInstance()
    {
        // Arrange & Act
        var imoNumber = new ImoNumber("9074729");

        // Assert
        Assert.Equal("IMO9074729", imoNumber.Value);
    }

    [Fact]
    public void Constructor_WithImoPrefix_ShouldCreateInstance()
    {
        // Arrange & Act
        var imoNumber = new ImoNumber("IMO9074729");

        // Assert
        Assert.Equal("IMO9074729", imoNumber.Value);
    }

    [Fact]
    public void Constructor_WithSpaces_ShouldRemoveSpaces()
    {
        // Arrange & Act
        var imoNumber = new ImoNumber("907 4729");

        // Assert
        Assert.Equal("IMO9074729", imoNumber.Value);
    }

    [Fact]
    public void Constructor_WithNullValue_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => new ImoNumber(null));
        Assert.Equal("input", exception.ParamName);
        Assert.Contains("IMO number cannot be null or empty", exception.Message);
    }

    [Fact]
    public void Constructor_WithEmptyString_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => new ImoNumber(""));
        Assert.Equal("input", exception.ParamName);
        Assert.Contains("IMO number cannot be null or empty", exception.Message);
    }

    [Fact]
    public void Constructor_WithWhitespace_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => new ImoNumber("   "));
        Assert.Equal("input", exception.ParamName);
        Assert.Contains("IMO number cannot be null or empty", exception.Message);
    }

    [Fact]
    public void Constructor_WithLessThan7Digits_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => new ImoNumber("123456"));
        Assert.Equal("input", exception.ParamName);
        Assert.Contains("IMO number must be exactly 7 digits", exception.Message);
    }

    [Fact]
    public void Constructor_WithMoreThan7Digits_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => new ImoNumber("12345678"));
        Assert.Equal("input", exception.ParamName);
        Assert.Contains("IMO number must be exactly 7 digits", exception.Message);
    }

    [Fact]
    public void Constructor_WithNonDigits_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => new ImoNumber("907472A"));
        Assert.Equal("input", exception.ParamName);
        Assert.Contains("IMO number must be exactly 7 digits", exception.Message);
    }

    [Fact]
    public void Constructor_WithInvalidCheckDigit_ShouldThrowArgumentException()
    {
        // Arrange, Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => new ImoNumber("9074728"));
        Assert.Equal("input", exception.ParamName);
        Assert.Contains("Invalid check digit", exception.Message);
    }

    [Fact]
    public void ToString_ShouldReturnValue()
    {
        // Arrange
        var imoNumber = new ImoNumber("9074729");

        // Act
        var result = imoNumber.ToString();

        // Assert
        Assert.Equal("IMO9074729", result);
    }

    [Fact]
    public void Equals_WithSameValue_ShouldReturnTrue()
    {
        // Arrange
        var imoNumber1 = new ImoNumber("9074729");
        var imoNumber2 = new ImoNumber("9074729");

        // Act & Assert
        Assert.True(imoNumber1.Equals(imoNumber2));
    }

    [Fact]
    public void Equals_WithDifferentValue_ShouldReturnFalse()
    {
        // Arrange
        var imoNumber1 = new ImoNumber("9074729");
        var imoNumber2 = new ImoNumber("9319466");

        // Act & Assert
        Assert.False(imoNumber1.Equals(imoNumber2));
    }

    [Fact]
    public void Equals_WithNull_ShouldReturnFalse()
    {
        // Arrange
        var imoNumber = new ImoNumber("9074729");

        // Act & Assert
        Assert.False(imoNumber.Equals(null));
    }

    [Fact]
    public void GetHashCode_WithSameValue_ShouldReturnSameHashCode()
    {
        // Arrange
        var imoNumber1 = new ImoNumber("9074729");
        var imoNumber2 = new ImoNumber("9074729");

        // Act & Assert
        Assert.Equal(imoNumber1.GetHashCode(), imoNumber2.GetHashCode());
    }

    [Fact]
    public void ImplicitOperator_ShouldConvertToString()
    {
        // Arrange
        var imoNumber = new ImoNumber("9074729");

        // Act
        string result = imoNumber;

        // Assert
        Assert.Equal("IMO9074729", result);
    }
}