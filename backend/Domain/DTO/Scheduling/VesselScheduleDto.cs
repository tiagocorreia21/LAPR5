namespace Domain.DTO.Scheduling;

/// <summary>
/// Scheduled operation for a single vessel.
/// Represents the computed schedule (start/end times, assigned resources).
/// </summary>
public class VesselScheduleDto
{
    /// <summary>
    /// Vessel Visit Notification ID (VVN).
    /// </summary>
    public string VvnId { get; set; } = string.Empty;
    
    /// <summary>
    /// Vessel name for display purposes.
    /// </summary>
    public string VesselName { get; set; } = string.Empty;
    
    /// <summary>
    /// Assigned dock ID.
    /// </summary>
    public string DockId { get; set; } = string.Empty;
    
    /// <summary>
    /// Assigned dock name for display.
    /// </summary>
    public string? DockName { get; set; }
    
    /// <summary>
    /// Planned start time of operations (ISO 8601 DateTime).
    /// </summary>
    public DateTime PlannedStart { get; set; }
    
    /// <summary>
    /// Planned end time of operations (ISO 8601 DateTime).
    /// </summary>
    public DateTime PlannedEnd { get; set; }
    
    /// <summary>
    /// Requested/Desired departure time from the vessel visit notification.
    /// </summary>
    public DateTime? DesiredDeparture { get; set; }
    
    /// <summary>
    /// List of assigned resource IDs (cranes, staff, etc.).
    /// </summary>
    public List<string> Resources { get; set; } = new();
    
    /// <summary>
    /// Delay in minutes compared to desired departure.
    /// 0 if vessel departs on time or early.
    /// </summary>
    public double DelayMinutes { get; set; }
    
    /// <summary>
    /// Number of cranes assigned (for multi-crane scenarios).
    /// </summary>
    public int? CraneCount { get; set; }
}

