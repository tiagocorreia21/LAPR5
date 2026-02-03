using Domain.Model.StaffMember;
using Domain.IRepository;

namespace Application.DTO;


using TodoApi.Models.Shared;
using TodoApi.Models;
using TodoApi.Models.Staff;
using Domain.Model.Shared;

public class StaffDTO
{
    public string? MecanographicNumber { get; set; }
    public string? ShortName { get; set; }
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Status { get; set; }
    public List<string>? Qualifications { get; set; }

    public StaffDTO() { }

    public StaffDTO(string mecanographicNumber, string shortName, string name, string email, string phone)
    {
        MecanographicNumber = mecanographicNumber;
        ShortName = shortName;
        Name = name;
        Email = email;
        Phone = phone;
    }

    static public StaffDTO? ToDTO(Staff staff)
    {
        if (staff == null) return null;

        return new StaffDTO
        {
            MecanographicNumber = staff.MecanographicNumber.AsString(),
            ShortName = staff.ShortName,
            Name = staff.Name != null ? staff.Name.fullName : string.Empty,
            Email = staff.Email != null ? staff.Email.Value : string.Empty,
            Phone = staff.Phone != null ? staff.Phone._phoneNumber : string.Empty,
            Status = staff.Status.ToString(),
            Qualifications = staff.Qualifications?.Select(q => q.AsString()).ToList() ?? new List<string>()
        };
    }

    static public async Task<StaffDTO?> ToDTOAsync(Staff staff, IQualificationRepository qualificationRepo)
    {
        if (staff == null) return null;

        var qualificationCodes = new List<string>();
        if (staff.Qualifications != null)
        {
            foreach (var qualId in staff.Qualifications)
            {
                var qual = await qualificationRepo.GetByIdAsync(qualId.AsString());
                if (qual != null)
                {
                    qualificationCodes.Add(qual.QualificationCode.Code);
                }
            }
        }

        return new StaffDTO
        {
            MecanographicNumber = staff.MecanographicNumber.AsString(),
            ShortName = staff.ShortName,
            Name = staff.Name != null ? staff.Name.fullName : string.Empty,
            Email = staff.Email != null ? staff.Email.Value : string.Empty,
            Phone = staff.Phone != null ? staff.Phone._phoneNumber : string.Empty,
            Status = staff.Status.ToString(),
            Qualifications = qualificationCodes
        };
    }

    static public IEnumerable<StaffDTO> ToDTO(IEnumerable<Staff> staffs)
    {
        List<StaffDTO> list = new List<StaffDTO>();

        foreach (var s in staffs)
        {
            var dto = ToDTO(s);
            if (dto != null) list.Add(dto);
        }

        return list;
    }

    static public Staff? ToDomain(StaffDTO dto)
    {
        if (dto == null) return null;


        // Create domain value objects using the correct domain types
        var fullName = new FullName(dto.Name ?? string.Empty);
        var email = new Email(dto.Email ?? string.Empty);
        var phone = new PhoneNumber(dto.Phone ?? string.Empty);
        var mecNumber = new MecanographicNumber(dto.MecanographicNumber ?? string.Empty);

        var staff = new Staff(mecNumber, phone, dto.ShortName ?? string.Empty, new List<TodoApi.Models.Qualification.QualificationId>(), null, fullName, email);

        return staff;
    }

    static public Staff? UpdateToDomain(Staff? staff, StaffDTO? dto)
    {
        if (staff == null || dto == null) return staff;

        if (!string.IsNullOrWhiteSpace(dto.Phone)) staff.UpdatePhone(dto.Phone);
        if (!string.IsNullOrWhiteSpace(dto.Name)) staff.UpdateFullName(dto.Name);
        if (!string.IsNullOrWhiteSpace(dto.Email)) staff.UpdateEmail(dto.Email);
        if (!string.IsNullOrWhiteSpace(dto.MecanographicNumber)) staff.UpdateMecanographicNumber(dto.MecanographicNumber);
        
        // Update status if provided
        if (!string.IsNullOrWhiteSpace(dto.Status))
        {
            if (Enum.TryParse<StaffStatus>(dto.Status, true, out var statusEnum))
            {
                staff.UpdateStatus(statusEnum);
            }
        }
        
        // ShortName update - recreate Staff with existing ID
        if (!string.IsNullOrWhiteSpace(dto.ShortName))
            staff = new Staff(staff.Id, staff.MecanographicNumber, staff.Phone, dto.ShortName, staff.Qualifications, staff.OperationalWindow, staff.Name, staff.Email);

        return staff;
    }
}
