using Microsoft.AspNetCore.Mvc;
using Application.Services;
using Application.DTO;

namespace WebApi.Controllers
{
    /// <summary>
    /// Controller for managing qualifications
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class QualificationController : ControllerBase
    {
        private readonly Application.IServices.IQualificationService Qservice;
        List<string> _errors = new List<string>();
            public QualificationController(Application.IServices.IQualificationService service)
            {
                Qservice = service;
            }

        /// <summary>
        /// Get all qualifications
        /// </summary>
        /// <returns>List of all qualifications</returns>
        /// <response code="200">Returns the list of qualifications</response>
        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<QualificationDTO>>> GetAll()
        {
            var list = await Qservice.GetAll();
            return Ok(list);
        }

        /// <summary>
        /// Search and filter qualifications by code or name (AC4)
        /// </summary>
        /// <param name="code">Filter by qualification code (partial match)</param>
        /// <param name="name">Filter by designation/name (partial match)</param>
        /// <returns>List of qualifications matching the criteria</returns>
        /// <response code="200">Returns filtered qualifications</response>
        /// <remarks>
        /// Sample requests:
        ///
        ///     GET /api/qualification/search?code=CRANE
        ///     GET /api/qualification/search?name=Operator
        ///     GET /api/qualification/search?code=STS&amp;name=Crane
        ///
        /// Business Rules (AC4):
        /// - All filters are optional and can be combined
        /// - Filters use case-insensitive partial matching
        /// - Multiple filters work with AND logic
        /// - Empty/null parameters are ignored
        /// 
        /// Examples of Qualifications:
        /// - "STS_CRANE_OPERATOR" - STS Crane Operator
        /// - "TRUCK_DRIVER" - Truck Driver
        /// - "FORKLIFT_OPERATOR" - Forklift Operator
        /// - "LOGISTICS_COORDINATOR" - Logistics Coordinator
        /// </remarks>
        [HttpGet("search")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<QualificationDTO>>> Search(
            [FromQuery] string? code = null,
            [FromQuery] string? name = null)
        {
            var list = await Qservice.Search(code, name);
            return Ok(list);
        }

        /// <summary>
        /// Get a specific qualification by code
        /// </summary>
        /// <param name="code">The unique qualification code</param>
        /// <returns>Qualification details</returns>
        /// <response code="200">Returns the qualification</response>
        /// <response code="404">Qualification not found</response>
        [HttpGet("{code}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<QualificationDTO>> Get(string code)
        {
            var dto = await Qservice.GetByCode(code);
            if (dto == null) return NotFound();
            return Ok(dto);
        }

        /// <summary>
        /// Create a new qualification (AC1)
        /// </summary>
        /// <param name="dto">Qualification data</param>
        /// <returns>The created qualification</returns>
        /// <response code="201">Qualification created successfully</response>
        /// <response code="400">Invalid data or code already exists</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     POST /api/qualification
        ///     {
        ///        "code": "STS_CRANE_OPERATOR",
        ///        "designation": "STS Crane Operator",
        ///        "description": "Certified to operate Ship-to-Shore cranes"
        ///     }
        ///
        /// Business Rules (AC1, AC3):
        /// - Code must be unique and immutable (cannot be changed after creation)
        /// - All fields are required
        /// - Code serves as the integration key across systems
        /// - Audit metadata (createdAt, createdBy) is recorded automatically
        /// 
        /// AC5 - Assignment Precondition:
        /// - A qualification must exist before it can be assigned to staff members or resources
        /// </remarks>
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<QualificationDTO>> Post(QualificationDTO dto)
        {
            var res = await Qservice.Create(dto, _errors);
            if (res != null) return CreatedAtAction(nameof(Get), new { code = res.Code }, res);
            return BadRequest(_errors);
        }

        /// <summary>
        /// Fully update/replace a qualification (AC2)
        /// </summary>
        /// <param name="code">The unique qualification code</param>
        /// <param name="dto">Complete qualification data</param>
        /// <returns>Success status</returns>
        /// <response code="200">Qualification updated successfully</response>
        /// <response code="400">Invalid data or code mismatch</response>
        /// <response code="404">Qualification not found</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     PUT /api/qualification/STS_CRANE_OPERATOR
        ///     {
        ///        "code": "STS_CRANE_OPERATOR",
        ///        "designation": "Senior STS Crane Operator",
        ///        "description": "Advanced certification for Ship-to-Shore crane operations"
        ///     }
        ///
        /// Business Rules (AC2):
        /// - Requires complete object (all fields)
        /// - Code is immutable and cannot be changed
        /// - Updates audit metadata (updatedAt, updatedBy)
        /// - Only designation and description can be modified
        /// </remarks>
        [HttpPut("{code}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Put(string code, QualificationDTO dto)
        {
            if (code != dto.Code) return BadRequest();
            bool ok = await Qservice.Update(code, dto, _errors);
            if (!ok) return BadRequest(_errors);
            return Ok();
        }

        /// <summary>
        /// Partially update a qualification (AC2)
        /// </summary>
        /// <param name="code">The unique qualification code</param>
        /// <param name="dto">Partial qualification data (only fields to update)</param>
        /// <returns>Success status</returns>
        /// <response code="200">Qualification partially updated successfully</response>
        /// <response code="400">Invalid data or attempt to change immutable code</response>
        /// <response code="404">Qualification not found</response>
        /// <remarks>
        /// Sample request:
        ///
        ///     PATCH /api/qualification/STS_CRANE_OPERATOR
        ///     {
        ///        "description": "Updated certification requirements for 2025"
        ///     }
        ///
        /// Business Rules (AC2):
        /// - Only send fields you want to update
        /// - Null/empty fields are ignored
        /// - Code is immutable and cannot be changed
        /// - Updates audit metadata (updatedAt, updatedBy)
        /// 
        /// Updatable Fields:
        /// - designation: Descriptive name of the qualification
        /// - description: Detailed description and requirements
        /// 
        /// Immutable Fields:
        /// - code: Cannot be changed after creation (serves as integration key)
        /// </remarks>
        [HttpPatch("{code}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Patch(string code, QualificationDTO dto)
        {
            _errors = new List<string>();
            bool ok = await Qservice.PartialUpdate(code, dto, _errors);
            if (!ok) return BadRequest(_errors);
            return Ok();
        }
    }
}
