using Domain.DTO.User;

namespace Application.IServices;

public interface ISystemUserService
{
    Task<UserResponseDTO> CreatePendingUser(CreateUserRequestDTO dto);
    Task<UserResponseDTO> AssignRole(long userId, AssignRoleRequestDTO dto);
    Task<UserResponseDTO> SendInvitation(long userId);
    Task<UserResponseDTO> CreateAndInviteUser(CreateUserRequestDTO dto);
    Task<UserResponseDTO> ActivateUser(string externalId);
    Task<IEnumerable<UserResponseDTO>> GetAllUsers();
    UserResponseDTO GetUserById(long userId);
}
