using DDDSample1.Domain.Shared;
using Domain.Model.Shared;

namespace Domain.Model.ShippingAgentOrganization;
public class ShippingAgentOrganization : Entity<ShippingAgentOrganizationID>, IAggregateRoot
{
    public long Id { get; private set; }
    
    public Name LegalName { get; private set; }
    
    public Name AlternativeName { get; private set; }
    
    public ShippingAgentOrganizationIdentifier Identifier { get; private set; }
    
    public Address Address { get; private set; }
    
    public TaxNumber TaxNumber { get; private set; }
    
    public ICollection<Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative> Representatives { get; private set; } = new List<Domain.Model.ShippingAgentRepresentative.ShippingAgentRepresentative>();


    private ShippingAgentOrganization()
    {
        // For ORM
    }
    
    public ShippingAgentOrganization(
        ShippingAgentOrganizationIdentifier identifier,
        Name legalName,
        Name alternativeName,
        Address address,
        TaxNumber taxNumber)
    {
        LegalName = legalName;
        AlternativeName = alternativeName;
        Identifier = identifier;
        Address = address;
        TaxNumber = taxNumber;
    }
}

