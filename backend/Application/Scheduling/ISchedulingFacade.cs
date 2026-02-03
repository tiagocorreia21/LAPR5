using Domain.DTO.Scheduling;

namespace Application.Scheduling;

/// <summary>
/// 
/// Responsibilities:
/// - Query domain data (approved VVNs, docks, resources) for a given date
/// - Map domain data to scheduler JSON format
/// - Call the Prolog scheduler HTTP API
/// - Map scheduler results back to typed DTOs
/// 
/// Sprint B: Does NOT persist schedules. Purely computational.
/// Sprint C: Will be extended to generate and persist Operation Plans.
/// </summary>
public interface ISchedulingFacade
{
    /// <summary>
    /// Run the scheduling algorithm for a specific date.
    /// Returns computed schedule without persisting.
    /// </summary>
    Task<RunScheduleResponseDto> RunScheduleAsync(RunScheduleRequestDto request, CancellationToken ct = default);
}

