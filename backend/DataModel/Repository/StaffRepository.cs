using Microsoft.EntityFrameworkCore;
using Domain.IRepository;
using Domain.Model.StaffMember;

namespace DataModel.Repository;

public class StaffRepository : BaseRepository<Staff, StaffId>, IStaffRepository
{
    public StaffRepository(AbsanteeContext context) : base(context)
    {
    }

    public new async Task<IEnumerable<Staff>> GetAllAsync()
    {
        return await base.GetAllAsync();
    }

    public async Task<Staff?> GetByMecanographicNumberAsync(string mecanographicNumber)
    {
        if (string.IsNullOrWhiteSpace(mecanographicNumber)) return null;
        
        // Search by the MecanographicNumberValue column
        return await this.Objs.FirstOrDefaultAsync(s => s.MecanographicNumberValue == mecanographicNumber);
    }

    public async Task<bool> ExistsByMecanographicNumberAsync(string mecanographicNumber)
    {
        if (string.IsNullOrWhiteSpace(mecanographicNumber)) return false;
        
        // Check existence by the MecanographicNumberValue column
        return await this.Objs.AnyAsync(s => s.MecanographicNumberValue == mecanographicNumber);
    }

    public override async Task<Staff> AddAsync(Staff staff)
    {
        return await base.AddAsync(staff);
    }

    public async Task UpdateAsync(Staff staff, List<string> errorMessages)
    {
        _context.Set<Staff>().Update(staff);
        await _context.SaveChangesAsync();
    }
}