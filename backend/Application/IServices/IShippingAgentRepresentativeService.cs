using Domain.DTO.ShippingAgent;

namespace Application.IServices;

public interface IShippingAgentRepresentativeService
{
    public ShippingAgentRepresentativeDTO RegisterSar(ShippingAgentRepresentativeDTO dto);

    public IEnumerable<ShippingAgentRepresentativeDTO> GetAllSar();

    public void DeactivateSar(long id);

    public void ActivateSar(long id);

    public ShippingAgentRepresentativeDTO UpdateName(long id, string newName);

    public ShippingAgentRepresentativeDTO UpdateEmail(long id, string newEmail);

    public ShippingAgentRepresentativeDTO UpdatePhoneNumber(long id, string newPhoneNumber);

    public ShippingAgentRepresentativeDTO UpdateCitizenId(long id, string newCitizenId);
    
    public ShippingAgentRepresentativeDTO GetSarById(long id);
    
    public IEnumerable<ShippingAgentRepresentativeDTO> GetSarByOrganizationId(long organizationId);
    
    public ShippingAgentRepresentativeDTO UpdateShippingAgentRepresentative(long id, ShippingAgentRepresentativeDTO dto);
    
    public ShippingAgentRepresentativeDTO GetSarByEmail(string email);
}