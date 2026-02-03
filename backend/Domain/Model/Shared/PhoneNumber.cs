using DDDSample1.Domain.Shared;

namespace Domain.Model.Shared;

public class PhoneNumber : IValueObject
{
    public string _phoneNumber { get; private set; }

    private readonly string[] _allowedFormats = { @"^(9|3519)[1236]\d{7}$" };

    protected PhoneNumber()
    {

    }
    
    public PhoneNumber(string phoneNumber)
    {
        ValidatePhoneNumber(phoneNumber);

        _phoneNumber = phoneNumber;
    }
    
    public string GetPhoneNumber()
    {
        return _phoneNumber;
    }

    private static bool IsValidFormat(string phoneNumber, string format)
    {
        return System.Text.RegularExpressions.Regex.IsMatch(phoneNumber, format);
    }
    
    private void ValidatePhoneNumber(string phoneNumber)
    {
        if (string.IsNullOrEmpty(phoneNumber))
        {
            throw new ArgumentNullException(nameof(phoneNumber));
        }
    }
}
