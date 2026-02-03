namespace Domain.DTO.ShippingAgent;

public class ShippingAgentRepresentativeDTO
{
    public long Id { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string PhoneNumber { get; set; }
    public string CitizenId { get; set; }

    public long ShippingAgentOrganizationId { get; set; }
    
    public ShippingAgentRepresentativeDTO()
    {
    }
    
    public ShippingAgentRepresentativeDTO(long id, string name, string email, string phoneNumber, string citizenId)
    {
        Id = id;
        Name = name;
        Email = email;
        PhoneNumber = phoneNumber;
        CitizenId = citizenId;
    }

    public ShippingAgentRepresentativeDTO(long id, string name, string email, string phoneNumber, string citizenId, long shippingAgentOrganizationId)
    {
        Id = id;
        Name = name;
        Email = email;
        PhoneNumber = phoneNumber;
        CitizenId = citizenId;
        ShippingAgentOrganizationId = shippingAgentOrganizationId;
    }
}
