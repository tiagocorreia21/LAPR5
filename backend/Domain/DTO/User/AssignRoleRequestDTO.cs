namespace Domain.DTO.User;

public class AssignRoleRequestDTO
{
    public string Role { get; set; }
    
    public AssignRoleRequestDTO(string role)
    {
        Role = role;
    }
}
