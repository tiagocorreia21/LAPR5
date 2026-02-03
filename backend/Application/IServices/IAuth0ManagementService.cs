namespace Application.IServices;

public interface IAuth0ManagementService
{
    /// <summary>
    /// Creates a new user in Auth0 without a password
    /// </summary>
    Task<string> CreateUserInAuth0(string email, string name);
    
    /// <summary>
    /// Sends a verification email to a new user using Auth0's verification email job.
    /// This is the FIRST step of the invitation flow.
    /// After the user verifies their email, an Auth0 Action (Post Email Verification) should
    /// trigger a password setup email.
    /// </summary>
    Task SendVerificationEmailAsync(string auth0UserId);
    
    /// <summary>
    /// Creates a password-change ticket for a user.
    /// This should be called AFTER email verification, typically by an Auth0 Action.
    /// Returns the ticket URL that can be used to send a password setup email.
    /// 
    /// NOTE: This method is NOT used during the initial invitation flow.
    /// </summary>
    Task<string> CreatePasswordChangeTicketAsync(string auth0UserId);
    
    /// <summary>
    /// Assigns an Auth0 role to a user
    /// </summary>
    Task AssignRoleToUser(string auth0UserId, string auth0RoleId);
    
    /// <summary>
    /// Retrieves the Auth0 role ID by role name
    /// </summary>
    Task<string> GetAuth0RoleIdByName(string roleName);
    
    /// <summary>
    /// Gets all users from Auth0
    /// </summary>
    Task<List<Auth0UserDTO>> GetAllAuth0Users();
    
    /// <summary>
    /// Gets roles assigned to a specific Auth0 user
    /// </summary>
    Task<List<string>> GetUserRoles(string auth0UserId);
    
    /// <summary>
    /// Removes a role from an Auth0 user
    /// </summary>
    Task RemoveRoleFromUser(string auth0UserId, string auth0RoleId);
    
    /// <summary>
    /// Updates user roles (removes old roles and assigns new ones)
    /// </summary>
    Task UpdateUserRoles(string auth0UserId, List<string> newRoleNames);
}

public class Auth0UserDTO
{
    public string UserId { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool EmailVerified { get; set; }
    public List<string> Roles { get; set; } = new();
    public DateTime? LastLogin { get; set; }
    public DateTime CreatedAt { get; set; }
}
