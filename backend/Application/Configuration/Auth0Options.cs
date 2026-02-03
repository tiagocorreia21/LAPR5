namespace Application.Configuration;

/// <summary>
/// Configuration options for Auth0 Authentication API.
/// Used for sending password setup emails via the /dbconnections/change_password endpoint.
/// </summary>
public class Auth0Options
{
    /// <summary>
    /// Auth0 tenant domain (e.g., "dev-xxx.eu.auth0.com")
    /// </summary>
    public string Domain { get; set; } = default!;

    /// <summary>
    /// Client ID of the SPA/Frontend application in Auth0
    /// (NOT the Management API M2M client)
    /// </summary>
    public string ClientId { get; set; } = default!;

    /// <summary>
    /// Database connection name (typically "Username-Password-Authentication")
    /// </summary>
    public string DbConnection { get; set; } = "Username-Password-Authentication";

    /// <summary>
    /// URL where the user should be redirected after setting their password
    /// </summary>
    public string ActivationRedirectUrl { get; set; } = "http://localhost:4200/activate";
}

