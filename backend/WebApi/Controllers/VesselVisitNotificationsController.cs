using Application.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Domain.Model.VesselVisitNotification;
using Domain.DTO.VesselVisitNotification;
using DDDSample1.Domain.Shared;
using TodoApi.Models.Shared;

namespace WebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VesselVisitNotificationsController : ControllerBase
    {
        private readonly IVesselVisitNotificationsService _visitService;

        public VesselVisitNotificationsController(IVesselVisitNotificationsService visitService)
        {
            _visitService = visitService;
        }

        // -------------------------------
        // Get all visit notifications
        // Supports optional status filtering via query parameter
        // -------------------------------
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VisitNotificationDto>>> GetAll([FromQuery] string? status = null)
        {
            var visits = await _visitService.GetAllVisitNotificationsAsync();
            
            // Apply status filter if provided
            if (!string.IsNullOrWhiteSpace(status))
            {
                visits = visits.Where(v => 
                    v.Status.Equals(status, StringComparison.OrdinalIgnoreCase)
                ).ToList();
            }
            
            return Ok(visits);
        }

        // -------------------------------
        // Get visit notification by ID
        // -------------------------------
        [HttpGet("{visitId}")]
        public async Task<ActionResult<VisitNotificationDto>> GetById(string visitId)
        {
            var visit = await _visitService.GetVisitNotificationByIdAsync(new VisitNotificationID(visitId));
            if (visit == null)
                return NotFound(new { Message = "Visit notification not found" });

            return Ok(visit);
        }

        // -------------------------------
        // Create new visit notification
        // -------------------------------
        [HttpPost]
        public async Task<ActionResult<VisitNotificationDto>> CreateVisitNotification([FromBody] VisitNotificationDto dto)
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

                var visit = await _visitService.CreateVisitNotificationAsync(dto);

                return CreatedAtAction(nameof(GetById), new { visitId = visit.Id }, visit);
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

        // Update existing visit notification
        // -------------------------------
        [HttpPut("{visitId}")]
        public async Task<ActionResult<VisitNotificationDto>> UpdateVisitNotification(
            string visitId, 
            [FromBody] VisitNotificationEditDto dto)
        {
            try
            {
                var visit = await _visitService.GetVisitNotificationByIdAsync(new VisitNotificationID(visitId));
                if (visit == null)
                    return NotFound(new { Message = "Visit notification not found" });

                var updatedVisit = await _visitService.UpdateVisitNotificationAsync(visit, dto);

                return Ok(updatedVisit);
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
        // Delete a visit notification
        // -------------------------------
        [HttpDelete("{visitId}")]
        public async Task<ActionResult> DeleteVisitNotification(string visitId)
        {
            try
            {
                var visit = await _visitService.GetVisitNotificationByIdAsync(new VisitNotificationID(visitId));
                if (visit == null)
                    return NotFound(new { Message = "Visit notification not found" });

                await _visitService.DeleteVisitNotificationAsync(visit);

                return Ok(new { Message = "Visit notification deleted successfully" });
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
        // Approve a visit notification
        // -------------------------------
        [HttpPatch("{visitId}/approve")]
        public async Task<ActionResult<VisitNotificationDto>> ApproveVisit(
            string visitId,
            [FromQuery] string dockId,
            [FromQuery] string officerId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(dockId))
                {
                    return BadRequest(new { Message = "Dock ID is required when approving a visit" });
                }

                if (string.IsNullOrWhiteSpace(officerId))
                {
                    return BadRequest(new { Message = "Officer ID is required for audit logging" });
                }

                var dockIdVO = new Domain.Model.Dock.DockID(dockId);
                var visit = await _visitService.ApproveVisitNotificationAsync(
                    new VisitNotificationID(visitId),
                    dockIdVO,
                    officerId);
                
                return Ok(visit);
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
        // Reject a visit notification
        // -------------------------------
        [HttpPatch("{visitId}/reject")]
        public async Task<ActionResult<VisitNotificationDto>> RejectVisit(
            string visitId, 
            [FromQuery] string rejectionReason,
            [FromQuery] string officerId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(rejectionReason))
                {
                    return BadRequest(new { Message = "Rejection reason is required" });
                }

                if (string.IsNullOrWhiteSpace(officerId))
                {
                    return BadRequest(new { Message = "Officer ID is required for audit logging" });
                }

                var visit = await _visitService.RejectVisitNotificationAsync(
                    new VisitNotificationID(visitId), 
                    rejectionReason,
                    officerId);
                
                return Ok(visit);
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
        // Submit a visit notification for approval (SAR completes the notification)
        // -------------------------------
        [HttpPatch("{visitId}/submit")]
        public async Task<ActionResult<VisitNotificationDto>> SubmitForApproval(string visitId)
        {
            try
            {
                var visit = await _visitService.SubmitForApprovalAsync(new VisitNotificationID(visitId));
                return Ok(visit);
            }
            catch (BusinessRuleValidationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
            catch (InvalidOperationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }

        // -------------------------------
        // Reset a visit notification to PENDING
        // -------------------------------
        [HttpPatch("{visitId}/reset-to-pending")]
        public async Task<ActionResult<VisitNotificationDto>> ResetToPending(
            string visitId,
            [FromQuery] string officerId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(officerId))
                {
                    return BadRequest(new { Message = "Officer ID is required for audit logging" });
                }

                var visit = await _visitService.ResetToPendingAsync(
                    new VisitNotificationID(visitId),
                    officerId);
                
                return Ok(visit);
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
        // Schedule a visit notification
        // -------------------------------
        [HttpPatch("{visitId}/schedule")]
        public async Task<ActionResult<VisitNotificationDto>> ScheduleVisit(string visitId)
        {
            try
            {
                var visit = await _visitService.ScheduleVisitNotificationAsync(new VisitNotificationID(visitId));
                return Ok(visit);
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
        // Search / filter visit notifications
        // -------------------------------
        [HttpGet("Search")]
        public async Task<ActionResult<IEnumerable<VisitNotificationDto>>> SearchVisits(
            [FromQuery] VisitStatus? status,
            [FromQuery] DateTime? startDate,
            [FromQuery] DateTime? endDate)
        {
            try
            {
                var visits = await _visitService.SearchVisitNotificationsAsync(status, startDate, endDate);
                return Ok(visits);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }

        // -------------------------------
        // Get status of all my submitted visit notifications
        // -------------------------------
        [HttpGet("MyStatus")]
        public async Task<ActionResult<IEnumerable<VisitNotificationDto>>> GetMyVisitNotificationsStatus()
        {
            try
            {
                var visits = await _visitService.GetMyVisitNotificationsStatusAsync();
                return Ok(visits);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }

        // -------------------------------
        // Get pending visit notifications (for Port Authority)
        // Now includes both PENDING and SUBMITTED statuses (awaiting approval)
        // -------------------------------
        [HttpGet("pending")]
        public async Task<ActionResult<IEnumerable<VisitNotificationDto>>> GetPendingVisits()
        {
            try
            {
                var allVisits = await _visitService.GetAllVisitNotificationsAsync();
                // Filter for both PENDING and SUBMITTED statuses - both need Port Authority approval
                var pendingVisits = allVisits.Where(v => 
                    v.Status == nameof(VisitStatus.PENDING) || v.Status == nameof(VisitStatus.SUBMITTED)
                ).ToList();
                return Ok(pendingVisits);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = $"Unexpected error: {ex.Message}" });
            }
        }
    }
}

