using Application.DTO;

namespace Application.IServices;

public interface IStaffService
{
    Task<IEnumerable<StaffDTO>> GetAll();
    Task<IEnumerable<StaffDTO>> Search(string? id = null, string? name = null, string? status = null, string? qualification = null);
    Task<StaffDTO?> GetByMecanographicNumber(string mecanographicNumber);
    Task<StaffDTO?> Add(StaffDTO dto, List<string> errorMessages);
    Task<bool> Update(string mecanographicNumber, StaffDTO dto, List<string> errorMessages);
    Task<bool> PartialUpdate(string mecanographicNumber, StaffDTO dto, List<string> errorMessages);
    Task<bool> Deactivate(string mecanographicNumber, List<string> errorMessages);
    Task<bool> Reactivate(string mecanographicNumber, List<string> errorMessages);
    Task<bool> RemoveQualification(string mecanographicNumber, string qualificationCode, List<string> errorMessages);
}
