using Domain.DTO.ShippingAgent;

namespace Application.IServices;

public interface IShippingAgentOrganizationService
{
    public ShippingAgentOrganizationDTO RegisterShippingAgentOrganization(ShippingAgentOrganizationDTO dto);

    public IEnumerable<ShippingAgentOrganizationDTO> GetAllShippingAgentOrganizations();
}