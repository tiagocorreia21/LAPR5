using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Text;
using System.Text.Json;

namespace Application.Services;

/// <summary>
/// Service to handle user invitations by sending a password setup email via Auth0.
/// Uses Auth0's /dbconnections/change_password endpoint to trigger the "Reset your password" email.
/// </summary>
public class Auth0InvitationService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<Auth0InvitationService> _logger;

    public Auth0InvitationService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<Auth0InvitationService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    /// <summary>
    /// Sends a password setup email to the invited user via Auth0's Authentication API.
    /// This triggers Auth0 to send the "Reset your password" email with a link
    /// that redirects to the login page after the password is set.
    /// </summary>
    /// <param name="email">The email address of the invited user</param>
    public async Task SendPasswordSetupInstructionsAsync(string email)
    {
        var domain = _configuration["Auth0:Domain"];
        var clientId = _configuration["Auth0:ClientId"]; // Frontend SPA Client ID
        var connection = _configuration["Auth0:DbConnection"] ?? "Username-Password-Authentication";

        var url = $"https://{domain}/dbconnections/change_password";

        var payload = new
        {
            client_id = clientId,
            email = email,
            connection = connection
        };

        var json = JsonSerializer.Serialize(payload);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        _logger.LogInformation("📧 Sending password setup email to {Email} via Auth0", email);
        _logger.LogInformation("   Endpoint: {Url}", url);
        _logger.LogInformation("   Client ID: {ClientId}", clientId);
        _logger.LogInformation("   Connection: {Connection}", connection);

        try
        {
            var response = await _httpClient.PostAsync(url, content);
            var responseBody = await response.Content.ReadAsStringAsync();

            if (response.IsSuccessStatusCode)
            {
                _logger.LogInformation("✅ Password setup email sent successfully to {Email}", email);
                _logger.LogInformation("   Auth0 response: {Response}", responseBody);
                _logger.LogInformation("   📬 User should receive email shortly with password setup link");
            }
            else
            {
                _logger.LogError("❌ Failed to send password setup email to {Email}", email);
                _logger.LogError("   Status: {StatusCode}", response.StatusCode);
                _logger.LogError("   Response: {Response}", responseBody);
                throw new InvalidOperationException(
                    $"Auth0 change_password API failed: {response.StatusCode} - {responseBody}");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ Exception while sending password setup email to {Email}", email);
            throw;
        }
    }

    /// <summary>
    /// Legacy method name kept for backward compatibility.
    /// </summary>
    [Obsolete("Use SendPasswordSetupInstructionsAsync instead")]
    public Task SendPasswordSetupEmailAsync(string email)
    {
        return SendPasswordSetupInstructionsAsync(email);
    }
}
