namespace Domain.DTO.User;

public class CreateUserRequestDTO
{
    public string Name { get; set; }
    public string Email { get; set; }
    
    public string Role { get; set; } // e.g., "ADMIN", "PORT_AUTHORITY", "LOGISTICS_OPERATOR", "SHIPPING_AGENT"
    
    public CreateUserRequestDTO(string name, string email, string role = "LOGISTICS_OPERATOR")
    {
        Name = name;
        Email = email;
        Role = role;
    }
}
