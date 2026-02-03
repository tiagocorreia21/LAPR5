using Application.Scheduling;
using Domain.DTO.Scheduling;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

/// <summary>
/// Scheduling Playground API (Sprint B).
/// Provides endpoints for running scheduling algorithms without persisting results.
/// Operation Plans persistence will be implemented in Sprint C.
/// </summary>
[ApiController]
[Route("api/scheduling")]
[Produces("application/json")]
public class SchedulingPlaygroundController : ControllerBase
{
    private readonly ISchedulingFacade _schedulingFacade;
    private readonly ILogger<SchedulingPlaygroundController> _logger;

    public SchedulingPlaygroundController(
        ISchedulingFacade schedulingFacade,
        ILogger<SchedulingPlaygroundController> logger)
    {
        _schedulingFacade = schedulingFacade;
        _logger = logger;
    }

    /// <summary>
    /// Run scheduling algorithm for a specific date (Playground mode - no persistence).
    /// </summary>
    /// <remarks>
    /// This endpoint computes vessel schedules using the Prolog scheduler but does NOT persist results.
    /// 
    /// **Supported Algorithms:**
    /// - `Optimal`: Earliest Arrival Time (EAT) - optimal scheduling
    /// - `Heuristic`: Shortest Processing Time (SPT) - fast heuristic
    /// - `BruteForce`: Exhaustive permutation search - guaranteed optimal (≤8 vessels recommended)
    /// - `Genetic`: Genetic Algorithm (GA) - evolutionary optimization (US 431)
    /// 
    /// **Multi-Crane Mode:**
    /// When enabled, evaluates scenarios with 1 to maxCranes cranes to find optimal crane count.
    /// 
    /// **Genetic Algorithm Parameters:**
    /// When using `algorithm: "Genetic"`, you can optionally specify:
    /// - `maxIterations`: Number of generations (default: 50)
    /// - `timeLimitSeconds`: Maximum computation time (default: 30 seconds)
    /// 
    /// **Example Request (Genetic Algorithm):**
    /// ```json
    /// {
    ///   "targetDate": "2025-12-15",
    ///   "algorithm": "Genetic",
    ///   "multiCraneMode": true,
    ///   "maxCranes": 5,
    ///   "maxIterations": 50,
    ///   "timeLimitSeconds": 30
    /// }
    /// ```
    /// 
    /// **Example Request (Other Algorithms):**
    /// ```json
    /// {
    ///   "targetDate": "2025-12-15",
    ///   "algorithm": "Optimal",
    ///   "multiCraneMode": true,
    ///   "maxCranes": 5
    /// }
    /// ```
    /// 
    /// **Data Source:**
    /// The scheduler considers all approved Vessel Visit Notifications (VVNs) for the target date.
    /// Workload is calculated from either the `volume` field (TEUs) or cargo manifest container count.
    /// </remarks>
    /// <param name="request">Scheduling request parameters</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Computed schedule with vessel operations and summary statistics</returns>
    /// <response code="200">Schedule computed successfully</response>
    /// <response code="400">Invalid request parameters</response>
    /// <response code="503">Scheduler service unavailable (Prolog server not running)</response>
    [HttpPost("playground/run")]
    [ProducesResponseType(typeof(RunScheduleResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<RunScheduleResponseDto>> RunSchedule(
        [FromBody] RunScheduleRequestDto request,
        CancellationToken ct = default)
    {
        try
        {
            _logger.LogInformation(
                "Playground request: date={Date}, algorithm={Algorithm}, multiCrane={MultiCrane}",
                request.TargetDate, request.Algorithm, request.MultiCraneMode);

            var result = await _schedulingFacade.RunScheduleAsync(request, ct);

            _logger.LogInformation(
                "Playground result: {Count} vessels, {Delay}min total delay",
                result.Summary.VesselCount, result.Summary.TotalDelayMinutes);

            return Ok(result);
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Scheduler service unavailable");
            return StatusCode(
                StatusCodes.Status503ServiceUnavailable,
                new ProblemDetails
                {
                    Title = "Scheduler Service Unavailable",
                    Detail = "The Prolog scheduler service is not reachable. Please ensure it is running on the configured endpoint.",
                    Status = StatusCodes.Status503ServiceUnavailable,
                    Instance = HttpContext.Request.Path
                });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error running schedule");
            return StatusCode(
                StatusCodes.Status500InternalServerError,
                new ProblemDetails
                {
                    Title = "Internal Server Error",
                    Detail = ex.Message,
                    Status = StatusCodes.Status500InternalServerError,
                    Instance = HttpContext.Request.Path
                });
        }
    }

    /// <summary>
    /// Get scheduling algorithms available in the system.
    /// </summary>
    /// <returns>List of available algorithms with descriptions</returns>
    [HttpGet("algorithms")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public ActionResult<object> GetAvailableAlgorithms()
    {
        return Ok(new
        {
            algorithms = new object[]
            {
                new
                {
                    name = "Optimal",
                    value = (int)SchedulingAlgorithm.Optimal,
                    description = "Earliest Arrival Time (EAT) - optimal scheduling minimizing delays",
                    type = "exact",
                    available = true
                },
                new
                {
                    name = "Heuristic",
                    value = (int)SchedulingAlgorithm.Heuristic,
                    description = "Shortest Processing Time (SPT) - fast heuristic approach",
                    type = "heuristic",
                    available = true
                },
                new
                {
                    name = "BruteForce",
                    value = (int)SchedulingAlgorithm.BruteForce,
                    description = "Brute-force exhaustive search - guaranteed optimal for ≤8 vessels (O(n!))",
                    type = "exact",
                    available = true,
                    warning = "High computational cost. Automatically falls back to EAT for >10 vessels."
                },
                new
                {
                    name = "Genetic",
                    value = (int)SchedulingAlgorithm.Genetic,
                    description = "Genetic Algorithm - evolutionary optimization (US 431)",
                    type = "metaheuristic",
                    available = true
                },
                new
                {
                    name = "Auto",
                    value = (int)SchedulingAlgorithm.Auto,
                    description = "Automatic algorithm selection based on problem size (Sprint C)",
                    type = "auto",
                    available = false
                }
            }
        });
    }
}
