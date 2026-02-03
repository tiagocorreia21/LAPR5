using Domain.Model.StaffMember;

namespace Domain.Factory;

using TodoApi.Models.Staff;
using TodoApi.Models;
using Domain.Model.Shared;

public class StaffFactory : IStaffFactory
{
    public Staff NewStaff(string shortName, string fullName, string email, string phone)
    {
        var name = new FullName(fullName);
        var mail = new Email(email);
        var phoneVo = new PhoneNumber(phone);
        // Generate a unique MecanographicNumber - you may want to implement proper logic
        var mecNumber = new MecanographicNumber($"STF{Guid.NewGuid().ToString().Substring(0, 6).ToUpper()}");

        return new Staff(mecNumber, phoneVo, shortName, new List<TodoApi.Models.Qualification.QualificationId>(), null, name, mail);
    }
}
