using Domain.Model.StaffMember;

namespace Domain.IRepository;

public interface IStaffRepository
{
    Task<IEnumerable<Staff>> GetAllAsync();
    Task<Staff?> GetByMecanographicNumberAsync(string mecanographicNumber);
    Task<bool> ExistsByMecanographicNumberAsync(string mecanographicNumber);
    Task<Staff> AddAsync(Staff staff);
    Task UpdateAsync(Staff staff, List<string> errorMessages);
}
