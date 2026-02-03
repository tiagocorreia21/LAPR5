namespace Domain.DTO.Scheduling;

/// <summary>
/// Response from the scheduling playground endpoint.
/// Contains the computed schedule and summary statistics.
/// Sprint B: Does NOT persist - purely for playground experimentation.
/// Sprint C: Will be basis for OperationPlan persistence.
/// </summary>
public class RunScheduleResponseDto
{
    /// <summary>
    /// Scheduling mode used.
    /// </summary>
    public string Mode { get; set; } = "single_crane";
    
    /// <summary>
    /// Algorithm used.
    /// </summary>
    public string Algorithm { get; set; } = string.Empty;
    
    /// <summary>
    /// List of scheduled vessel operations.
    /// </summary>
    public List<VesselScheduleDto> Items { get; set; } = new();
    
    /// <summary>
    /// Summary statistics for this schedule.
    /// </summary>
    public ScheduleSummaryDto Summary { get; set; } = new();
    
    /// <summary>
    /// Multi-crane scenarios (if multi-crane mode was enabled).
    /// Each scenario represents a different crane count.
    /// </summary>
    public List<ScheduleScenarioDto>? Scenarios { get; set; }
}

