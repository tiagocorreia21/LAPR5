using Domain.IRepository;
using Domain.Model.Shared;
using Domain.Model.ShippingAgentRepresentative;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

public class ShippingAgentRepresentativeRepository : BaseRepository<ShippingAgentRepresentative, ShippingAgentRepresentativeID>, IShippingAgentRepresentativeRepository
{
    private readonly AbsanteeContext _dbContext;
    
    public ShippingAgentRepresentativeRepository(AbsanteeContext context) : base(context)
    {
        _dbContext = context;
    }
    
    public async Task<ShippingAgentRepresentative> AddAsync(ShippingAgentRepresentative sar)
    {
        await _dbContext.Set<ShippingAgentRepresentative>().AddAsync(sar);
        await _dbContext.SaveChangesAsync();
        return sar;
    }
    
    public async Task UpdateAsync(ShippingAgentRepresentative shippingAgentOrganization, List<string> errorMessages)
    {
        _dbContext.Set<ShippingAgentRepresentative>().Update(shippingAgentOrganization);
        await _dbContext.SaveChangesAsync();
    }
    
    public async Task<IEnumerable<ShippingAgentRepresentative>> GetAllAsync()
    {
        return await _dbContext.Set<ShippingAgentRepresentative>().ToListAsync();
    }
    
    public async Task<ShippingAgentRepresentative?> GetByIdAsync(long id)
    {
        return await _dbContext.Set<ShippingAgentRepresentative>()
            .FirstOrDefaultAsync(sao => sao.Id == id);
    }
    
    public async Task<ShippingAgentRepresentative?> DeleteByIdAsync(long id)
    {
        var sar = await GetByIdAsync(id);
        if (sar != null)
        {
            _dbContext.Set<ShippingAgentRepresentative>().Remove(sar);
            await _dbContext.SaveChangesAsync();
        }
        return sar;
    }
    
    public bool ExistsById(long id)
    {
        return _dbContext.Set<ShippingAgentRepresentative>().Any(sar => sar.Id == id);
    }
    
    public void UpdateById(ShippingAgentRepresentative sar)
    {
        _dbContext.Set<ShippingAgentRepresentative>().Update(sar);
        _dbContext.SaveChanges();
    }
    
    public void Add(ShippingAgentRepresentative entity)
    {
        _dbContext.Set<ShippingAgentRepresentative>().Add(entity);
        _dbContext.SaveChanges();
    }
    
    public ShippingAgentRepresentative UpdateShippingAgentRepresentativeName(long id, string newName)
    {
        var sar = _dbContext.Set<ShippingAgentRepresentative>().FirstOrDefault(sar => sar.Id == id);
        
        if (sar != null)
        {
            sar.UpdateName(new Name(newName));
            _dbContext.SaveChanges();
        }
        return sar;
    }
    
    public ShippingAgentRepresentative UpdateShippingAgentRepresentativeEmail(long id, string newEmail)
    {
        var sar = _dbContext.Set<ShippingAgentRepresentative>().FirstOrDefault(sar => sar.Id == id);
        
        if (sar != null)
        {
            sar.UpdateEmail(new Email(newEmail));
            _dbContext.SaveChanges();
        }
        return sar;
    }
    
    public ShippingAgentRepresentative UpdateShippingAgentRepresentativePhoneNumber(long id, string newPhoneNumber)
    {
        var sar = _dbContext.Set<ShippingAgentRepresentative>().FirstOrDefault(sar => sar.Id == id);
        
        if (sar != null)
        {
            sar.UpdatePhoneNumber(new PhoneNumber(newPhoneNumber));
            _dbContext.SaveChanges();
        }
        return sar;
    }
    
    public ShippingAgentRepresentative UpdateShippingAgentRepresentativeCitizenId(long id, string newCitizenId)
    {
        var sar = _dbContext.Set<ShippingAgentRepresentative>().FirstOrDefault(sar => sar.Id == id);
        
        if (sar != null)
        {
            sar.UpdateCitizenId(new CitizenId(newCitizenId));
            _dbContext.SaveChanges();
        }
        return sar;
    }

    public ShippingAgentRepresentative GetRepresentativeByEmail(string email)
    {
        return _dbContext.Set<ShippingAgentRepresentative>()
            .FromSqlRaw("SELECT * FROM \"Shipping Agent Representatives\" WHERE \"Email\" = {0}", email)
            .FirstOrDefault();
    }
}
