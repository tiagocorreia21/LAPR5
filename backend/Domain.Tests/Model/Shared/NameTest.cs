using Domain.Model.Shared;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Shared;

[TestSubject(typeof(Name))]
public class NameTest
{
    [Fact]
    public void Constructor_SetsNameString_WhenValid()
    {
        var value = "John Doe";
        var name = new Name(value);

        Assert.Equal(value, name.NameString);
    }

    [Fact]
    public void Constructor_ThrowsArgumentException_WhenNullOrWhitespace()
    {
        Assert.Throws<ArgumentException>(() => new Name(null!));
        Assert.Throws<ArgumentException>(() => new Name(string.Empty));
        Assert.Throws<ArgumentException>(() => new Name("   "));
    }

    [Fact]
    public void ChangeName_UpdatesAndReturnsNewValue_WhenValid()
    {
        var name = new Name("Old Name");
        var newValue = "New Name";

        var returned = name.ChangeName(newValue);

        Assert.Equal(newValue, returned);
        Assert.Equal(newValue, name.NameString);
    }

    [Fact]
    public void ChangeName_ThrowsArgumentException_WhenNullOrWhitespace()
    {
        var name = new Name("Initial");

        Assert.Throws<ArgumentException>(() => name.ChangeName(null!));
        Assert.Throws<ArgumentException>(() => name.ChangeName(string.Empty));
        Assert.Throws<ArgumentException>(() => name.ChangeName("   "));
    }
}
