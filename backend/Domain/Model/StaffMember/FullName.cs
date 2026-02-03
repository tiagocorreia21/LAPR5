namespace Domain.Model.StaffMember;

public class FullName
{
    public string fullName { get; private set; }

    public FullName(string fullName)
    {
        Validate(fullName);
        this.fullName = fullName;
    }

    public void ChangeFullName(string fullName)
    {
        Validate(fullName);
        this.fullName = fullName;
    }
    
    public void Validate(string fullName)
    {
        if (string.IsNullOrWhiteSpace(fullName))
        {
            throw new ArgumentException("Full name cannot be empty.");
        }
    }
}