using Application.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Domain.Model.Vessel;
using Domain.DTO;
using DDDSample1.Domain.Shared;
using TodoApi.Models.Shared;

namespace WebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]

    public class VesselTypeController : ControllerBase
    {
        private readonly IVesselTypeService _vesselTypeService;

        public VesselTypeController(IVesselTypeService vesselTypeService)
        {
            _vesselTypeService = vesselTypeService;
        }

        // -------------------------------
        // Get all vessel types
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VesselTypeDto>>> GetAll()
        {
            var vesselTypes = await _vesselTypeService.GetAllVesselTypesAsync();
            return Ok(vesselTypes);
        }

        // -------------------------------
        // Get vessel type by ID
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpGet("{vesselTypeId}")]
        public async Task<ActionResult<VesselTypeDto>> GetById(Guid vesselTypeId)
        {
            var vesselType = await _vesselTypeService.GetVesselTypeByIdAsync(new VesselTypeID(vesselTypeId));
            if (vesselType == null)
                return NotFound(new { Message = "Vessel type not found" });

            return Ok(vesselType);
        }

        // -------------------------------
        // Get vessel type by name
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpGet("name/{name}")]
        public async Task<ActionResult<VesselTypeDto>> GetByName(string name)
        {
            try
            {
                var vesselType = await _vesselTypeService.GetVesselTypeByNameAsync(name);
                if (vesselType == null)
                    return NotFound(new { Message = "Vessel type not found" });

                return Ok(vesselType);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Error retrieving vessel type: {ex.Message}" });
            }
        }

        // -------------------------------
        // Create new vessel type
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpPost("CreateVesselType")]
        public async Task<ActionResult<VesselTypeDto>> CreateVesselType([FromBody] VesselTypeDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = string.Join("; ", ModelState.Values
                        .SelectMany(x => x.Errors)
                        .Select(x => x.ErrorMessage));
                    return BadRequest(new { Message = errors });
                }

                var vesselTypeId = new VesselTypeID(Guid.NewGuid());
                dto.UniqueIdentifier = vesselTypeId.AsString();

                var vesselType = await _vesselTypeService.CreateVesselTypeAsync(dto);
                
                return Ok(vesselType);
            }
            catch (BusinessRuleValidationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
            catch (ArgumentException e)
            {
                return BadRequest(new { Message = e.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }

        // -------------------------------
        // Update existing vessel type
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpPut("UpdateVesselType/{vesselTypeId}")]
        public async Task<ActionResult<VesselTypeDto>> UpdateVesselType(Guid vesselTypeId, [FromBody] VesselTypeEditDto dto)
        {
            try
            {
                var vesselType = await _vesselTypeService.GetVesselTypeByIdAsync(new VesselTypeID(vesselTypeId));
                if (vesselType == null)
                    return NotFound(new { Message = "Vessel type not found" });

                var updatedVesselType = await _vesselTypeService.UpdateVesselTypeAsync(vesselType, dto);
                
                return Ok(updatedVesselType);
            }
            catch (BusinessRuleValidationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
            catch (ArgumentException e)
            {
                return BadRequest(new { Message = e.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }

        // -------------------------------
        // Delete a vessel type
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpDelete("{vesselTypeId}")]
        public async Task<ActionResult> DeleteVesselType(Guid vesselTypeId)
        {
            try
            {
                var vesselType = await _vesselTypeService.GetVesselTypeByIdAsync(new VesselTypeID(vesselTypeId));
                if (vesselType == null)
                    return NotFound(new { Message = "Vessel type not found" });

                await _vesselTypeService.DeleteVesselTypeAsync(vesselType);


                return Ok(new { Message = "Vessel type deleted successfully" });
            }
            catch (BusinessRuleValidationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }

        // -------------------------------
        // Search / filter vessel types
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpGet("Search")]
        public async Task<ActionResult<IEnumerable<VesselTypeDto>>> SearchVesselTypes(
            [FromQuery] string? name,
            [FromQuery] string? category)
        {
            try
            {
                var results = await _vesselTypeService.SearchVesselTypesAsync(name, category);

                if (results == null || !results.Any())
                    return NotFound(new { Message = "No matching vessel types found" });

                return Ok(results);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }
    }
}