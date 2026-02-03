using Domain.Model.ShippingAgentOrganization;

namespace Domain.IRepository;

public interface IShippingAgentOrganizationRepository
{
    Task<ShippingAgentOrganization> AddAsync(ShippingAgentOrganization sao);
    //Task UpdateAsync(ShippingAgentOrganization sao);
    Task<IEnumerable<ShippingAgentOrganization>> GetAllAsync();
    Task<ShippingAgentOrganization> GetByIdAsync(long id);
    Task<ShippingAgentOrganization> GetByIdWithRepresentativesAsync(long id);
    Task<IEnumerable<ShippingAgentOrganization>> GetAllWithRepresentativesAsync();
    Task<ShippingAgentOrganization> GetByNameAsync(string name);
    Task<ShippingAgentOrganization> DeleteByIdAsync(long id);
}
