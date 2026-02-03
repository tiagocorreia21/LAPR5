using DDDSample1.Domain.Shared;
using Domain.Model.Shared;
using TodoApi.Models;

namespace Domain.Model.User;

public class User : Entity<UserID>, IAggregateRoot
{
    public long Id { get; private set; }
    public Email Email { get; private set; }
    public Name Name { get; private set; }
    public UserRoles Role { get; private set; }
    public UserStatus Status { get; private set; }
    public string? ExternalId { get; private set; }

    private User()
    {
    }

    public User(Email email, Name name)
    {
        Email = email;
        Name = name;
        Status = UserStatus.PENDING;
        Role = UserRoles.Regular;
    }

    public User(Email email, Name name, UserRoles role)
    {
        Email = email;
        Name = name;
        Role = role;
        Status = UserStatus.ACTIVE;
    }

    public User(Email email, Name name, UserRoles role, UserStatus status)
    {
        Email = email;
        Name = name;
        Role = role;
        Status = status;
    }

    public void UpdateFullName(Name fullName)
    {
        Name = fullName;
    }

    public void UpdateEmail(Email email)
    {
        Email = email;
    }
    
    public void UpdateRole(UserRoles newRole)
    {
        Role = newRole;
        if (Status == UserStatus.PENDING)
        {
            Status = UserStatus.READY_TO_INVITE;
        }
    }
    
    public void UpdateStatus(UserStatus newStatus)
    {
        Status = newStatus;
    }
    
    public void SetExternalId(string externalId)
    {
        if (string.IsNullOrWhiteSpace(externalId))
        {
            throw new ArgumentException("External ID cannot be empty");
        }
        ExternalId = externalId;
    }
    
    public void Activate()
    {
        if (Status != UserStatus.INVITED)
        {
            throw new InvalidOperationException("User must be invited before activation");
        }
        Status = UserStatus.ACTIVE;
    }
}