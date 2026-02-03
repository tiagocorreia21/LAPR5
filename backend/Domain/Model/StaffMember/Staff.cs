using System.ComponentModel.DataAnnotations.Schema;
using Domain.Model.Shared;
using TodoApi.Models.Qualification;
using TodoApi.Models.Shared;
using DDDSample1.Domain.Shared;
using TodoApi.Models.Staff;
using Microsoft.EntityFrameworkCore;

namespace Domain.Model.StaffMember;

// Aggregate root for staff/operating staff
[Index(nameof(MecanographicNumberValue), IsUnique = true)]
[Index(nameof(EmailValue), IsUnique = true)]
[Index(nameof(PhoneValue), IsUnique = true)]
public class Staff : Entity<StaffId>, IAggregateRoot
{
    // Unique constraints - these values must be unique across all staff members
    [Column("MecanographicNumber")]
    public string MecanographicNumberValue { get; private set; } = default!;
    
    [Column("Email")]
    public string EmailValue { get; private set; } = default!;
    
    [Column("Phone")]
    public string PhoneValue { get; private set; } = default!;

    // Value objects wrapping the unique values
    [NotMapped]
    public MecanographicNumber MecanographicNumber => new MecanographicNumber(MecanographicNumberValue);
    
    [NotMapped]
    public Email Email => new Email(EmailValue);
    
    [NotMapped]
    public PhoneNumber Phone => new PhoneNumber(PhoneValue);

    public string ShortName { get; private set; } = string.Empty;
    public List<QualificationId> Qualifications { get; private set; } = new List<QualificationId>();
    public OperationalWeeklyWindow OperationalWindow { get; private set; } = new OperationalWeeklyWindow();
    public StaffStatus Status { get; private set; } = StaffStatus.AVAILABLE;

    // Domain value objects (decoupled from API DTOs)
    public FullName Name { get; private set; } = default!;

    // EF / ORM parameterless ctor
    protected Staff()
    {
    }

    // ctor with explicit id and mecanographic number (factory/tests)
    public Staff(
        StaffId id,
        MecanographicNumber mecanographicNumber,
        PhoneNumber phone,
        string shortName,
        List<QualificationId>? qualifications,
        OperationalWeeklyWindow? operationalWindow,
        FullName name,
        Email email)
    {
        Id = id ?? throw new ArgumentNullException(nameof(id));
        MecanographicNumberValue = mecanographicNumber?.Value ?? throw new ArgumentNullException(nameof(mecanographicNumber));
        PhoneValue = phone?._phoneNumber ?? throw new ArgumentNullException(nameof(phone));
        EmailValue = email?.Value ?? throw new ArgumentNullException(nameof(email));
        ShortName = shortName ?? string.Empty;
        Qualifications = qualifications ?? new List<QualificationId>();
        OperationalWindow = operationalWindow ?? new OperationalWeeklyWindow();
        Status = StaffStatus.AVAILABLE;
        Name = name ?? throw new ArgumentNullException(nameof(name));
    }

    // ctor without id - generates new id and mecanographic number
    public Staff(
        MecanographicNumber mecanographicNumber,
        PhoneNumber phone,
        string shortName,
        List<QualificationId>? qualifications,
        OperationalWeeklyWindow? operationalWindow,
        FullName name,
        Email email)
    {
        Id = new StaffId();
        MecanographicNumberValue = mecanographicNumber?.Value ?? throw new ArgumentNullException(nameof(mecanographicNumber));
        PhoneValue = phone?._phoneNumber ?? throw new ArgumentNullException(nameof(phone));
        EmailValue = email?.Value ?? throw new ArgumentNullException(nameof(email));
        ShortName = shortName ?? string.Empty;
        Qualifications = qualifications ?? new List<QualificationId>();
        OperationalWindow = operationalWindow ?? new OperationalWeeklyWindow();
        Status = StaffStatus.AVAILABLE;
        Name = name ?? throw new ArgumentNullException(nameof(name));
    }

    public void UpdatePhone(string phone)
    {
        if (string.IsNullOrWhiteSpace(phone)) 
            throw new ArgumentException("phone cannot be empty", nameof(phone));
        
        var phoneNumber = new PhoneNumber(phone);
        PhoneValue = phoneNumber._phoneNumber;
    }

    public void UpdateEmail(string email)
    {
        var emailObj = new Email(email);
        EmailValue = emailObj.Value;
    }

    public void UpdateMecanographicNumber(string mecanographicNumber)
    {
        if (string.IsNullOrWhiteSpace(mecanographicNumber))
            throw new ArgumentException("mecanographic number cannot be empty", nameof(mecanographicNumber));
        
        var mecNumber = new MecanographicNumber(mecanographicNumber);
        MecanographicNumberValue = mecNumber.Value;
    }

    // Qualifications are managed as a collection
    public void AddQualification(QualificationId qualificationId)
    {
        if (qualificationId is null) throw new ArgumentNullException(nameof(qualificationId));
        Qualifications.Add(qualificationId);
    }

    public void RemoveQualification(QualificationId qualificationId)
    {
        if (qualificationId is null) throw new ArgumentNullException(nameof(qualificationId));
        Qualifications.Remove(qualificationId);
    }

    public void UpdateFullName(string fullName)
    {
        if (string.IsNullOrWhiteSpace(fullName))
            throw new ArgumentException("fullName cannot be empty", nameof(fullName));
        Name = new FullName(fullName);
    }

    public void UpdateStatus(StaffStatus status)
    {
        Status = status;
    }

    public void Inactivate()
    {
        Status = StaffStatus.UNAVAILABLE;
    }
}