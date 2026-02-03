namespace Domain.DTO.Scheduling;

/// <summary>
/// Summary statistics for a scheduling result.
/// </summary>
public class ScheduleSummaryDto
{
    /// <summary>
    /// Number of vessels scheduled.
    /// </summary>
    public int VesselCount { get; set; }
    
    /// <summary>
    /// Total delay across all vessels (in minutes).
    /// </summary>
    public double TotalDelayMinutes { get; set; }
    
    /// <summary>
    /// Average delay per vessel (in minutes).
    /// </summary>
    public double AverageDelayMinutes { get; set; }
    
    /// <summary>
    /// Average resource utilization (0.0 to 1.0).
    /// Future Sprint C metric.
    /// </summary>
    public double? AverageResourceUtilization { get; set; }
    
    /// <summary>
    /// Computation time in milliseconds (optional).
    /// </summary>
    public double? ComputationTimeMs { get; set; }
}

