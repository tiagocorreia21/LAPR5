using Application.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace WebApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly ISystemUserService _systemUserService;

    public AuthController(ISystemUserService systemUserService)
    {
        _systemUserService = systemUserService;
    }

    /// <summary>
    /// Activate user account after clicking invitation link and logging in
    /// </summary>
    [HttpPost("activate")]
    [Authorize]
    public async Task<IActionResult> ActivateAccount()
    {
        try
        {
            // Get Auth0 sub from JWT claims
            var externalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                          ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(externalId))
            {
                return Unauthorized(new { message = "Could not identify user from authentication token" });
            }

            var user = await _systemUserService.ActivateUser(externalId);
            return Ok(new 
            { 
                message = "Account activated successfully",
                user = user
            });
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
            return StatusCode(500, new { message = "An error occurred during activation", details = ex.Message });
        }
    }

    /// <summary>
    /// Get current user information
    /// </summary>
    [HttpGet("me")]
    [Authorize]
    public IActionResult GetCurrentUser()
    {
        try
        {
            var externalId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                          ?? User.FindFirst("sub")?.Value;
            var email = User.FindFirst(ClaimTypes.Email)?.Value 
                     ?? User.FindFirst("email")?.Value;
            var name = User.FindFirst(ClaimTypes.Name)?.Value 
                    ?? User.FindFirst("name")?.Value;

            return Ok(new
            {
                externalId = externalId,
                email = email,
                name = name,
                claims = User.Claims.Select(c => new { c.Type, c.Value })
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred", details = ex.Message });
        }
    }
}

