namespace Domain.Model.Shared;

public class CitizenId
{
    public string CitizenIdL { get; private set; }
    
    private CitizenId()
    {
        // For ORM
    }

    public CitizenId(string citizenIdL)
    {
        Validate(citizenIdL);
        CitizenIdL = citizenIdL;
    }

    private void Validate(string name)
    {
        if (name == null || name.Trim().Length == 0)
        {
            throw new ArgumentException("Citizen Id cannot be empty");
        }
    }
    
}
