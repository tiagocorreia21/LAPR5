namespace Domain.DTO.User;

public class UserResponseDTO
{
    public long Id { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string Role { get; set; }
    public string Status { get; set; }
    public string ExternalId { get; set; }
    
    public UserResponseDTO(long id, string name, string email, string role, string status, string externalId = null)
    {
        Id = id;
        Name = name;
        Email = email;
        Role = role;
        Status = status;
        ExternalId = externalId;
    }
}
