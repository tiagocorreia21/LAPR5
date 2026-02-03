using DDDSample1.Domain.Shared;
using Domain.Model.Shared;

namespace Domain.Model.ShippingAgentRepresentative;

public class ShippingAgentRepresentative : Entity<ShippingAgentRepresentativeID>, IAggregateRoot
{
    public long Id { get; private set; }
    
    public Name Name { get; private set; }
    
    public Email Email { get; private set; }
    
    public PhoneNumber PhoneNumber { get; private set; }
    
    public CitizenId CitizenId { get; private set; }

    public Status Status { get; private set; }
    
    public long ShippingAgentOrganizationId { get; private set; }
    
    public Domain.Model.ShippingAgentOrganization.ShippingAgentOrganization ShippingAgentOrganization { get; private set; }
    
    public ShippingAgentRepresentative(Name name, Email email, PhoneNumber phoneNumber, CitizenId citizenId)
    {
        Name = name;
        Email = email;
        PhoneNumber = phoneNumber;
        CitizenId = citizenId;
        Status = Status.Active;
    }
    
    public ShippingAgentRepresentative(Name name, Email email, PhoneNumber phoneNumber, CitizenId citizenId, long shippingAgentOrganizationId)
    {
        Name = name;
        Email = email;
        PhoneNumber = phoneNumber;
        CitizenId = citizenId;
        Status = Status.Active;
        ShippingAgentOrganizationId = shippingAgentOrganizationId;
    }

    public ShippingAgentRepresentative(long id, Name name, Email email, PhoneNumber phoneNumber, CitizenId citizenId, long shippingAgentOrganizationId, ShippingAgentOrganization.ShippingAgentOrganization shippingAgentOrganization)
    {
        Id = id;
        Name = name;
        Email = email;
        PhoneNumber = phoneNumber;
        CitizenId = citizenId;
        Status = Status.Active;
        ShippingAgentOrganizationId = shippingAgentOrganizationId;
        ShippingAgentOrganization = shippingAgentOrganization;
    }

    public void Deactivate()
    {
        Status = Status.Inactive;
    }
    
    public void Activate()
    {
        Status = Status.Active;
    }
    
    public void UpdatePhoneNumber(PhoneNumber phoneNumber)
    {
        PhoneNumber = phoneNumber;
    }
    
    public void UpdateEmail(Email email)
    {
        Email = email;
    }
    
    public void UpdateName(Name name)
    {
        Name = name;
    }
    
    public void UpdateCitizenId(CitizenId citizenId)
    {
        CitizenId = citizenId;
    }
    
}
