using Domain.Model.Shared;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Shared;

[TestSubject(typeof(Nationality))]
public class NationalityTest
{
    [Fact]
    public void Constructor_SetsValue_WhenNationalityIsValid()
    {
        var value = "Portuguese";
        var nationality = new Nationality(value);

        Assert.Equal(value, nationality._nationality);
    }

    [Fact]
    public void Constructor_ThrowsArgumentException_WhenNationalityIsNullOrWhitespace()
    {
        Assert.Throws<ArgumentException>(() => new Nationality(null!));
        Assert.Throws<ArgumentException>(() => new Nationality(string.Empty));
        Assert.Throws<ArgumentException>(() => new Nationality("   "));
    }

    [Fact]
    public void Constructor_ThrowsWithExpectedMessage_ForEmptyNationality()
    {
        var ex = Assert.Throws<ArgumentException>(() => new Nationality(string.Empty));
        Assert.Equal("Street cannot be empty.", ex.Message);
    }
}