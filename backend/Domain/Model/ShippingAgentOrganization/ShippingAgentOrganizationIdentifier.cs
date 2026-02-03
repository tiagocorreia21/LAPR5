
public class ShippingAgentOrganizationIdentifier
{
    public string Identifier { get; private set; }
    
    private ShippingAgentOrganizationIdentifier()
    {
        // For ORM
    }
    
    public ShippingAgentOrganizationIdentifier(string identifier)
    {
        Validate(identifier);
        Identifier = identifier;
    }
    
    private void Validate(string identifier)
    {
        if (string.IsNullOrWhiteSpace(identifier))
        {
            throw new ArgumentException("Identifier cannot be empty");
        }
    }
}
