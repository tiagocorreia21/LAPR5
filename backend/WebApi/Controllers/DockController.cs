using Application.IServices;
using Microsoft.AspNetCore.Mvc;
using Domain.Model.Dock;
using Domain.DTO.Dock;
using Domain.Model.Storage;
using Domain.DTO.Storage;
using TodoApi.Models.Shared;

namespace WebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DockController : ControllerBase
    {
        private readonly IDockService _dockService;
        private readonly IStorageAreaService _storageAreaService;

        public DockController(IDockService dockService, IStorageAreaService storageAreaService)
        {
            _dockService = dockService;
            _storageAreaService = storageAreaService;
        }

        // -------------------------------
        // Get all docks
        // -------------------------------
        //[Authorize(Roles = "officer,admin")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<DockDto>>> GetAll()
        {
            var docks = await _dockService.GetAllDocksAsync();
            return Ok(docks);
        }

        // -------------------------------
        // Get dock by ID
        // -------------------------------
        //[Authorize(Roles = "officer,admin")]
        [HttpGet("{dockId}")]
        public async Task<ActionResult<DockDto>> GetById(string dockId)
        {
            var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
            if (dock == null)
                return NotFound(new { Message = "Dock not found" });

            return Ok(dock);
        }

        // -------------------------------
        // Create new dock
        // -------------------------------
        //[Authorize(Roles = "officer,admin")]
        [HttpPost("CreateDock")]
        public async Task<ActionResult<DockDto>> CreateDock([FromBody] DockDto dto)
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

                // Generate unique identifier for dock using GUID if not provided
                if (string.IsNullOrEmpty(dto.Id))
                {
                    dto.Id = Guid.NewGuid().ToString();
                }

                var dock = await _dockService.CreateDockAsync(dto);

                // TODO: Logging will be added when logging service is available.

                return Ok(dock);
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
        // Update existing dock
        // -------------------------------
       // [Authorize(Roles = "officer,admin")]
        [HttpPut("UpdateDock/{dockId}")]
        public async Task<ActionResult<DockDto>> UpdateDock(string dockId, [FromBody] DockEditDto dto)
        {
            try
            {
                var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
                if (dock == null)
                    return NotFound(new { Message = "Dock not found" });

                var updatedDock = await _dockService.UpdateDockAsync(dock, dto);

                // TODO: Logging will be added when logging service is available.

                return Ok(updatedDock);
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
        // Delete a dock
        // -------------------------------
        //[Authorize(Roles = "officer,admin")]
        [HttpDelete("{dockId}")]
        public async Task<ActionResult> DeleteDock(string dockId)
        {
            try
            {
                var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
                if (dock == null)
                    return NotFound(new { Message = "Dock not found" });

                await _dockService.DeleteDockAsync(dock);

                // TODO: Logging will be added when logging service is available.

                return Ok(new { Message = "Dock deleted successfully" });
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
        // Search / filter docks
        // -------------------------------
        //[Authorize(Roles = "officer,admin")]
        [HttpGet("Search")]
        public async Task<ActionResult<IEnumerable<DockDto>>> SearchDocks(
            [FromQuery] string? name,
            [FromQuery] string? vesselType,
            [FromQuery] string? location)
        {
            try
            {
                var results = await _dockService.SearchDocksAsync(name, vesselType, location);

                if (results == null || !results.Any())
                    return NotFound(new { Message = "No matching docks found" });

                return Ok(results);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }

        // -------------------------------
        // Add resource to dock
        // -------------------------------
        [HttpPost("{dockId}/resources/{resourceId}")]
        public async Task<ActionResult<DockDto>> AddResourceToDock(string dockId, string resourceId)
        {
            try
            {
                var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
                if (dock == null)
                    return NotFound(new { Message = "Dock not found" });

                // Create a DTO with the new resource added
                var editDto = new DockEditDto(
                    null, null, null, null, null, null, null,
                    dock.ResourceIds?.Append(resourceId).ToList() ?? new List<string> { resourceId },
                    null, null, null
                );

                var updatedDock = await _dockService.UpdateDockAsync(dock, editDto);
                return Ok(updatedDock);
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
        // Remove resource from dock
        // -------------------------------
        [HttpDelete("{dockId}/resources/{resourceId}")]
        public async Task<ActionResult<DockDto>> RemoveResourceFromDock(string dockId, string resourceId)
        {
            try
            {
                var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
                if (dock == null)
                    return NotFound(new { Message = "Dock not found" });

                if (dock.ResourceIds == null || !dock.ResourceIds.Contains(resourceId))
                    return BadRequest(new { Message = "Resource not assigned to this dock" });

                // Create a DTO with the resource removed
                var editDto = new DockEditDto(
                    null, null, null, null, null, null, null,
                    dock.ResourceIds.Where(id => id != resourceId).ToList(),
                    null, null, null
                );

                var updatedDock = await _dockService.UpdateDockAsync(dock, editDto);
                return Ok(updatedDock);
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
        // Add storage area to dock
        // -------------------------------
        [HttpPost("{dockId}/storage-areas/{storageAreaId}")]
        public async Task<ActionResult<DockDto>> AddStorageAreaToDock(string dockId, string storageAreaId)
        {
            try
            {
                var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
                if (dock == null)
                    return NotFound(new { Message = "Dock not found" });

                var storageArea = await _storageAreaService.GetStorageAreaByIdAsync(new StorageAreaID(storageAreaId));
                if (storageArea == null)
                    return NotFound(new { Message = "Storage area not found" });

                // Add storage area ID to the dock's storage area list
                var storageAreaIds = dock.StorageAreaIds?.ToList() ?? new List<string>();
                if (!storageAreaIds.Contains(storageAreaId))
                {
                    storageAreaIds.Add(storageAreaId);
                }

                // Create a DTO with the new storage area added
                var dockEditDto = new DockEditDto(
                    null, null, null, null, null, null, null,
                    null, null, null, storageAreaIds
                );

                // Update dock
                var updatedDock = await _dockService.UpdateDockAsync(dock, dockEditDto);

                // Also update the storage area's served docks list (bidirectional sync)
                var servedDockIds = storageArea.ServedDockIds?.ToList() ?? new List<string>();
                if (!servedDockIds.Contains(dockId))
                {
                    servedDockIds.Add(dockId);
                    var storageAreaEditDto = new StorageAreaEditDto
                    {
                        ServedDockIds = servedDockIds
                    };
                    await _storageAreaService.UpdateStorageAreaAsync(new StorageAreaID(storageAreaId), storageAreaEditDto);
                }

                return Ok(updatedDock);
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
        // Remove storage area from dock
        // -------------------------------
        [HttpDelete("{dockId}/storage-areas/{storageAreaId}")]
        public async Task<ActionResult<DockDto>> RemoveStorageAreaFromDock(string dockId, string storageAreaId)
        {
            try
            {
                var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
                if (dock == null)
                    return NotFound(new { Message = "Dock not found" });

                if (dock.StorageAreaIds == null || !dock.StorageAreaIds.Contains(storageAreaId))
                    return BadRequest(new { Message = "Storage area not assigned to this dock" });

                var storageArea = await _storageAreaService.GetStorageAreaByIdAsync(new StorageAreaID(storageAreaId));
                if (storageArea == null)
                    return NotFound(new { Message = "Storage area not found" });

                // Create a DTO with the storage area removed
                var dockEditDto = new DockEditDto(
                    null, null, null, null, null, null, null,
                    null, null, null,
                    dock.StorageAreaIds.Where(id => id != storageAreaId).ToList()
                );

                // Update dock
                var updatedDock = await _dockService.UpdateDockAsync(dock, dockEditDto);

                // Also update the storage area's served docks list (bidirectional sync)
                if (storageArea.ServedDockIds != null && storageArea.ServedDockIds.Contains(dockId))
                {
                    var storageAreaEditDto = new StorageAreaEditDto
                    {
                        ServedDockIds = storageArea.ServedDockIds.Where(id => id != dockId).ToList()
                    };
                    await _storageAreaService.UpdateStorageAreaAsync(new StorageAreaID(storageAreaId), storageAreaEditDto);
                }

                return Ok(updatedDock);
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
