using Application.IServices;
using Domain.DTO.User;
using Domain.Factory;
using Domain.IRepository;
using Domain.Mapper;
using Domain.Model.User;

namespace Application.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    
    public UserService(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }
    
    public UserDTO CreateUserAsync(UserDTO dto)
    {
        User newUser = UserFactory.Create(dto);

        _userRepository.Add(newUser);

        return dto;
    }
    
    public Task<IEnumerable<User>> GetAllUsersAsync()
    {
        return _userRepository.GetAllAsync();
    }
    
    public UserDTO UpdateRole(long id, string newRole)
    {
        DoesUserExist(id);
        
        User user = GetUserById(id);
        
        user.UpdateRole(Enum.Parse<UserRoles>(newRole));

        User updatedUser = _userRepository.UpdateUser(id, user);
        
        return UserMapper.DomainToDto(updatedUser);
    }
    
    public UserDTO GetUserDtoById(long id)
    {
        DoesUserExist(id);
        
        User user = GetUserById(id);
        
        return UserMapper.DomainToDto(user);
    }

    private void DoesUserExist(long id)
    {
        if (!_userRepository.ExistsById(id))
        {
            throw new ArgumentException("User not found");
        }
    }
    
    private User GetUserById(long id)
    {
        return _userRepository.GetById(id);
    }
}
