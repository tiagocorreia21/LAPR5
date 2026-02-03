using Domain.Model.StaffMember;

namespace Domain.Factory;

public interface IStaffFactory
{
    Staff NewStaff(string shortName, string fullName, string email, string phone);
}
