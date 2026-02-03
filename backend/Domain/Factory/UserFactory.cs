using Domain.DTO.User;
using Domain.Model.Shared;
using Domain.Model.User;

namespace Domain.Factory;

public class UserFactory
{
    public static User Create(UserDTO dto)
    {
        Email email = new Email(dto.Email);
        
        Name name = new Name(dto.Name);
        
        UserRoles role = dto.Role.ToLower() switch
        {
            "administrator" => UserRoles.Administrator,
            "portauthority" => UserRoles.PortAuthor,
            "operator" => UserRoles.Operator,
            "shippingagent" => UserRoles.ShippingAgent,
            "regular" => UserRoles.Regular,
            _ => throw new ArgumentException("Invalid user role")
        };
        
        return new User(email, name, role);
    }
    
    public static User CreatePendingUser(CreateUserRequestDTO dto)
    {
        Email email = new Email(dto.Email);
        Name name = new Name(dto.Name);
        
        return new User(email, name);
    }

    public static User CreateInvitedUser(CreateUserRequestDTO dto, UserRoles role, string auth0UserId)
    {
        Email email = new Email(dto.Email);
        Name name = new Name(dto.Name);
        
        var user = new User(email, name, role, UserStatus.INVITED);
        user.SetExternalId(auth0UserId);
        
        return user;
    }
}
