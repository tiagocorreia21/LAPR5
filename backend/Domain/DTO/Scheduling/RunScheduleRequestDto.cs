using System.ComponentModel.DataAnnotations;

namespace Domain.DTO.Scheduling;

/// <summary>
/// Request to run the scheduling algorithm for a specific date.
/// This is used by the Scheduling Playground (Sprint B).
/// Does NOT persist any results - purely computational.
/// </summary>
public class RunScheduleRequestDto
{
    /// <summary>
    /// Target date for scheduling (YYYY-MM-DD format).
    /// The scheduler will consider all approved vessel visits for this date.
    /// </summary>
    [Required]
    public DateOnly TargetDate { get; set; }
    
    /// <summary>
    /// Algorithm to use for scheduling.
    /// Sprint B supports: Optimal (EAT), Heuristic (SPT).
    /// </summary>
    [Required]
    public SchedulingAlgorithm Algorithm { get; set; }
    
    /// <summary>
    /// Maximum iterations for optimization algorithms (future Sprint C).
    /// Not used in Sprint B heuristics.
    /// </summary>
    public int? MaxIterations { get; set; }
    
    /// <summary>
    /// Time limit in seconds for optimization algorithms (future Sprint C).
    /// Not used in Sprint B heuristics.
    /// </summary>
    public int? TimeLimitSeconds { get; set; }
    
    /// <summary>
    /// Enable multi-crane optimization mode.
    /// When true, evaluates scenarios with increasing crane counts until delay = 0.
    /// </summary>
    public bool MultiCraneMode { get; set; }
    
    /// <summary>
    /// Maximum number of cranes to evaluate in multi-crane mode (default: 5).
    /// </summary>
    public int? MaxCranes { get; set; }
}

