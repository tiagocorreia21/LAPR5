using DDDSample1.Domain.Shared;

namespace Domain.Model;

public class Address : IValueObject
{
    public long Id;
    
    private string _street;
    public string Street { get { return _street; } }
    
    private string _postalCode;
    public string PostalCode { get { return _postalCode; }}
    
    public Address(string street, string postalCode)
    {
        Validate(street, postalCode);
        _street = street;
        _postalCode = postalCode;
    }

    public bool UpdateStreet(string street)
    {
        // por agora, não tem regras de validação
        _street = street;

        return true;
    }

    public bool UpdatePostalCode(string postalCode)
    {
        // por agora, não tem regras de validação
        _postalCode = postalCode;

        return true;
    }
    
    private void Validate(string street, string postalCode)
    {
        if (string.IsNullOrWhiteSpace(street))
        {
            throw new ArgumentException("Street cannot be empty.");
        }

        if (string.IsNullOrWhiteSpace(postalCode))
        {
            throw new ArgumentException("Postal code cannot be empty.");
        }
    }
}
