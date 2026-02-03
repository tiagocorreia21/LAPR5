using Application.IServices;
using Microsoft.AspNetCore.Mvc;
using Domain.Model.Storage;
using Domain.Model.Dock;
using Domain.DTO.Storage;
using Domain.DTO.Dock;
using TodoApi.Models.Shared;

namespace WebApi.Controllers
{
    [ApiController]
    [Route("api/storage-areas")]
    public class StorageAreaController : ControllerBase
    {
        private readonly IStorageAreaService _storageAreaService;
        private readonly IDockService _dockService;

        public StorageAreaController(IStorageAreaService storageAreaService, IDockService dockService)
        {
            _storageAreaService = storageAreaService;
            _dockService = dockService;
        }

        // GET: api/storage-areas
        [HttpGet]
        public async Task<ActionResult<IEnumerable<StorageAreaDto>>> GetAll()
        {
            var storageAreas = await _storageAreaService.GetAllStorageAreasAsync();
            return Ok(storageAreas);
        }

        // GET: api/storage-areas/{id}
        [HttpGet("{storageAreaId}")]
        public async Task<ActionResult<StorageAreaDto>> GetById(string storageAreaId)
        {
            var storageArea = await _storageAreaService.GetStorageAreaByIdAsync(new StorageAreaID(storageAreaId));
            if (storageArea == null)
                return NotFound(new { Message = "Storage area not found" });

            return Ok(storageArea);
        }

        // POST: api/storage-areas
        [HttpPost]
        public async Task<ActionResult<StorageAreaDto>> CreateStorageArea([FromBody] StorageAreaDto dto)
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

                // Generate unique identifier for storage area using GUID if not provided
                if (string.IsNullOrEmpty(dto.Id))
                {
                    dto.Id = Guid.NewGuid().ToString();
                }

                var storageArea = await _storageAreaService.CreateStorageAreaAsync(dto);

                // TODO: Logging will be added when logging service is available.

                return CreatedAtAction(nameof(GetById), new { storageAreaId = storageArea.Id }, storageArea);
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

        // PUT: api/storage-areas/{id}
        [HttpPut("{storageAreaId}")]
        public async Task<ActionResult<StorageAreaDto>> UpdateStorageArea(string storageAreaId, [FromBody] StorageAreaEditDto dto)
        {
            try
            {
                var updatedStorageArea = await _storageAreaService.UpdateStorageAreaAsync(new StorageAreaID(storageAreaId), dto);

                // TODO: Logging will be added when logging service is available.

                return Ok(updatedStorageArea);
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

        // DELETE: api/storage-areas/{id}
        [HttpDelete("{storageAreaId}")]
        public async Task<ActionResult> DeleteStorageArea(string storageAreaId)
        {
            try
            {
                var storageArea = await _storageAreaService.GetStorageAreaByIdAsync(new StorageAreaID(storageAreaId));
                if (storageArea == null)
                    return NotFound(new { Message = "Storage area not found" });

                await _storageAreaService.DeleteStorageAreaAsync(storageArea);

                // TODO: Logging will be added when logging service is available.

                return Ok(new { Message = "Storage area deleted successfully" });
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
        // Add dock to storage area
        // -------------------------------
        [HttpPost("{storageAreaId}/docks/{dockId}")]
        public async Task<ActionResult<StorageAreaDto>> AddDockToStorageArea(string storageAreaId, string dockId)
        {
            try
            {
                var storageArea = await _storageAreaService.GetStorageAreaByIdAsync(new StorageAreaID(storageAreaId));
                if (storageArea == null)
                    return NotFound(new { Message = "Storage area not found" });

                var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
                if (dock == null)
                    return NotFound(new { Message = "Dock not found" });

                // Create a DTO with the new dock added
                var storageAreaEditDto = new StorageAreaEditDto
                {
                    ServedDockIds = storageArea.ServedDockIds?.Append(dockId).ToList() ?? new List<string> { dockId }
                };

                // Update storage area
                var updatedStorageArea = await _storageAreaService.UpdateStorageAreaAsync(new StorageAreaID(storageAreaId), storageAreaEditDto);

                // Also update the dock's storage areas list (bidirectional sync)
                var dockStorageAreaIds = dock.StorageAreaIds?.ToList() ?? new List<string>();
                if (!dockStorageAreaIds.Contains(storageAreaId))
                {
                    dockStorageAreaIds.Add(storageAreaId);
                    var dockEditDto = new DockEditDto(
                        null, null, null, null, null, null, null,
                        null, null, null, dockStorageAreaIds
                    );
                    await _dockService.UpdateDockAsync(dock, dockEditDto);
                }

                return Ok(updatedStorageArea);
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
        // Remove dock from storage area
        // -------------------------------
        [HttpDelete("{storageAreaId}/docks/{dockId}")]
        public async Task<ActionResult<StorageAreaDto>> RemoveDockFromStorageArea(string storageAreaId, string dockId)
        {
            try
            {
                var storageArea = await _storageAreaService.GetStorageAreaByIdAsync(new StorageAreaID(storageAreaId));
                if (storageArea == null)
                    return NotFound(new { Message = "Storage area not found" });

                if (storageArea.ServedDockIds == null || !storageArea.ServedDockIds.Contains(dockId))
                    return BadRequest(new { Message = "Dock not assigned to this storage area" });

                var dock = await _dockService.GetDockByIdAsync(new DockID(dockId));
                if (dock == null)
                    return NotFound(new { Message = "Dock not found" });

                // Create a DTO with the dock removed
                var storageAreaEditDto = new StorageAreaEditDto
                {
                    ServedDockIds = storageArea.ServedDockIds.Where(id => id != dockId).ToList()
                };

                // Update storage area
                var updatedStorageArea = await _storageAreaService.UpdateStorageAreaAsync(new StorageAreaID(storageAreaId), storageAreaEditDto);

                // Also update the dock's storage areas list (bidirectional sync)
                if (dock.StorageAreaIds != null && dock.StorageAreaIds.Contains(storageAreaId))
                {
                    var dockEditDto = new DockEditDto(
                        null, null, null, null, null, null, null,
                        null, null, null,
                        dock.StorageAreaIds.Where(id => id != storageAreaId).ToList()
                    );
                    await _dockService.UpdateDockAsync(dock, dockEditDto);
                }

                return Ok(updatedStorageArea);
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
