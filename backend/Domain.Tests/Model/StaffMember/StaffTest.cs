using Domain.Model.Shared;
using Domain.Model.StaffMember;
using JetBrains.Annotations;
using TodoApi.Models.Qualification;
using TodoApi.Models.Staff;

namespace Domain.Tests.Model.StaffMember;

[TestSubject(typeof(Staff))]
public class StaffTest
{
    [Fact]
    public void Constructor_WithId_ShouldCreateStaffSuccessfully()
    {
        var id = new StaffId();
        var mecNumber = new MecanographicNumber("STF001");
        var phone = new PhoneNumber("912345678");
        var name = new FullName("John Doe");
        var email = new Email("john.doe@example.com");

        var staff = new Staff(id, mecNumber, phone, "JD", null, null, name, email);

        Assert.Equal(id, staff.Id);
        Assert.Equal(mecNumber.AsString(), staff.MecanographicNumber.AsString());
        Assert.Equal(phone._phoneNumber, staff.Phone._phoneNumber);
        Assert.Equal("JD", staff.ShortName);
        Assert.Equal(name.fullName, staff.Name.fullName);
        Assert.Equal(email.Value, staff.Email.Value);
        Assert.Equal(StaffStatus.AVAILABLE, staff.Status);
    }

    [Fact]
    public void Constructor_WithoutId_ShouldGenerateMecanographicNumber()
    {
        var mecNumber = new MecanographicNumber("STF002");
        var phone = new PhoneNumber("912345678");
        var name = new FullName("John Doe");
        var email = new Email("john.doe@example.com");

        var staff = new Staff(mecNumber, phone, "JD", null, null, name, email);

        Assert.NotNull(staff.Id);
        Assert.Equal(StaffStatus.AVAILABLE, staff.Status);
    }

    [Fact]
    public void UpdatePhone_WithValidPhone_ShouldUpdateSuccessfully()
    {
        var staff = CreateDefaultStaff();

        staff.UpdatePhone("923456789");

        Assert.Equal("923456789", staff.Phone._phoneNumber);
    }

    [Fact]
    public void UpdatePhone_WithEmptyPhone_ShouldThrowException()
    {
        var staff = CreateDefaultStaff();

        Assert.Throws<ArgumentException>(() => staff.UpdatePhone(""));
    }

    [Fact]
    public void UpdateEmail_WithValidEmail_ShouldUpdateSuccessfully()
    {
        var staff = CreateDefaultStaff();

        staff.UpdateEmail("new.email@example.com");

        Assert.Equal("new.email@example.com", staff.Email.Value);
    }

    [Fact]
    public void AddQualification_WithValidId_ShouldAddToList()
    {
        var staff = CreateDefaultStaff();
        var qualificationId = new QualificationId(Guid.NewGuid());

        staff.AddQualification(qualificationId);

        Assert.Contains(qualificationId, staff.Qualifications);
    }

    [Fact]
    public void AddQualification_WithNull_ShouldThrowException()
    {
        var staff = CreateDefaultStaff();

        Assert.Throws<ArgumentNullException>(() => staff.AddQualification(null!));
    }

    [Fact]
    public void RemoveQualification_WithExistingId_ShouldRemoveFromList()
    {
        var staff = CreateDefaultStaff();
        var qualificationId = new QualificationId(Guid.NewGuid());
        staff.AddQualification(qualificationId);

        staff.RemoveQualification(qualificationId);

        Assert.DoesNotContain(qualificationId, staff.Qualifications);
    }

    [Fact]
    public void UpdateFullName_WithValidName_ShouldUpdateSuccessfully()
    {
        var staff = CreateDefaultStaff();

        staff.UpdateFullName("Jane Smith");

        Assert.Equal("Jane Smith", staff.Name.fullName);
    }

    [Fact]
    public void UpdateFullName_WithEmptyName_ShouldThrowException()
    {
        var staff = CreateDefaultStaff();

        Assert.Throws<ArgumentException>(() => staff.UpdateFullName(""));
    }

    [Fact]
    public void UpdateStatus_ShouldChangeStatus()
    {
        var staff = CreateDefaultStaff();

        staff.UpdateStatus(StaffStatus.UNAVAILABLE);

        Assert.Equal(StaffStatus.UNAVAILABLE, staff.Status);
    }

    [Fact]
    public void Inactivate_ShouldSetStatusToUnavailable()
    {
        var staff = CreateDefaultStaff();

        staff.Inactivate();

        Assert.Equal(StaffStatus.UNAVAILABLE, staff.Status);
    }

    private Staff CreateDefaultStaff()
    {
        return new Staff(
            new MecanographicNumber("STF003"),
            new PhoneNumber("912345678"),
            "JD",
            null,
            null,
            new FullName("John Doe"),
            new Email("john.doe@example.com")
        );
    }
}