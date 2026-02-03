using System.Text.Json.Serialization;

namespace Application.Scheduling.Models;

/// <summary>
/// Model for scheduler HTTP request.
/// Maps to the Prolog scheduler's expected JSON format.
/// </summary>
public class SchedulerRequest
{
    [JsonPropertyName("method")]
    public string Method { get; set; } = "eat";
    
    [JsonPropertyName("multiCranes")]
    public int MultiCranes { get; set; } = 0;
    
    [JsonPropertyName("vessels")]
    public List<SchedulerVessel> Vessels { get; set; } = new();
    
    [JsonPropertyName("gaParams")]
    public GeneticAlgorithmParams? GaParams { get; set; }
}

/// <summary>
/// Genetic Algorithm parameters for the scheduler.
/// </summary>
public class GeneticAlgorithmParams
{
    [JsonPropertyName("population_size")]
    public int PopulationSize { get; set; } = 50;
    
    [JsonPropertyName("generations")]
    public int Generations { get; set; } = 50;
    
    [JsonPropertyName("mutation_rate")]
    public double MutationRate { get; set; } = 0.1;
    
    [JsonPropertyName("crossover_rate")]
    public double CrossoverRate { get; set; } = 0.8;
    
    [JsonPropertyName("tournament_size")]
    public int TournamentSize { get; set; } = 3;
    
    [JsonPropertyName("time_limit_seconds")]
    public int TimeLimitSeconds { get; set; } = 30;
}

/// <summary>
/// Vessel data for scheduler request.
/// </summary>
public class SchedulerVessel
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;
    
    [JsonPropertyName("arrival")]
    public int Arrival { get; set; }
    
    [JsonPropertyName("departure")]
    public int Departure { get; set; }
    
    [JsonPropertyName("unload")]
    public int Unload { get; set; }
    
    [JsonPropertyName("load")]
    public int Load { get; set; }
}

