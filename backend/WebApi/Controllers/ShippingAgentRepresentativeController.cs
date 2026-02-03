using Application.IServices;
using Domain.DTO.ShippingAgent;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ShippingAgentRepresentativeController : ControllerBase
{
    private readonly IShippingAgentRepresentativeService _service;

    public ShippingAgentRepresentativeController(IShippingAgentRepresentativeService service)
    {
        _service = service;
    }
    
    [HttpGet] // GET: api/ShippingAgentRepresentative
    public ActionResult<IEnumerable<ShippingAgentRepresentativeDTO>> GetShippingAgentRepresentatives()
    {
        return Ok(_service.GetAllSar());
    }
    
    [HttpGet("{id}")] // GET: api/ShippingAgentRepresentative/5
    public ActionResult<ShippingAgentRepresentativeDTO> GetById(long id)
    {
        try
        {
            var result = _service.GetSarById(id);
            return Ok(result);
        }
        catch (ArgumentException ae)
        {
            return NotFound(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
    
    [HttpGet("organization/{organizationId}")] // GET: api/ShippingAgentRepresentative/organization/5
    public ActionResult<IEnumerable<ShippingAgentRepresentativeDTO>> GetByOrganization(long organizationId)
    {
        try
        {
            var result = _service.GetSarByOrganizationId(organizationId);
            return Ok(result);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
    
    [HttpPost] // POST: api/ShippingAgentRepresentative
    public ActionResult<ShippingAgentRepresentativeDTO> RegisterShippingAgentRepresentative([FromBody] ShippingAgentRepresentativeDTO dto)
    {
        try
        {
            _service.RegisterSar(dto);
            return Ok();
        }
        catch (ArgumentException ae)
        {
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }

    [HttpPut("deactivate/{id}")] // PUT api/ShippingAgentRepresentative/deactivate
    public ActionResult DeactivateSar(long id)
    {
        try
        {
            _service.DeactivateSar(id);
            return Ok();
        }
        catch (ArgumentException ae)
        {
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
    
    [HttpPut("activate/{id}")] // PUT api/ShippingAgentRepresentative/activate
    public ActionResult ActivateSar(long id)
    {
        try
        {
            _service.ActivateSar(id);
            return Ok();
        }
        catch (ArgumentException ae)
        {
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
    
    [HttpPut("updateName/{id}")] // PUT api/ShippingAgentRepresentative/updateName
    public ActionResult<ShippingAgentRepresentativeDTO> UpdateName(long id, [FromBody] string newName)
    {
        try
        {
            var updatedSar = _service.UpdateName(id, newName);
            return Ok(updatedSar);
        }
        catch (ArgumentException ae)
        {
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }

    [HttpPut("updateEmail/{id}")] // PUT api/ShippingAgentRepresentative/updateEmail
    public ActionResult<ShippingAgentRepresentativeDTO> UpdateEmail(long id, [FromBody] string newEmail)
    {
        try
        {
            var updatedSar = _service.UpdateEmail(id, newEmail);
            return Ok(updatedSar);
        }
        catch (ArgumentException ae)
        {
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
    
    [HttpPut("updatePhoneNumber/{id}")] // PUT api/ShippingAgentRepresentative/updatePhoneNumber
    public ActionResult<ShippingAgentRepresentativeDTO> UpdatePhoneNumber(long id, [FromBody] string newPhoneNumber) 
    {
        try
        {
            var updatedSar = _service.UpdatePhoneNumber(id, newPhoneNumber);
            return Ok(updatedSar);
        }
        catch (ArgumentException ae)
        {
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
    
    [HttpPut("updateCitizenId/{id}")] // PUT api/ShippingAgentRepresentative/updateCitizenId
    public ActionResult<ShippingAgentRepresentativeDTO> UpdateCitizenId(long id, [FromBody] string newCitizenId) 
    {
        try
        {
            var updatedSar = _service.UpdateCitizenId(id, newCitizenId);
            return Ok(updatedSar);
        }
        catch (ArgumentException ae)
        {
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }

    [HttpPut("update/{id}")] // PUT api/ShippingAgentRepresentative/update
    public ActionResult<ShippingAgentRepresentativeDTO> UpdateRepresentative(long id,
        [FromBody] ShippingAgentRepresentativeDTO dto)
    {
        try
        {
            var updatedSar = _service.UpdateShippingAgentRepresentative(id, dto);
            return Ok(updatedSar);
        }
        catch (ArgumentException ae)
        {
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
    
    [HttpGet("byEmail")] // GET: api/ShippingAgentRepresentative/byEmail?email=example@email.com
    public ActionResult<ShippingAgentRepresentativeDTO> GetByEmail([FromQuery] string email)
    {
        try
        {
            var result = _service.GetSarByEmail(email);
            return Ok(result);
        }
        catch (ArgumentException ae)
        {
            return NotFound(ae.Message);
        }
        catch (Exception e)
        {
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
}
