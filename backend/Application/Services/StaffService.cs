using Domain.Model.StaffMember;

namespace Application.Services;

using Application.DTO;
using Domain.IRepository;
using TodoApi.Models.Staff;
using Application.IServices;

public class StaffService : IStaffService
{
    private readonly IStaffRepository _staffRepository;
    private readonly IQualificationRepository _qualificationRepository;

    public StaffService(IStaffRepository staffRepository, IQualificationRepository qualificationRepository)
    {
        _staffRepository = staffRepository;
        _qualificationRepository = qualificationRepository;
    }

    public async Task<IEnumerable<StaffDTO>> GetAll()
    {
        IEnumerable<Staff> staffs = await _staffRepository.GetAllAsync();
        var dtoList = new List<StaffDTO>();
        foreach (var staff in staffs)
        {
            var dto = await StaffDTO.ToDTOAsync(staff, _qualificationRepository);
            if (dto != null) dtoList.Add(dto);
        }
        return dtoList;
    }

    public async Task<IEnumerable<StaffDTO>> Search(string? id = null, string? name = null, string? status = null, string? qualification = null)
    {
        IEnumerable<Staff> staffs = await _staffRepository.GetAllAsync();

        // Apply filters
        if (!string.IsNullOrWhiteSpace(id))
        {
            staffs = staffs.Where(s => s.MecanographicNumber.AsString().Contains(id, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(name))
        {
            staffs = staffs.Where(s => 
                (s.Name?.fullName?.Contains(name, StringComparison.OrdinalIgnoreCase) ?? false) ||
                (s.ShortName?.Contains(name, StringComparison.OrdinalIgnoreCase) ?? false)
            );
        }

        if (!string.IsNullOrWhiteSpace(status))
        {
            if (Enum.TryParse<StaffStatus>(status, true, out var statusEnum))
            {
                staffs = staffs.Where(s => s.Status == statusEnum);
            }
        }

        if (!string.IsNullOrWhiteSpace(qualification))
        {
            staffs = staffs.Where(s => 
                s.Qualifications != null && 
                s.Qualifications.Any(q => q.AsString().Contains(qualification, StringComparison.OrdinalIgnoreCase))
            );
        }

        var dtoList = new List<StaffDTO>();
        foreach (var staff in staffs)
        {
            var dto = await StaffDTO.ToDTOAsync(staff, _qualificationRepository);
            if (dto != null) dtoList.Add(dto);
        }
        return dtoList;
    }

    public async Task<StaffDTO?> GetByMecanographicNumber(string mecanographicNumber)
    {
        var staff = await _staffRepository.GetByMecanographicNumberAsync(mecanographicNumber);
        if (staff == null) return null;
        return await StaffDTO.ToDTOAsync(staff, _qualificationRepository);
    }

    public async Task<StaffDTO?> Add(StaffDTO dto, List<string> errorMessages)
    {
        if (dto?.MecanographicNumber == null)
        {
            errorMessages.Add("Invalid mecanographic number");
            return null;
        }

        // uniqueness guard
        bool exists = await _staffRepository.ExistsByMecanographicNumberAsync(dto.MecanographicNumber);
        if (exists)
        {
            errorMessages.Add("Already exists");
            return null;
        }

        var staff = StaffDTO.ToDomain(dto);
        if (staff == null)
        {
            errorMessages.Add("Invalid payload");
            return null;
        }

        Staff saved = await _staffRepository.AddAsync(staff);

        return await StaffDTO.ToDTOAsync(saved, _qualificationRepository);
    }

    public async Task<bool> Update(string mecanographicNumber, StaffDTO dto, List<string> errorMessages)
    {
        var staff = await _staffRepository.GetByMecanographicNumberAsync(mecanographicNumber);
        if (staff == null)
        {
            errorMessages.Add("Not found");
            return false;
        }

        StaffDTO.UpdateToDomain(staff, dto);

        await _staffRepository.UpdateAsync(staff, errorMessages);

        return true;
    }

    public async Task<bool> PartialUpdate(string mecanographicNumber, StaffDTO dto, List<string> errorMessages)
    {
        var staff = await _staffRepository.GetByMecanographicNumberAsync(mecanographicNumber);
        if (staff == null)
        {
            errorMessages.Add("Not found");
            return false;
        }

        // Only update fields that are not null/empty in the DTO
        if (!string.IsNullOrWhiteSpace(dto.Phone))
        {
            try
            {
                staff.UpdatePhone(dto.Phone);
            }
            catch (Exception ex)
            {
                errorMessages.Add($"Invalid phone: {ex.Message}");
                return false;
            }
        }

        if (!string.IsNullOrWhiteSpace(dto.Name))
        {
            try
            {
                staff.UpdateFullName(dto.Name);
            }
            catch (Exception ex)
            {
                errorMessages.Add($"Invalid name: {ex.Message}");
                return false;
            }
        }

        if (!string.IsNullOrWhiteSpace(dto.Email))
        {
            try
            {
                staff.UpdateEmail(dto.Email);
            }
            catch (Exception ex)
            {
                errorMessages.Add($"Invalid email: {ex.Message}");
                return false;
            }
        }

        // ShortName requires reconstruction since it's in the constructor
        if (!string.IsNullOrWhiteSpace(dto.ShortName) && dto.ShortName != staff.ShortName)
        {
            // This limitation exists because ShortName can't be updated directly
            // Consider adding an UpdateShortName method to the domain model
            errorMessages.Add("ShortName update requires full object replacement (use PUT)");
            return false;
        }

        await _staffRepository.UpdateAsync(staff, errorMessages);

        return true;
    }

    public async Task<bool> Deactivate(string mecanographicNumber, List<string> errorMessages)
    {
        var staff = await _staffRepository.GetByMecanographicNumberAsync(mecanographicNumber);
        if (staff == null)
        {
            errorMessages.Add("Not found");
            return false;
        }

        if (staff.Status == StaffStatus.UNAVAILABLE)
        {
            errorMessages.Add("Staff member is already deactivated");
            return false;
        }

        staff.Inactivate();
        await _staffRepository.UpdateAsync(staff, errorMessages);

        return true;
    }

    public async Task<bool> Reactivate(string mecanographicNumber, List<string> errorMessages)
    {
        var staff = await _staffRepository.GetByMecanographicNumberAsync(mecanographicNumber);
        if (staff == null)
        {
            errorMessages.Add("Not found");
            return false;
        }

        if (staff.Status != StaffStatus.UNAVAILABLE)
        {
            errorMessages.Add("Staff member is not deactivated");
            return false;
        }

        staff.UpdateStatus(StaffStatus.AVAILABLE);
        await _staffRepository.UpdateAsync(staff, errorMessages);

        return true;
    }

    public async Task<bool> RemoveQualification(string mecanographicNumber, string qualificationCode, List<string> errorMessages)
    {
        var staff = await _staffRepository.GetByMecanographicNumberAsync(mecanographicNumber);
        if (staff == null)
        {
            errorMessages.Add("Staff member not found");
            return false;
        }

        if (string.IsNullOrWhiteSpace(qualificationCode))
        {
            errorMessages.Add("Qualification code cannot be empty");
            return false;
        }

        try
        {
            // Get the qualification by its code
            var qualification = await _qualificationRepository.GetByCodeAsync(qualificationCode);
            if (qualification == null)
            {
                errorMessages.Add($"Qualification '{qualificationCode}' not found");
                return false;
            }

            var qualificationId = qualification.Id;
            
            if (!staff.Qualifications.Contains(qualificationId))
            {
                errorMessages.Add("Staff member does not have this qualification");
                return false;
            }

            staff.RemoveQualification(qualificationId);
            await _staffRepository.UpdateAsync(staff, errorMessages);

            return true;
        }
        catch (Exception ex)
        {
            errorMessages.Add($"Error removing qualification: {ex.Message}");
            return false;
        }
    }
}
