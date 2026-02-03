using TodoApi.Models.Staff;

namespace Application.DTO
{
    public class StaffEditDTO
    {
        public string? Name { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? ShortName { get; set; }
        public List<string>? Qualifications { get; set; }
        public StaffStatus? Status { get; set; }

        public StaffEditDTO() { }

        public StaffEditDTO(
            string? name,
            string? email,
            string? phone,
            string? shortName,
            List<string>? qualifications,
            StaffStatus? status)
        {
            Name = name;
            Email = email;
            Phone = phone;
            ShortName = shortName;
            Qualifications = qualifications;
            Status = status;
        }

        /// <summary>
        /// Convert StaffEditDTO to StaffDTO for update operations
        /// </summary>
        public StaffDTO ToStaffDTO(string mecanographicNumber)
        {
            return new StaffDTO
            {
                MecanographicNumber = mecanographicNumber,
                Name = this.Name,
                Email = this.Email,
                Phone = this.Phone,
                ShortName = this.ShortName,
                Qualifications = this.Qualifications,
                Status = this.Status?.ToString()
            };
        }

        /// <summary>
        /// Create StaffEditDTO from StaffDTO
        /// </summary>
        public static StaffEditDTO FromStaffDTO(StaffDTO dto)
        {
            if (dto == null) return new StaffEditDTO();

            return new StaffEditDTO(
                name: dto.Name,
                email: dto.Email,
                phone: dto.Phone,
                shortName: dto.ShortName,
                qualifications: dto.Qualifications,
                status: !string.IsNullOrEmpty(dto.Status) && Enum.TryParse<StaffStatus>(dto.Status, out var status) ? status : null
            );
        }

        /// <summary>
        /// Update Staff domain object from StaffEditDTO
        /// Only updates fields that are provided (non-null)
        /// </summary>
        public static Domain.Model.StaffMember.Staff? UpdateToDomain(Domain.Model.StaffMember.Staff? staff, StaffEditDTO? dto)
        {
            if (staff == null || dto == null) return staff;

            // Update individual fields if they are provided
            if (!string.IsNullOrWhiteSpace(dto.Phone)) staff.UpdatePhone(dto.Phone);
            if (!string.IsNullOrWhiteSpace(dto.Name)) staff.UpdateFullName(dto.Name);
            if (!string.IsNullOrWhiteSpace(dto.Email)) staff.UpdateEmail(dto.Email);
            if (!string.IsNullOrWhiteSpace(dto.ShortName))
                staff = new Domain.Model.StaffMember.Staff(staff.Id, staff.MecanographicNumber, staff.Phone, dto.ShortName, staff.Qualifications, staff.OperationalWindow, staff.Name, staff.Email);

            // Update status if provided
            if (dto.Status.HasValue)
                staff.UpdateStatus(dto.Status.Value);

            return staff;
        }

        /// <summary>
        /// Create StaffEditDTO from Staff domain object
        /// </summary>
        public static StaffEditDTO FromStaff(Domain.Model.StaffMember.Staff? staff)
        {
            if (staff == null) return new StaffEditDTO();

            return new StaffEditDTO(
                name: staff.Name?.fullName,
                email: staff.Email?.Value,
                phone: staff.Phone?._phoneNumber,
                shortName: staff.ShortName,
                qualifications: staff.Qualifications?.Select(q => q.AsString()).ToList(),
                status: staff.Status
            );
        }
    }
}
