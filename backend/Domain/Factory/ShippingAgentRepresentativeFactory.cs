using Domain.DTO.ShippingAgent;
using Domain.Model.Shared;
using Domain.Model.ShippingAgentRepresentative;

namespace Domain.Factory;

public class ShippingAgentRepresentativeFactory
{
    public static ShippingAgentRepresentative BuildShippingAgentRepresentative(ShippingAgentRepresentativeDTO dto)
    {
        Name sarName = new Name(dto.Name);

        Email sarEmail = new Email(dto.Email);

        PhoneNumber sarPhoneNumber = new PhoneNumber(dto.PhoneNumber);

        CitizenId sarCitizenId = new CitizenId(dto.CitizenId);
        
        return new ShippingAgentRepresentative(sarName, sarEmail, sarPhoneNumber, sarCitizenId, dto.ShippingAgentOrganizationId);
    }
}
