using Microsoft.AspNetCore.Mvc;
using Application.IServices;
using Domain.DTO.ShippingAgent;

namespace WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShippingAgentOrganizationController : ControllerBase
{
    private readonly IShippingAgentOrganizationService _service;
    
    public ShippingAgentOrganizationController(IShippingAgentOrganizationService shippingAgentOrganizationService)
    {
        _service = shippingAgentOrganizationService;
    }
    
    [HttpGet]
    public ActionResult<IEnumerable<ShippingAgentOrganizationDTO>> GetAllShippingAgentOrganizations()
    {
        return Ok(_service.GetAllShippingAgentOrganizations());
    }

    [HttpPost]
    public ActionResult<ShippingAgentOrganizationDTO> RegisterShippingAgentOrganization([FromBody] ShippingAgentOrganizationDTO dto)
    {
        try
        {
            _service.RegisterShippingAgentOrganization(dto);
            return Ok();
        }
        catch (ArgumentException ae)
        {
            // when validation of fields of request fails
            return BadRequest(ae.Message);
        }
        catch (Exception e)
        {
            // generic 500 - internal server error
            return Problem(detail: e.Message, statusCode: 500);
        }
    }
    
}
