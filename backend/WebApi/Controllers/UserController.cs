using Application.IServices;
using Domain.DTO.User;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly IUserService _service;
    
    public UserController(IUserService service)
    {
        _service = service;
    }
    
    [HttpGet]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _service.GetAllUsersAsync();
        return new OkObjectResult(users);
    }
    
    [HttpGet("{id}")]
    public UserDTO GetUserById(long id)
    {
        try
        {
            var user = _service.GetUserDtoById(id);
            return user;
        }
        catch (Exception e)
        {
            throw new ArgumentException(e.Message);
        }
    }

    [HttpPost]
    public IActionResult CreateUser([FromBody] UserDTO createUserDto)
    {
        try
        {
            var createdUser = _service.CreateUserAsync(createUserDto);
            return new OkObjectResult(createdUser);
        }
        catch (Exception e)
        {
            return new BadRequestObjectResult(e.Message);
        }
    }
    
    [HttpPut("{id}")]
    public Task<UserDTO> UpdateUserRole(long id, [FromBody] string role) 
    {
        try
        {
            var updatedUser = _service.UpdateRole(id, role);
            return Task.FromResult(updatedUser);
        }
        catch (Exception e)
        {
            throw new ArgumentException(e.Message);
        }
    }
}
