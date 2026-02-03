using Domain.DTO.User;
using Domain.Model.User;

namespace Application.IServices;

public interface IUserService
{
    UserDTO CreateUserAsync(UserDTO createUserDto);
    
    Task<IEnumerable<User>> GetAllUsersAsync();

    public UserDTO UpdateRole(long id, string newRole);
    
    public UserDTO GetUserDtoById(long id);
}