using Domain.Model.StaffMember;

namespace DataModel.Mapper;
using DataModel.Model;
using Domain.Model.Shared;
using TodoApi.Models.Qualification;

public class StaffMapper
{
    public StaffMapper() { }

    public Staff ToDomain(StaffDataModel dm)
    {
        var name = new FullName(dm.Name);
        var email = new Email(dm.Email);
        var phone = new PhoneNumber(dm.Phone);
        var mecNumber = new MecanographicNumber(dm.MecanographicNumber ?? "UNKNOWN");

        var staff = new Staff(mecNumber, phone, dm.ShortName, new List<QualificationId>(), null, name, email);
        // Id/PK mapping if needed
        return staff;
    }

    public StaffDataModel ToDataModel(Staff s)
    {
        return new StaffDataModel
        {
            Id = 0,
            MecanographicNumber = s.MecanographicNumber?.AsString() ?? string.Empty,
            ShortName = s.ShortName,
            Name = s.Name?.fullName ?? string.Empty,
            Email = s.Email != null ? s.Email.GetEmail() : string.Empty,
            Phone = s.Phone != null ? s.Phone.GetPhoneNumber() : string.Empty
        };
    }
}
