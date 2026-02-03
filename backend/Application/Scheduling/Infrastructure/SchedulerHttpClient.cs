using System.Text;
using System.Text.Json;
using Application.Scheduling.Models;
using Microsoft.Extensions.Logging;

namespace Application.Scheduling.Infrastructure;

/// <summary>
/// HTTP client for communicating with the Prolog scheduler service.
/// Handles serialization/deserialization and error handling.
/// </summary>
public interface ISchedulerHttpClient
{
    Task<SchedulerResponse> RunScheduleAsync(SchedulerRequest request, CancellationToken ct = default);
}

public class SchedulerHttpClient : ISchedulerHttpClient
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<SchedulerHttpClient> _logger;

    public SchedulerHttpClient(HttpClient httpClient, ILogger<SchedulerHttpClient> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<SchedulerResponse> RunScheduleAsync(SchedulerRequest request, CancellationToken ct = default)
    {
        try
        {
            _logger.LogInformation(
                "Calling scheduler with method={Method}, multiCranes={MultiCranes}, vessels={VesselCount}",
                request.Method, request.MultiCranes, request.Vessels.Count);

            var json = JsonSerializer.Serialize(request, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

            var content = new StringContent(json, Encoding.UTF8, "application/json");
            
            var response = await _httpClient.PostAsync("/schedule_vessels", content, ct);
            response.EnsureSuccessStatusCode();

            var responseJson = await response.Content.ReadAsStringAsync(ct);
            
            var result = JsonSerializer.Deserialize<SchedulerResponse>(responseJson, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

            if (result == null)
            {
                throw new InvalidOperationException("Scheduler returned null response");
            }

            _logger.LogInformation(
                "Scheduler completed successfully. Mode={Mode}, Method={Method}",
                result.Mode, result.Method);

            return result;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Failed to communicate with scheduler service");
            throw new InvalidOperationException(
                "Unable to communicate with the scheduling service. Please ensure the Prolog scheduler is running.", ex);
        }
        catch (JsonException ex)
        {
            _logger.LogError(ex, "Failed to parse scheduler response");
            throw new InvalidOperationException("Received invalid response from scheduler service", ex);
        }
    }
}

