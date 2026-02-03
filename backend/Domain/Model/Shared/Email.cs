using System.Text.RegularExpressions;
using DDDSample1.Domain.Shared;

namespace Domain.Model.Shared;

public class Email : IValueObject
{
    private static readonly Regex emailRegex = new(@"^([\w\.\-]+)@([\w\-]+)((\.(\w){2,3})+)$");
    
    public string Value { get; private set; }

    private Email()
    {
        // For ORM
    }

    public Email(string email)
    {
        ValidateEmail(email);
        Value = email;
    }
    
    public string GetEmail()
    {
        return Value;
    }
    
    public string ChangeEmail(string newEmail)
    {
        ValidateEmail(newEmail);
        Value = newEmail;
        return Value;
    }
    
    private bool ValidateEmail(string email)
    {
        if (string.IsNullOrEmpty(email))
        {
            throw new ArgumentNullException(nameof(email), "Email cannot be null or empty");
        }

        if (!emailRegex.IsMatch(email))
        {
            throw new ArgumentException("Email format is invalid", nameof(email));
        }
        
        return emailRegex.IsMatch(email);
    }
}