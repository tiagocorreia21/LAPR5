using Domain.DTO.User;
using Domain.Model.User;

namespace Domain.Mapper;

public class UserMapper
{
    public static UserDTO DomainToDto(User user)
    {

        string name = user.Name.NameString;
        string email = user.Email.Value;
        string role = user.Role.ToString();

        return new UserDTO(name, email, role);
    }
    
    public static UserResponseDTO DomainToResponseDto(User user)
    {
        return new UserResponseDTO(
            user.Id,
            user.Name.NameString,
            user.Email.Value,
            user.Role.ToString(),
            user.Status.ToString(),
            user.ExternalId
        );
    }
}