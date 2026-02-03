using System.Text.Json.Serialization;

namespace Application.Scheduling.Models;

/// <summary>
/// Model for scheduler HTTP response.
/// Maps from the Prolog scheduler's JSON output.
/// </summary>
public class SchedulerResponse
{
    [JsonPropertyName("mode")]
    public string Mode { get; set; } = string.Empty;
    
    [JsonPropertyName("method")]
    public string Method { get; set; } = string.Empty;
    
    // Single-crane mode fields
    [JsonPropertyName("totalDelay")]
    public int? TotalDelay { get; set; }
    
    [JsonPropertyName("computationTime")]
    public double? ComputationTime { get; set; }
    
    [JsonPropertyName("sequence")]
    public List<SchedulerOperation>? Sequence { get; set; }
    
    // Multi-crane mode fields
    [JsonPropertyName("maxCranesTried")]
    public int? MaxCranesTried { get; set; }
    
    [JsonPropertyName("scenarios")]
    public List<SchedulerScenario>? Scenarios { get; set; }
}

/// <summary>
/// Scheduled operation from scheduler.
/// </summary>
public class SchedulerOperation
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;
    
    [JsonPropertyName("start")]
    public int Start { get; set; }
    
    [JsonPropertyName("end")]
    public int End { get; set; }
}

/// <summary>
/// Scenario from multi-crane scheduler.
/// </summary>
public class SchedulerScenario
{
    [JsonPropertyName("cranes")]
    public int Cranes { get; set; }
    
    [JsonPropertyName("totalDelay")]
    public int TotalDelay { get; set; }
    
    [JsonPropertyName("sequence")]
    public List<SchedulerOperation> Sequence { get; set; } = new();
}

