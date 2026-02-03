using Domain.Model.StaffMember;

namespace Domain.Tests.Model.StaffMember;

using TodoApi.Models.Staff;
using Domain.Model.Shared;

public class StaffMemberTest
{
    [Fact]
    public void CreateStaff_ValidData_Succeeds()
    {
        var name = new FullName("Ana Silva");
        var email = new Email("ana.silva@example.com");
        var phone = new PhoneNumber("919123456");
        var mecNumber = new MecanographicNumber("STF004");

        var staff = new Staff(mecNumber, phone, "Ana", new List<TodoApi.Models.Qualification.QualificationId>(), null, name, email);

        Assert.Equal("Ana", staff.ShortName);
        Assert.Equal("Ana Silva", staff.Name.fullName);
        Assert.Equal("ana.silva@example.com", staff.Email.GetEmail());
    }

    [Fact]
    public void Staff_AddRemoveQualification_Works()
    {
        var name = new FullName("Ana Silva");
        var email = new Email("ana.silva@example.com");
        var phone = new PhoneNumber("919123456");
        var mecNumber = new MecanographicNumber("STF005");

        var staff = new Staff(mecNumber, phone, "Ana", new List<TodoApi.Models.Qualification.QualificationId>(), null, name, email);
        var qid = new TodoApi.Models.Qualification.QualificationId();

        staff.AddQualification(qid);
        Assert.Contains(qid, staff.Qualifications);

        staff.RemoveQualification(qid);
        Assert.DoesNotContain(qid, staff.Qualifications);
    }

    [Fact]
    public void Staff_UpdateContactAndStatus_Works()
    {
        var name = new FullName("Carlos Lima");
        var email = new Email("carlos@example.com");
        var phone = new PhoneNumber("919555000");
        var mecNumber = new MecanographicNumber("STF006");

        var staff = new Staff(mecNumber, phone, "Carlos", new List<TodoApi.Models.Qualification.QualificationId>(), null, name, email);

        // update phone and email
        staff.UpdatePhone("919999999");
        staff.UpdateEmail("carlos.new@example.com");
        staff.UpdateFullName("Carlos L.");

        Assert.Equal("919999999", staff.Phone.GetPhoneNumber());
        Assert.Equal("carlos.new@example.com", staff.Email.GetEmail());
        Assert.Equal("Carlos L.", staff.Name.fullName);

        // deactivate and reactivate
        staff.Inactivate();
        Assert.Equal(StaffStatus.UNAVAILABLE, staff.Status);
        staff.UpdateStatus(StaffStatus.AVAILABLE);
        Assert.Equal(StaffStatus.AVAILABLE, staff.Status);
    }
}
