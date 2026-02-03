using Domain.IRepository;
using Domain.Model.ShippingAgentOrganization;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

public class ShippingAgentOrganizationRepository : BaseRepository<ShippingAgentOrganization, ShippingAgentOrganizationID>, IShippingAgentOrganizationRepository
{
    private readonly AbsanteeContext _dbContext;
    
    public ShippingAgentOrganizationRepository(AbsanteeContext context) : base(context)
    {
        _dbContext = context;
    }
    
    public async Task<ShippingAgentOrganization?> GetByNameAsync(string name)
    {
        return await _dbContext.Set<ShippingAgentOrganization>()
            .FirstOrDefaultAsync(sao => sao.LegalName.Equals(name));
    }
    
    public async Task<ShippingAgentOrganization> AddAsync(ShippingAgentOrganization shippingAgentOrganization)
    {
        await _dbContext.Set<ShippingAgentOrganization>().AddAsync(shippingAgentOrganization);
        await _dbContext.SaveChangesAsync();
        return shippingAgentOrganization;
    }
    
    public async Task UpdateAsync(ShippingAgentOrganization shippingAgentOrganization, List<string> errorMessages)
    {
        _dbContext.Set<ShippingAgentOrganization>().Update(shippingAgentOrganization);
        await _dbContext.SaveChangesAsync();
    }
    
    public async Task<IEnumerable<ShippingAgentOrganization>> GetAllAsync()
    {
        return await _dbContext.Set<ShippingAgentOrganization>().ToListAsync();
    }
    
    public async Task<IEnumerable<ShippingAgentOrganization>> GetAllWithRepresentativesAsync()
    {
        return await _dbContext.Set<ShippingAgentOrganization>()
            .Include(sao => sao.Representatives)
            .ToListAsync();
    }
    
    public async Task<ShippingAgentOrganization?> GetByIdAsync(long id)
    {
        return await _dbContext.Set<ShippingAgentOrganization>()
            .FirstOrDefaultAsync(sao => sao.Id == id);
    }
    
    public async Task<ShippingAgentOrganization?> GetByIdWithRepresentativesAsync(long id)
    {
        return await _dbContext.Set<ShippingAgentOrganization>()
            .Include(sao => sao.Representatives)
            .FirstOrDefaultAsync(sao => sao.Id == id);
    }
    
    public async Task<ShippingAgentOrganization?> DeleteByIdAsync(long id)
    {
        var shippingAgentOrganization = await GetByIdAsync(id);
        if (shippingAgentOrganization != null)
        {
            _dbContext.Set<ShippingAgentOrganization>().Remove(shippingAgentOrganization);
            await _dbContext.SaveChangesAsync();
        }
        return shippingAgentOrganization;
    }
}
