using Domain.Model.Shared;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Shared;

[TestSubject(typeof(Email))]
public class EmailTest
{
    [Fact]
    public void Constructor_SetsValue_WhenEmailIsValid()
    {
        var value = "test.user@example.com";
        var email = new Email(value);

        Assert.Equal(value, email.GetEmail());
    }

    [Fact]
    public void Constructor_ThrowsArgumentNullException_WhenEmailIsNullOrEmpty()
    {
        Assert.Throws<ArgumentNullException>(() => new Email(null!));
        Assert.Throws<ArgumentNullException>(() => new Email(string.Empty));
    }

    [Fact]
    public void Constructor_ThrowsArgumentException_WhenEmailFormatInvalid()
    {
        Assert.Throws<ArgumentException>(() => new Email("invalid-email"));
        Assert.Throws<ArgumentException>(() => new Email("user@domain.c"));
    }

    [Fact]
    public void ChangeEmail_UpdatesValueAndReturnsNewValue_WhenNewEmailIsValid()
    {
        var email = new Email("old@example.com");
        var newValue = "new.user@example.org";

        var returned = email.ChangeEmail(newValue);

        Assert.Equal(newValue, returned);
        Assert.Equal(newValue, email.GetEmail());
    }

    [Fact]
    public void ChangeEmail_Throws_WhenNewEmailIsNullEmptyOrInvalid()
    {
        var email = new Email("old@example.com");

        Assert.Throws<ArgumentNullException>(() => email.ChangeEmail(null!));
        Assert.Throws<ArgumentNullException>(() => email.ChangeEmail(string.Empty));
        Assert.Throws<ArgumentException>(() => email.ChangeEmail("bad-email"));
    }
}