using Application.IServices;
using Domain.DTO;
using Domain.DTO.Resources;
using Microsoft.AspNetCore.Mvc;
using TodoApi.Models.FisicalResources;
using TodoApi.Models.Shared;

namespace WebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ResourceController : ControllerBase
    {
        private readonly IResourceService _resourceService;

        public ResourceController(IResourceService resourceService)
        {
            _resourceService = resourceService;
        }

        // -------------------------------
        // Get all resources
        // -------------------------------
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ResourceDTO>>> GetAll()
        {
            var resources = await _resourceService.GetAllResourceAsync();
            return Ok(resources);
        }

        // -------------------------------
        // Get resource by ID
        // -------------------------------
        [HttpGet("{resourceId}")]
        public async Task<ActionResult<ResourceDTO>> GetById(string resourceId)
        {
            var resource = await _resourceService.GetResourceByIdAsync(new ResourceID(resourceId));
            if (resource == null)
                return NotFound(new { Message = "Resource not found" });

            return Ok(resource);
        }

        // -------------------------------
        // Create new resource
        // -------------------------------
        [HttpPost("CreateResource")]
        public async Task<ActionResult<ResourceDTO>> CreateResource([FromBody] ResourceDTO dto)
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
                
                // Service layer will handle ID generation if not provided
                var resource = await _resourceService.CreateResourceAsync(dto);

                return Ok(resource);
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
        // Update existing resource
        // -------------------------------
        [HttpPut("UpdateResource/{resourceId}")]
        public async Task<ActionResult<ResourceDTO>> UpdateResource(string resourceId, [FromBody] ResourceDTO dto)
        {
            try
            {
                var existingResourceDto = await _resourceService.GetResourceByIdAsync(new ResourceID(resourceId));
                if (existingResourceDto == null)
                    return NotFound(new { Message = "Resource not found" });

                var updatedResource = await _resourceService.UpdateResourceAsync(existingResourceDto, dto);

                return Ok(updatedResource);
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
        // Partial Update: Description, ConfigTime, Status
        // -------------------------------
        [HttpPatch("UpdatePartial/{resourceId}")]
        public async Task<ActionResult<ResourceDTO>> UpdateResourcePartial(string resourceId, [FromBody] Domain.DTO.Resources.ResourcePartialUpdateDTO dto)
        {
            try
            {
                var resourceId_obj = new ResourceID(resourceId);
                var updatedResource = await _resourceService.UpdateResourcePartialAsync(resourceId_obj, dto);

                return Ok(updatedResource);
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
        // Delete a resource
        // -------------------------------
        [HttpDelete("{resourceId}")]
        public async Task<ActionResult> DeleteResource(string resourceId)
        {
            try
            {
                var resource = await _resourceService.GetResourceByIdAsync(new ResourceID(resourceId));
                if (resource == null)
                    return NotFound(new { Message = "Resource not found" });

                await _resourceService.DeleteResourceAsync(resource);

                return Ok(new { Message = "Resource deleted successfully" });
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
        // Search / filter resources
        // -------------------------------
        [HttpGet("Search")]
        public async Task<ActionResult<IEnumerable<ResourceDTO>>> SearchResources(
            [FromQuery] string? code,
            [FromQuery] string? description,
            [FromQuery] ResourceType? type,
            [FromQuery] ResourceStatus? status)
        {
            try
            {
                var results = await _resourceService.SearchResourcesAsync(code, description, type, status);

                if (results == null || !results.Any())
                    return NotFound(new { Message = "No matching resources found" });

                return Ok(results);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }

        // -------------------------------
        // Remove qualification from resource
        // -------------------------------
        [HttpDelete("{resourceId}/qualifications/{qualificationCode}")]
        public async Task<ActionResult> RemoveQualification(string resourceId, string qualificationCode)
        {
            try
            {
                var resourceIdObj = new ResourceID(resourceId);
                bool ok = await _resourceService.RemoveQualificationAsync(resourceIdObj, qualificationCode);
                
                if (ok)
                    return Ok(new { Message = "Qualification removed successfully" });
                else
                    return BadRequest(new { Message = "Failed to remove qualification" });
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
    }
}




