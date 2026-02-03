using Domain.Model.ShippingAgentRepresentative;

namespace Domain.IRepository;

public interface IShippingAgentRepresentativeRepository
{
    Task<ShippingAgentRepresentative> AddAsync(ShippingAgentRepresentative sao);
    //Task UpdateAsync(ShippingAgentOrganization sao);
    Task<IEnumerable<ShippingAgentRepresentative>> GetAllAsync();
    Task<ShippingAgentRepresentative> GetByIdAsync(long id);
    Task<ShippingAgentRepresentative> DeleteByIdAsync(long id);
    public bool ExistsById(long id);
    public void UpdateById(ShippingAgentRepresentative sar);
    public ShippingAgentRepresentative GetRepresentativeByEmail(string email);
    
}
