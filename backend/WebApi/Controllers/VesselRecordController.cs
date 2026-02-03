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
    public class VesselRecordController : ControllerBase
    {
        private readonly IVesselRecordService _vesselRecordService;

        public VesselRecordController(IVesselRecordService vesselRecordService)
        {
            _vesselRecordService = vesselRecordService;
        }

        // -------------------------------
        // Get all vessel records
        // -------------------------------
        //[Authorize(Roles = "officer,admin")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VesselRecordDto>>> GetAll()
        {
            var vesselRecords = await _vesselRecordService.GetAllVesselRecordsAsync();
            return Ok(vesselRecords);
        }

        // -------------------------------
        // Get vessel record by ID
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpGet("{vesselRecordId}")]
        public async Task<ActionResult<VesselRecordDto>> GetById(Guid vesselRecordId)
        {
            var vesselRecord = await _vesselRecordService.GetVesselRecordByIdAsync(new VesselRecordID(vesselRecordId));
            if (vesselRecord == null)
                return NotFound(new { Message = "Vessel record not found" });

            return Ok(vesselRecord);
        }

        // -------------------------------
        // Get vessel record by IMO number
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpGet("imo/{imoNumber}")]
        public async Task<ActionResult<VesselRecordDto>> GetByImoNumber(string imoNumber)
        {
            try
            {
                var vesselRecord = await _vesselRecordService.GetVesselRecordByImoNumberAsync(imoNumber);
                if (vesselRecord == null)
                    return NotFound(new { Message = "Vessel record not found" });

                return Ok(vesselRecord);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Invalid IMO number format: {ex.Message}" });
            }
        }

        // -------------------------------
        // Create new vessel record
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpPost("CreateVesselRecord")]
        public async Task<ActionResult<VesselRecordDto>> CreateVesselRecord([FromBody] VesselRecordDto dto)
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

                var vesselRecordId = new VesselRecordID(Guid.NewGuid());
                dto.UniqueIdentifier = vesselRecordId.AsString();

                var vesselRecord = await _vesselRecordService.CreateVesselRecordAsync(dto);


                return Ok(vesselRecord);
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
        // Update existing vessel record
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpPut("UpdateVesselRecord/{vesselRecordId}")]
        public async Task<ActionResult<VesselRecordDto>> UpdateVesselRecord(Guid vesselRecordId, [FromBody] VesselRecordEditDto dto)
        {
            try
            {
                var vesselRecord = await _vesselRecordService.GetVesselRecordByIdAsync(new VesselRecordID(vesselRecordId));
                if (vesselRecord == null)
                    return NotFound(new { Message = "Vessel record not found" });

                var updatedVesselRecord = await _vesselRecordService.UpdateVesselRecordAsync(vesselRecord, dto);


                return Ok(updatedVesselRecord);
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
        // Delete a vessel record
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpDelete("{vesselRecordId}")]
        public async Task<ActionResult> DeleteVesselRecord(Guid vesselRecordId)
        {
            try
            {
                var vesselRecord = await _vesselRecordService.GetVesselRecordByIdAsync(new VesselRecordID(vesselRecordId));
                if (vesselRecord == null)
                    return NotFound(new { Message = "Vessel record not found" });

                await _vesselRecordService.DeleteVesselRecordAsync(vesselRecord);

                return Ok(new { Message = "Vessel record deleted successfully" });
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
        // Search / filter vessel records
        // -------------------------------
        //[Authorize(Roles = "")]
        [HttpGet("Search")]
        public async Task<ActionResult<IEnumerable<VesselRecordDto>>> SearchVesselRecords(
            [FromQuery] string? imoNumber,
            [FromQuery] string? name,
            [FromQuery] string? operatorName)
        {
            try
            {
                var results = await _vesselRecordService.SearchVesselRecordsAsync(imoNumber, name, operatorName);

                if (results == null || !results.Any())
                    return NotFound(new { Message = "No matching vessel records found" });

                return Ok(results);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }
    }
}