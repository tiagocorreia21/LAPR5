using Domain.DTO.ShippingAgent;
using Domain.Model.ShippingAgentRepresentative;

namespace Domain.Mapper;

public class ShippingAgentRepresentativeMapper
{
    public static ShippingAgentRepresentativeDTO ToDto(ShippingAgentRepresentative sar)
    {
        return new ShippingAgentRepresentativeDTO
        {
            Id = sar.Id,
            Name = sar.Name.NameString,
            Email = sar.Email.Value,
            PhoneNumber = sar.PhoneNumber.GetPhoneNumber(),
            CitizenId = sar.CitizenId.CitizenIdL,
            ShippingAgentOrganizationId = sar.ShippingAgentOrganizationId
        };
    }
}
