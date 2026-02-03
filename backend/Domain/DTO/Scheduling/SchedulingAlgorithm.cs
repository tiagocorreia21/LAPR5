using System.Text.Json.Serialization;

namespace Domain.DTO.Scheduling;

/// <summary>
/// Scheduling algorithm options for Sprint B.
/// Genetic and Auto are reserved for future Sprint C implementation.
/// </summary>
[JsonConverter(typeof(JsonStringEnumConverter))]
public enum SchedulingAlgorithm
{
    /// <summary>
    /// Earliest Arrival Time (EAT) heuristic - schedules vessels in order of arrival.
    /// </summary>
    Optimal,
    
    /// <summary>
    /// Shortest Processing Time (SPT) heuristic - schedules vessels by shortest operation time.
    /// </summary>
    Heuristic,
    
    /// <summary>
    /// Brute-force optimal search (exhaustive permutation evaluation).
    /// WARNING: O(n!) complexity. Only use for small problems (≤8 vessels).
    /// Automatically falls back to EAT heuristic if vessel count exceeds safety limit.
    /// </summary>
    BruteForce,
    
    /// <summary>
    /// Genetic algorithm optimization (Sprint C).
    /// </summary>
    Genetic,
    
    /// <summary>
    /// Automatic algorithm selection (Sprint C).
    /// </summary>
    Auto
}

