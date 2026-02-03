using DDDSample1.Domain.Shared;

namespace Domain.Model.Shared;

public class Name : IValueObject
{
    public string NameString { get; private set; }
    
    protected Name()
    {
        // For ORM
    }

    public Name(string nameString)
    {
        Validate(nameString);
        NameString = nameString;
    }

    public string ChangeName(string newName)
    {
        Validate(newName);
        return NameString = newName;
    }

    public void Validate(string name)
    {
        if (name == null || name.Trim().Length == 0)
        {
            throw new ArgumentException("Name cannot be empty");
        }
    }
}
