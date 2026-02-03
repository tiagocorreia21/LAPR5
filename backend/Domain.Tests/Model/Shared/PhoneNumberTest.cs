using Domain.Model.Shared;
using JetBrains.Annotations;

namespace Domain.Tests.Model.Shared;

[TestSubject(typeof(PhoneNumber))]
public class PhoneNumberTest
{
    [Fact]
    public void Constructor_SetsValue_WhenPhoneNumberProvided()
    {
        var value = "912123456"; // matches one allowed format (starts with 9 + allowed digit + 7 digits)
        var phone = new PhoneNumber(value);

        Assert.Equal(value, phone.GetPhoneNumber());
    }

    [Fact]
    public void Constructor_ThrowsArgumentNullException_WhenPhoneNumberIsNullOrEmpty()
    {
        Assert.Throws<ArgumentNullException>(() => new PhoneNumber(null!));
        Assert.Throws<ArgumentNullException>(() => new PhoneNumber(string.Empty));
    }

    [Fact]
    public void GetPhoneNumber_ReturnsAssignedValue()
    {
        var value = "351912123456"; // alternative allowed format (starts with 3519...)
        var phone = new PhoneNumber(value);

        var returned = phone.GetPhoneNumber();

        Assert.Equal(value, returned);
    }

    [Fact]
    public void Constructor_AllowsInvalidFormat_WhenFormatValidationNotEnforced()
    {
        var invalid = "invalid-phone-format";
        var phone = new PhoneNumber(invalid);

        // Current implementation only checks for null or empty, so invalid formats are accepted
        Assert.Equal(invalid, phone.GetPhoneNumber());
    }
}
