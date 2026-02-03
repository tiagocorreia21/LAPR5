using Microsoft.AspNetCore.Mvc;
using Application.Services;
using Application.DTO;

namespace WebApi.Controllers
{
    /// <summary>
    /// Controller for managing staff members
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class StaffController : ControllerBase
    {
        private readonly Application.IServices.IStaffService _staffService;
        List<string> _errorMessages = new List<string>();
            public StaffController(Application.IServices.IStaffService staffService)
            {
                _staffService = staffService;
            }

        /// <summary>
        /// Get all staff members
        /// </summary>
        /// <returns>List of all staff members</returns>
        /// <response code="200">Returns the list of staff members</response>
        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<StaffDTO>>> GetAll()
        {
            var list = await _staffService.GetAll();
            return Ok(list);
        }

        /// <summary>
        /// Search and filter staff members by multiple criteria (AC5)
        /// </summary>
        /// <param name="id">Filter by mecanographic number (partial match)</param>
        /// <param name="name">Filter by name or short name (partial match)</param>
        /// <param name="status">Filter by status (AVAILABLE, UNAVAILABLE, ASSIGNED, TRAINING)</param>
        /// <param name="qualification">Filter by qualification identifier (partial match)</param>
        /// <returns>List of staff members matching the criteria</returns>
        /// <response code="200">Returns filtered staff members</response>
        /// <remarks>
        /// Sample requests:
        ///
        ///     GET /api/staff/search?status=AVAILABLE
        ///     GET /api/staff/search?name=Silva
        ///     GET /api/staff/search?qualification=FORKLIFT
        ///     GET /api/staff/search?id=EMP&amp;status=AVAILABLE
        ///     GET /api/staff/search?name=João&amp;status=AVAILABLE&amp;qualification=CRANE
        ///
        /// Business Rules (AC5):
        /// - All filters are optional and can be combined
        /// - Filters use case-insensitive partial matching
        /// - Multiple filters work with AND logic
        /// - Empty/null parameters are ignored
        /// 
        /// Available Status Values:
        /// - AVAILABLE: Staff member is available for assignment
        /// - UNAVAILABLE: Staff member is deactivated (soft deleted)
        /// - ASSIGNED: Currently assigned to a resource
        /// - TRAINING: In training period
        /// </remarks>
        [HttpGet("search")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<StaffDTO>>> Search(
            [FromQuery] string? id = null,
            [FromQuery] string? name = null,
            [FromQuery] string? status = null,
            [FromQuery] string? qualification = null)
        {
            var list = await _staffService.Search(id, name, status, qualification);
            return Ok(list);
        }

        /// <summary>
        /// Get a specific staff member by mecanographic number
        /// </summary>
        /// <param name="mecanographicNumber">The unique mecanographic number</param>
        /// <returns>Staff member details</returns>
        /// <response code="200">Returns the staff member</response>
        /// <response code="404">Staff member not found</response>
        [HttpGet("{mecanographicNumber}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<StaffDTO>> GetByMecanographicNumber(string mecanographicNumber)
        {
            var dto = await _staffService.GetByMecanographicNumber(mecanographicNumber);
            if (dto == null) return NotFound();
            return Ok(dto);
        }

        /// <summary>
        /// Create a new staff member
        /// </summary>
        /// <param name="dto">Staff member data</param>
        /// <returns>The created staff member</returns>
        /// <response code="201">Staff member created successfully</response>
        /// <response code="400">Invalid data or mecanographic number already exists</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     POST /api/staff
        ///     {
        ///        "mecanographicNumber": "EMP001",
        ///        "shortName": "J. Silva",
        ///        "name": "João Silva",
        ///        "email": "joao.silva@port.com",
        ///        "phone": "+351912345678"
        ///     }
        ///
        /// Business Rules:
        /// - Mecanographic number must be unique (AC4)
        /// - All fields are required
        /// - Status defaults to AVAILABLE
        /// </remarks>
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<StaffDTO>> Post(StaffDTO dto)
        {
            var res = await _staffService.Add(dto, _errorMessages);
            if (res != null)
                return CreatedAtAction(nameof(GetByMecanographicNumber), new { mecanographicNumber = res.MecanographicNumber }, res);
            return BadRequest(_errorMessages);
        }

        /// <summary>
        /// Fully update/replace a staff member (AC2)
        /// </summary>
        /// <param name="mecanographicNumber">The unique mecanographic number</param>
        /// <param name="dto">Complete staff member data</param>
        /// <returns>Success status</returns>
        /// <response code="200">Staff member updated successfully</response>
        /// <response code="400">Invalid data or mecanographic number mismatch</response>
        /// <response code="404">Staff member not found</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     PUT /api/staff/EMP001
        ///     {
        ///        "mecanographicNumber": "EMP001",
        ///        "shortName": "J. Silva",
        ///        "name": "João Manuel Silva",
        ///        "email": "joao.silva@port.com",
        ///        "phone": "+351912345678"
        ///     }
        ///
        /// Business Rules:
        /// - Requires complete object (all fields)
        /// - Mecanographic number cannot be changed
        /// - Updates audit metadata (updatedAt, updatedBy)
        /// </remarks>
        [HttpPut("{mecanographicNumber}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Put(string mecanographicNumber, StaffDTO dto)
        {
            if (mecanographicNumber != dto.MecanographicNumber) return BadRequest();

            bool ok = await _staffService.Update(mecanographicNumber, dto, _errorMessages);
            if (!ok) return BadRequest(_errorMessages);

            var updatedStaff = await _staffService.GetByMecanographicNumber(mecanographicNumber);
            return Ok(updatedStaff);
        }

        /// <summary>
        /// Fully update/replace a staff member using StaffEditDTO (AC2)
        /// </summary>
        /// <param name="mecanographicNumber">The unique mecanographic number</param>
        /// <param name="editDto">Staff member edit data</param>
        /// <returns>Updated staff member</returns>
        /// <response code="200">Staff member updated successfully</response>
        /// <response code="400">Invalid data</response>
        /// <response code="404">Staff member not found</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     PUT /api/staff/EMP001/edit
        ///     {
        ///        "name": "João Manuel Silva",
        ///        "email": "joao.silva@port.com",
        ///        "phone": "+351912345678",
        ///        "shortName": "J. Silva",
        ///        "status": "AVAILABLE"
        ///     }
        ///
        /// Business Rules:
        /// - Updates all provided fields
        /// - Mecanographic number cannot be changed
        /// - Status must be valid: AVAILABLE, UNAVAILABLE, ASSIGNED, TRAINING
        /// - Updates audit metadata (updatedAt, updatedBy)
        /// </remarks>
        [HttpPut("{mecanographicNumber}/edit")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> PutEdit(string mecanographicNumber, StaffEditDTO editDto)
        {
            _errorMessages = new List<string>();
            
            // Convert StaffEditDTO to StaffDTO
            var dto = editDto.ToStaffDTO(mecanographicNumber);
            
            bool ok = await _staffService.Update(mecanographicNumber, dto, _errorMessages);
            if (!ok) return BadRequest(_errorMessages);

            var updatedStaff = await _staffService.GetByMecanographicNumber(mecanographicNumber);
            return Ok(updatedStaff);
        }

        /// <summary>
        /// Partially update a staff member (AC2)
        /// </summary>
        /// <param name="mecanographicNumber">The unique mecanographic number</param>
        /// <param name="dto">Partial staff member data (only fields to update)</param>
        /// <returns>Success status</returns>
        /// <response code="200">Staff member partially updated successfully</response>
        /// <response code="400">Invalid data</response>
        /// <response code="404">Staff member not found</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     PATCH /api/staff/EMP001
        ///     {
        ///        "email": "new.email@port.com",
        ///        "phone": "+351987654321"
        ///     }
        ///
        /// Business Rules:
        /// - Only send fields you want to update
        /// - Null/empty fields are ignored
        /// - Mecanographic number cannot be changed
        /// - ShortName update requires PUT (full replacement)
        /// - Updates audit metadata (updatedAt, updatedBy)
        /// 
        /// Updatable Fields:
        /// - name: Full name
        /// - email: Contact email
        /// - phone: Contact phone number
        /// - qualifications: List of qualifications (not yet implemented)
        /// - operationalWindow: Availability windows (not yet implemented)
        /// </remarks>
        [HttpPatch("{mecanographicNumber}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Patch(string mecanographicNumber, StaffDTO dto)
        {
            _errorMessages = new List<string>();
            bool ok = await _staffService.PartialUpdate(mecanographicNumber, dto, _errorMessages);
            if (!ok) return BadRequest(_errorMessages);

            var updatedStaff = await _staffService.GetByMecanographicNumber(mecanographicNumber);
            return Ok(updatedStaff);
        }

        /// <summary>
        /// Partially update a staff member using StaffEditDTO (AC2)
        /// </summary>
        /// <param name="mecanographicNumber">The unique mecanographic number</param>
        /// <param name="editDto">Partial staff member data (only fields to update)</param>
        /// <returns>Updated staff member</returns>
        /// <response code="200">Staff member partially updated successfully</response>
        /// <response code="400">Invalid data</response>
        /// <response code="404">Staff member not found</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     PATCH /api/staff/EMP001/edit
        ///     {
        ///        "email": "new.email@port.com",
        ///        "phone": "+351987654321",
        ///        "status": "ASSIGNED"
        ///     }
        ///
        /// Business Rules:
        /// - Only send fields you want to update
        /// - Null/empty fields are ignored
        /// - Mecanographic number cannot be changed
        /// - Updates audit metadata (updatedAt, updatedBy)
        /// 
        /// Updatable Fields:
        /// - name: Full name
        /// - email: Contact email
        /// - phone: Contact phone number
        /// - shortName: Short name
        /// - status: Staff status (AVAILABLE, UNAVAILABLE, ASSIGNED, TRAINING)
        /// - qualifications: List of qualifications
        /// </remarks>
        [HttpPatch("{mecanographicNumber}/edit")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> PatchEdit(string mecanographicNumber, StaffEditDTO editDto)
        {
            _errorMessages = new List<string>();
            
            // Convert StaffEditDTO to StaffDTO
            var dto = editDto.ToStaffDTO(mecanographicNumber);
            
            bool ok = await _staffService.PartialUpdate(mecanographicNumber, dto, _errorMessages);
            if (!ok) return BadRequest(_errorMessages);

            var updatedStaff = await _staffService.GetByMecanographicNumber(mecanographicNumber);
            return Ok(updatedStaff);
        }

        /// <summary>
        /// Deactivate a staff member (soft delete) (AC3)
        /// </summary>
        /// <param name="mecanographicNumber">The unique mecanographic number</param>
        /// <returns>Success status</returns>
        /// <response code="200">Staff member deactivated successfully</response>
        /// <response code="400">Staff member already deactivated</response>
        /// <response code="404">Staff member not found</response>
        /// <remarks>
        /// Business Rules (AC3):
        /// - Soft delete: preserves data for audit and historical planning
        /// - Sets status to UNAVAILABLE
        /// - Records deactivatedAt and deactivatedBy in audit log
        /// - Does NOT delete the record from database
        /// - Can be reactivated later
        /// </remarks>
        [HttpDelete("{mecanographicNumber}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Delete(string mecanographicNumber)
        {
            _errorMessages = new List<string>();
            bool ok = await _staffService.Deactivate(mecanographicNumber, _errorMessages);
            if (!ok) return BadRequest(_errorMessages);

            return Ok(new { message = "Staff member deactivated successfully (soft delete)" });
        }

        /// <summary>
        /// Reactivate a deactivated staff member (AC3)
        /// </summary>
        /// <param name="mecanographicNumber">The unique mecanographic number</param>
        /// <returns>Success status</returns>
        /// <response code="200">Staff member reactivated successfully</response>
        /// <response code="400">Staff member is not deactivated</response>
        /// <response code="404">Staff member not found</response>
        /// <remarks>
        /// Business Rules (AC3):
        /// - Returns staff member to AVAILABLE status
        /// - Records reactivation in audit log
        /// - Only works on UNAVAILABLE staff members
        /// </remarks>
        [HttpPost("{mecanographicNumber}/reactivate")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Reactivate(string mecanographicNumber)
        {
            _errorMessages = new List<string>();
            bool ok = await _staffService.Reactivate(mecanographicNumber, _errorMessages);
            if (!ok) return BadRequest(_errorMessages);

            return Ok(new { message = "Staff member reactivated successfully" });
        }

        /// <summary>
        /// Remove a qualification from a staff member
        /// </summary>
        /// <param name="mecanographicNumber">The unique mecanographic number</param>
        /// <param name="qualificationCode">The qualification code to remove (e.g., "FORKLIFT", "CRANE")</param>
        /// <returns>Success status</returns>
        /// <response code="200">Qualification removed successfully</response>
        /// <response code="400">Invalid data or staff member doesn't have this qualification</response>
        /// <response code="404">Staff member not found</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     DELETE /api/staff/EMP001/qualifications/FORKLIFT
        ///
        /// Business Rules:
        /// - Removes the specified qualification from the staff member
        /// - Returns error if staff member doesn't have the qualification
        /// - Qualification code must be valid and not empty
        /// </remarks>
        [HttpDelete("{mecanographicNumber}/qualifications/{qualificationCode}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> RemoveQualification(string mecanographicNumber, string qualificationCode)
        {
            _errorMessages = new List<string>();
            bool ok = await _staffService.RemoveQualification(mecanographicNumber, qualificationCode, _errorMessages);
            if (!ok) return BadRequest(_errorMessages);

            return Ok(new { message = "Qualification removed successfully" });
        }
    }
}
