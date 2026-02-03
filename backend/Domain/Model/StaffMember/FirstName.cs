namespace TodoApi.Models.Staff;

public class FirstName {

    public String firstName { get; private set; }

    public FirstName(String firstName)
    {
        ValidateFirstName(firstName);
        this.firstName = firstName;
    }

    public void ChangeFirstName(String firstName)
    {
        ValidateFirstName(firstName);
        this.firstName = firstName;
    }

    public void ValidateFirstName(String firstName)
    {
        if (string.IsNullOrEmpty(firstName))
        {
            throw new ArgumentException("First name cannot be empty.");
        }
    }
}
