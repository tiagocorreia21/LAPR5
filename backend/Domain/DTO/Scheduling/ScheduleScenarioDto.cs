namespace Domain.DTO.Scheduling;

/// <summary>
/// Represents one scenario in multi-crane scheduling mode.
/// Each scenario uses a different number of cranes.
/// </summary>
public class ScheduleScenarioDto
{
    /// <summary>
    /// Number of cranes used in this scenario.
    /// </summary>
    public int CraneCount { get; set; }
    
    /// <summary>
    /// Total delay for all vessels in this scenario (minutes).
    /// </summary>
    public double TotalDelayMinutes { get; set; }
    
    /// <summary>
    /// Scheduled vessel operations for this scenario.
    /// </summary>
    public List<VesselScheduleDto> Sequence { get; set; } = new();
}

