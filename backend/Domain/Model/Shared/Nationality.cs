using DDDSample1.Domain.Shared;

namespace Domain.Model.Shared;

public class Nationality : IValueObject
{
    public string _nationality { get; private set; }

    public Nationality(string nationality)
    {
        Validate(nationality);
        _nationality = nationality;
    }
    
    public void Validate(string nationality)
    {
        if (string.IsNullOrWhiteSpace(nationality))
        {
            throw new ArgumentException("Street cannot be empty.");
        }
    }
}
