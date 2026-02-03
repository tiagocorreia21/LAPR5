using Application.IServices;
using Application.Scheduling.Infrastructure;
using Application.Scheduling.Models;
using Domain.DTO.Scheduling;
using Microsoft.Extensions.Logging;

namespace Application.Scheduling;

/// <summary>
/// Orchestrates data gathering, scheduler invocation, and result mapping.
/// </summary>
public class SchedulingFacade : ISchedulingFacade
{
    private readonly ISchedulerHttpClient _schedulerClient;
    private readonly IVesselVisitNotificationsService _vvnService;
    private readonly ILogger<SchedulingFacade> _logger;
    // TODO: Add in Sprint C for resource allocation
    // private readonly IDockService _dockService;
    // private readonly IResourceService _resourceService;

    public SchedulingFacade(
        ISchedulerHttpClient schedulerClient,
        IVesselVisitNotificationsService vvnService,
        ILogger<SchedulingFacade> logger)
    {
        _schedulerClient = schedulerClient;
        _vvnService = vvnService;
        _logger = logger;
    }

    public async Task<RunScheduleResponseDto> RunScheduleAsync(RunScheduleRequestDto request, CancellationToken ct = default)
    {
        _logger.LogInformation(
            "Running schedule for date={Date}, algorithm={Algorithm}, multiCrane={MultiCrane}",
            request.TargetDate, request.Algorithm, request.MultiCraneMode);

        // Query approved vessel visit notifications for the target date
        var vvns = await GetApprovedVesselsForDateAsync(request.TargetDate, ct);
        
        if (vvns.Count == 0)
        {
            _logger.LogInformation("No approved vessels found for date {Date}", request.TargetDate);
            return new RunScheduleResponseDto
            {
                Mode = request.MultiCraneMode ? "multi_crane" : "single_crane",
                Algorithm = request.Algorithm.ToString(),
                Items = new List<VesselScheduleDto>(),
                Summary = new ScheduleSummaryDto { VesselCount = 0 }
            };
        }

        // Build scheduler request
        var schedulerRequest = BuildSchedulerRequest(request, vvns);

        // Call scheduler
        var schedulerResponse = await _schedulerClient.RunScheduleAsync(schedulerRequest, ct);

        // Map scheduler response to DTO
        var response = await MapSchedulerResponseAsync(schedulerResponse, vvns, request.TargetDate, ct);

        _logger.LogInformation(
            "Schedule completed successfully. Vessels={Count}, TotalDelay={Delay}min",
            response.Summary.VesselCount, response.Summary.TotalDelayMinutes);

        return response;
    }

    /// <summary>
    /// Get approved vessel visit notifications for a specific date.
    /// TODO: Currently returns all approved VVNs. Should be filtered by date range.
    /// </summary>
    private async Task<List<VesselVisitData>> GetApprovedVesselsForDateAsync(DateOnly targetDate, CancellationToken ct)
    {
        // TODO: Implement proper date filtering when repository supports it
        // For now, get all approved VVNs and filter in memory
        var allVvns = await _vvnService.GetAllVisitNotificationsAsync();
        
        var approvedVvns = allVvns
            .Where(v => v.Status == "APPROVED" || v.Status == "APROVED") // Handle typo in status
            .Where(v => 
            {
                var entryDate = DateOnly.FromDateTime(v.EntryDate);
                // Include vessels arriving on target date or slightly before/after
                return Math.Abs(entryDate.DayNumber - targetDate.DayNumber) <= 1;
            })
            .Select(v => new VesselVisitData
            {
                VvnId = v.Id ?? string.Empty,
                VesselName = v.VesselName ?? "Unknown",
                DockId = v.AssignedDockId ?? "DOCK001", // TODO: Handle unassigned dock
                DockName = v.AssignedDockName,
                ArrivalTime = v.EntryDate,
                DepartureTime = v.ExitDate ?? v.EntryDate.AddHours(24), // Default 24h if no ETD
                // Use cargo manifest if available, otherwise use volume field
                // Scheduler expects: unload/load in units of 100 TEUs (e.g., 1200 TEU = 12)
                UnloadTeus = v.CargoManifest != null && v.CargoManifest.ManifestType.ToString() == "UNLODING"
                    ? v.CargoManifest.GetTotalContainers()  // Use actual container count from manifest
                    : (v.Volume.HasValue 
                        ? v.Volume.Value / 100  // Convert TEUs to hundreds (1200 → 12)
                        : 0),
                LoadTeus = v.CargoManifest != null && v.CargoManifest.ManifestType.ToString() == "LOADING"
                    ? v.CargoManifest.GetTotalContainers()  // Use actual container count from manifest
                    : 0
            })
            .ToList();

        return approvedVvns;
    }

    /// <summary>
    /// Build scheduler request from domain data.
    /// </summary>
    private SchedulerRequest BuildSchedulerRequest(RunScheduleRequestDto request, List<VesselVisitData> vvns)
    {
        // Define reference time (start of day) for discrete time conversion
        var referenceTime = request.TargetDate.ToDateTime(TimeOnly.MinValue);

        var schedulerRequest = new SchedulerRequest
        {
            Method = MapAlgorithmToSchedulerMethod(request.Algorithm),
            MultiCranes = request.MultiCraneMode ? 1 : 0,
            Vessels = vvns.Select(v => new SchedulerVessel
            {
                Id = v.VvnId,
                Arrival = ConvertToDiscreteTime(v.ArrivalTime, referenceTime),
                Departure = ConvertToDiscreteTime(v.DepartureTime, referenceTime),
                Unload = v.UnloadTeus,
                Load = v.LoadTeus
            }).ToList()
        };

        // Add GA parameters if using genetic algorithm
        if (request.Algorithm == SchedulingAlgorithm.Genetic)
        {
            schedulerRequest.GaParams = new GeneticAlgorithmParams
            {
                Generations = request.MaxIterations ?? 50,
                TimeLimitSeconds = request.TimeLimitSeconds ?? 30
                // Use default values for other parameters
            };
        }

        return schedulerRequest;
    }

    /// <summary>
    /// Map algorithm enum to scheduler method string.
    /// </summary>
    private string MapAlgorithmToSchedulerMethod(SchedulingAlgorithm algorithm)
    {
        return algorithm switch
        {
            SchedulingAlgorithm.Optimal => "eat",          // Earliest Arrival Time
            SchedulingAlgorithm.Heuristic => "spt",        // Shortest Processing Time
            SchedulingAlgorithm.BruteForce => "bruteforce", // Brute-force exhaustive search
            SchedulingAlgorithm.Genetic => "genetic",      // Genetic algorithm (US 431)
            SchedulingAlgorithm.Auto => "eat",             // Future: auto-select
            _ => "eat"
        };
    }

    /// <summary>
    /// Convert DateTime to discrete time units (hours from reference).
    /// </summary>
    private int ConvertToDiscreteTime(DateTime dateTime, DateTime referenceTime)
    {
        var span = dateTime - referenceTime;
        return (int)Math.Round(span.TotalHours);
    }

    /// <summary>
    /// Convert discrete time units back to DateTime.
    /// </summary>
    private DateTime ConvertFromDiscreteTime(int discreteTime, DateTime referenceTime)
    {
        return referenceTime.AddHours(discreteTime);
    }

    /// <summary>
    /// Map scheduler response to application DTOs.
    /// </summary>
    private Task<RunScheduleResponseDto> MapSchedulerResponseAsync(
        SchedulerResponse schedulerResponse, 
        List<VesselVisitData> vvns,
        DateOnly targetDate,
        CancellationToken ct)
    {
        var referenceTime = targetDate.ToDateTime(TimeOnly.MinValue);
        var response = new RunScheduleResponseDto
        {
            Mode = schedulerResponse.Mode,
            Algorithm = schedulerResponse.Method
        };

        if (schedulerResponse.Mode == "multi_crane" && schedulerResponse.Scenarios != null)
        {
            // Multi-crane mode: map scenarios
            response.Scenarios = schedulerResponse.Scenarios.Select(scenario => 
                MapScenario(scenario, vvns, referenceTime)).ToList();

            // Use the best scenario (last one with delay = 0, or last one available) for Items/Summary
            var bestScenario = response.Scenarios.LastOrDefault();
            if (bestScenario != null)
            {
                response.Items = bestScenario.Sequence;
                response.Summary = CalculateSummary(bestScenario.Sequence, schedulerResponse.ComputationTime);
            }
        }
        else if (schedulerResponse.Sequence != null)
        {
            // Single-crane mode
            response.Items = MapSequence(schedulerResponse.Sequence, vvns, referenceTime);
            response.Summary = CalculateSummary(response.Items, schedulerResponse.ComputationTime);
        }

        return Task.FromResult(response);
    }

    /// <summary>
    /// Map a scenario from scheduler to DTO.
    /// </summary>
    private ScheduleScenarioDto MapScenario(SchedulerScenario scenario, List<VesselVisitData> vvns, DateTime referenceTime)
    {
        var sequence = MapSequence(scenario.Sequence, vvns, referenceTime, scenario.Cranes);
        
        return new ScheduleScenarioDto
        {
            CraneCount = scenario.Cranes,
            TotalDelayMinutes = scenario.TotalDelay * 60.0, // Convert hours to minutes
            Sequence = sequence
        };
    }

    /// <summary>
    /// Map scheduler operation sequence to vessel schedule DTOs.
    /// </summary>
    private List<VesselScheduleDto> MapSequence(
        List<SchedulerOperation> operations, 
        List<VesselVisitData> vvns, 
        DateTime referenceTime,
        int? craneCount = null)
    {
        _logger.LogInformation("Mapping {Count} operations from scheduler", operations.Count);
        
        return operations.Select(op =>
        {
            _logger.LogDebug("Operation: Id={Id}, Start={Start}, End={End}", op.Id, op.Start, op.End);
            
            var vvn = vvns.FirstOrDefault(v => v.VvnId == op.Id);
            if (vvn == null)
            {
                _logger.LogWarning("Scheduler returned unknown vessel ID: {Id}", op.Id);
                return null;
            }

            var plannedStart = ConvertFromDiscreteTime(op.Start, referenceTime);
            var plannedEnd = ConvertFromDiscreteTime(op.End + 1, referenceTime); // +1 because end is inclusive in scheduler
            
            _logger.LogDebug("Vessel {Vessel}: PlannedStart={Start}, PlannedEnd={End}, Desired={Desired}", 
                vvn.VesselName, plannedStart, plannedEnd, vvn.DepartureTime);
            
            var delayMinutes = CalculateDelay(plannedEnd, vvn.DepartureTime);

            return new VesselScheduleDto
            {
                VvnId = vvn.VvnId,
                VesselName = vvn.VesselName,
                DockId = vvn.DockId,
                DockName = vvn.DockName,
                PlannedStart = plannedStart,
                PlannedEnd = plannedEnd,
                DesiredDeparture = vvn.DepartureTime,
                Resources = new List<string>(), // TODO: Add resource assignment in Sprint C
                DelayMinutes = delayMinutes,
                CraneCount = craneCount
            };
        })
        .Where(v => v != null)
        .Cast<VesselScheduleDto>()
        .ToList();
    }

    /// <summary>
    /// Calculate delay in minutes.
    /// </summary>
    private double CalculateDelay(DateTime plannedEnd, DateTime desiredDeparture)
    {
        var delay = plannedEnd - desiredDeparture;
        return Math.Max(0, delay.TotalMinutes);
    }

    /// <summary>
    /// Calculate summary statistics.
    /// </summary>
    private ScheduleSummaryDto CalculateSummary(List<VesselScheduleDto> items, double? computationTimeSec)
    {
        var totalDelay = items.Sum(v => v.DelayMinutes);
        var avgDelay = items.Count > 0 ? totalDelay / items.Count : 0;

        return new ScheduleSummaryDto
        {
            VesselCount = items.Count,
            TotalDelayMinutes = totalDelay,
            AverageDelayMinutes = avgDelay,
            ComputationTimeMs = computationTimeSec.HasValue ? computationTimeSec.Value * 1000 : null
        };
    }
}

/// <summary>
/// Internal helper class for vessel visit data.
/// </summary>
internal class VesselVisitData
{
    public string VvnId { get; set; } = string.Empty;
    public string VesselName { get; set; } = string.Empty;
    public string DockId { get; set; } = string.Empty;
    public string? DockName { get; set; }
    public DateTime ArrivalTime { get; set; }
    public DateTime DepartureTime { get; set; }
    public int UnloadTeus { get; set; }
    public int LoadTeus { get; set; }
}

