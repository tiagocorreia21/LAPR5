using Application.IServices;
using Domain.DTO.User;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[ApiController]
[Route("api/system-users")]
[Authorize] // Requires authentication
public class SystemUsersController : ControllerBase
{
    private readonly ISystemUserService _systemUserService;
    private readonly IAuth0ManagementService _auth0ManagementService;

    public SystemUsersController(
        ISystemUserService systemUserService,
        IAuth0ManagementService auth0ManagementService)
    {
        _systemUserService = systemUserService;
        _auth0ManagementService = auth0ManagementService;
    }

    /// <summary>
    /// Create a new system user and send invitation (Admin only)
    /// This endpoint creates the user in Auth0, assigns the role, sends invitation email, and stores domain record
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserRequestDTO dto)
    {
        try
        {
            var user = await _systemUserService.CreateAndInviteUser(dto);
            return Ok(new
            {
                user,
                message = "User created successfully and verification email sent"
            });
        }
        catch (InvalidOperationException ex)
        {
            // Business rule violation (e.g., duplicate email)
            return BadRequest(new { message = ex.Message, error = "DuplicateEmail" });
        }
        catch (ArgumentException ex)
        {
            // Invalid input (e.g., invalid role, missing fields)
            return BadRequest(new { message = ex.Message, error = "InvalidInput" });
        }
        catch (HttpRequestException ex)
        {
            // Auth0 API error - log and return detailed error
            Console.WriteLine($"❌ Auth0 API ERROR: {ex.Message}");
            if (ex.InnerException != null)
            {
                Console.WriteLine($"   Inner Exception: {ex.InnerException.Message}");
            }
            return StatusCode(502, new { 
                message = "Failed to communicate with Auth0", 
                details = ex.Message,
                error = "Auth0Error",
                hint = "Check Auth0 Management API credentials (Domain, ClientId, ClientSecret)"
            });
        }
        catch (Exception ex)
        {
            // Unexpected error - log full details server-side
            Console.WriteLine($"❌ ERROR creating user:");
            Console.WriteLine($"   Type: {ex.GetType().Name}");
            Console.WriteLine($"   Message: {ex.Message}");
            Console.WriteLine($"   StackTrace: {ex.StackTrace}");
            if (ex.InnerException != null)
            {
                Console.WriteLine($"   Inner Exception: {ex.InnerException.Message}");
            }
            
            return StatusCode(500, new { 
                message = "An unexpected error occurred while creating the user", 
                details = ex.Message,
                type = ex.GetType().Name,
                error = "InternalError"
            });
        }
    }

    /// <summary>
    /// Assign or update role for a system user (Admin only)
    /// </summary>
    [HttpPut("{id}/role")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AssignRole(long id, [FromBody] AssignRoleRequestDTO dto)
    {
        try
        {
            var user = await _systemUserService.AssignRole(id, dto);
            return Ok(user);
        }
        catch (ArgumentException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while assigning the role", details = ex.Message });
        }
    }

    /// <summary>
    /// Send invitation to a system user (Admin only)
    /// </summary>
    [HttpPost("{id}/invite")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> SendInvitation(long id)
    {
        try
        {
            var user = await _systemUserService.SendInvitation(id);
            return Ok(user);
        }
        catch (ArgumentException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while sending the invitation", details = ex.Message });
        }
    }

    /// <summary>
    /// Get all system users (Admin only)
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> GetAllUsers()
    {
        try
        {
            var users = await _systemUserService.GetAllUsers();
            return Ok(users);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving users", details = ex.Message });
        }
    }

    /// <summary>
    /// Get a specific system user by ID (Admin only)
    /// </summary>
    [HttpGet("{id}")]
    [Authorize(Roles = "Administrator")]
    public IActionResult GetUserById(long id)
    {
        try
        {
            var user = _systemUserService.GetUserById(id);
            return Ok(user);
        }
        catch (ArgumentException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving the user", details = ex.Message });
        }
    }

    /// <summary>
    /// Get all Auth0 users with their roles (Admin only)
    /// </summary>
    [HttpGet("auth0")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> GetAllAuth0Users()
    {
        try
        {
            var users = await _auth0ManagementService.GetAllAuth0Users();
            return Ok(users);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving Auth0 users", details = ex.Message });
        }
    }

    /// <summary>
    /// Update Auth0 user roles (Admin only)
    /// </summary>
    [HttpPut("auth0/{userId}/roles")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateAuth0UserRoles(string userId, [FromBody] UpdateRolesRequestDTO dto)
    {
        try
        {
            await _auth0ManagementService.UpdateUserRoles(userId, dto.Roles);
            return Ok(new { message = "User roles updated successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while updating user roles", details = ex.Message });
        }
    }
}

public class UpdateRolesRequestDTO
{
    public List<string> Roles { get; set; } = new();
}

