namespace Domain.DTO.User;

public class UserDTO
{
    public string Name { get; set; }
    public string Email { get; set; }
    public string Role { get; set; }
    
    public UserDTO(string name, string email, string role)
    {
        Name = name;
        Email = email;
        Role = role;
    }
    
}
