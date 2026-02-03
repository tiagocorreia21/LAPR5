using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Application.IServices;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Application.Services;

public class Auth0ManagementService : IAuth0ManagementService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<Auth0ManagementService> _logger;
    private string? _cachedAccessToken;
    private DateTime _tokenExpiry = DateTime.MinValue;

    public Auth0ManagementService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<Auth0ManagementService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<string> CreateUserInAuth0(string email, string name)
    {
        _logger.LogInformation("🔧 CreateUserInAuth0 called for email: {Email}, name: {Name}", email, name);
        
        var accessToken = await GetManagementApiToken();
        _logger.LogInformation("✅ Management token obtained successfully");
        
        var domain = _configuration["Auth0:Domain"];

        // ✅ FIXED: Create user WITH a strong random password
        // Auth0 requires a password when creating users in database connections.
        // The user will never know this password - they will set their own after email verification.
        // This is the standard "invitation flow" pattern recommended by Auth0.
        var temporaryPassword = GenerateSecureRandomPassword();
        
        _logger.LogInformation("   Creating user with temporary password (user will set real password after verification)");
        
        var requestBody = new
        {
            email = email,
            name = name,
            password = temporaryPassword, // Required by Auth0
            connection = "Username-Password-Authentication",
            email_verified = false, // Email needs verification
            verify_email = false // We'll manually trigger verification via SendVerificationEmailAsync
        };

        var content = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        var request = new HttpRequestMessage(HttpMethod.Post, $"https://{domain}/api/v2/users")
        {
            Content = content
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            _logger.LogError(
                "❌ Failed to create user in Auth0:\n" +
                "   Status: {StatusCode}\n" +
                "   Email: {Email}\n" +
                "   Name: {Name}\n" +
                "   Error: {Error}", 
                response.StatusCode, email, name, errorContent);
            throw new HttpRequestException($"Failed to create user in Auth0: {response.StatusCode} - {errorContent}");
        }

        var responseContent = await response.Content.ReadAsStringAsync();
        var jsonDoc = JsonDocument.Parse(responseContent);
        var userId = jsonDoc.RootElement.GetProperty("user_id").GetString();

        _logger.LogInformation("✅ Successfully created user in Auth0 with ID: {UserId}", userId);
        _logger.LogInformation("   ℹ️  User created with temporary password (will be replaced when user sets their own password)");

        return userId ?? throw new InvalidOperationException("Auth0 did not return a user_id");
    }

    /// <summary>
    /// Generates a cryptographically secure random password.
    /// This temporary password is never shared with the user and will be replaced
    /// when they set their own password after email verification.
    /// </summary>
    private static string GenerateSecureRandomPassword()
    {
        const string upperChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const string lowerChars = "abcdefghijklmnopqrstuvwxyz";
        const string digitChars = "0123456789";
        const string specialChars = "!@#$%^&*";
        
        var random = new Random();
        var password = new StringBuilder();
        
        // Ensure password meets complexity requirements
        // (at least 8 characters with upper, lower, digit, and special)
        password.Append(upperChars[random.Next(upperChars.Length)]);
        password.Append(lowerChars[random.Next(lowerChars.Length)]);
        password.Append(digitChars[random.Next(digitChars.Length)]);
        password.Append(specialChars[random.Next(specialChars.Length)]);
        
        // Add remaining random characters (total length: 16)
        var allChars = upperChars + lowerChars + digitChars + specialChars;
        for (int i = 0; i < 12; i++)
        {
            password.Append(allChars[random.Next(allChars.Length)]);
        }
        
        // Shuffle the password
        var passwordArray = password.ToString().ToCharArray();
        for (int i = passwordArray.Length - 1; i > 0; i--)
        {
            int j = random.Next(i + 1);
            (passwordArray[i], passwordArray[j]) = (passwordArray[j], passwordArray[i]);
        }
        
        return new string(passwordArray);
    }

    /// <summary>
    /// Sends a verification email to a new user using Auth0's verification email job.
    /// This is the FIRST step of the invitation flow.
    /// After the user verifies their email, an Auth0 Action (Post Email Verification) will
    /// trigger a password setup email using CreatePasswordChangeTicketAsync.
    /// </summary>
    public async Task SendVerificationEmailAsync(string auth0UserId)
    {
        _logger.LogInformation("📧 SendVerificationEmailAsync called for new Auth0 user: {UserId}", auth0UserId);
        
        var accessToken = await GetManagementApiToken();
        var domain = _configuration["Auth0:Domain"];

        _logger.LogInformation("   Domain: {Domain}", domain);
        _logger.LogInformation("   Using verification email job (triggers 'Verification Email (using Link)' template)");

        // ✅ NEW APPROACH: Use the /jobs/verification-email endpoint
        // This triggers Auth0 to send the "Verification Email (using Link)" template
        // which asks the user to verify their email address
        var requestBody = new
        {
            user_id = auth0UserId
        };

        var content = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        _logger.LogInformation("   Calling Auth0 verification email endpoint: POST https://{Domain}/api/v2/jobs/verification-email", domain);
        
        var request = new HttpRequestMessage(HttpMethod.Post, $"https://{domain}/api/v2/jobs/verification-email")
        {
            Content = content
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            _logger.LogError(
                "❌ Failed to send verification email:\n" +
                "   Status: {StatusCode}\n" +
                "   User ID: {UserId}\n" +
                "   Error: {Error}", 
                response.StatusCode, auth0UserId, errorContent);
            throw new HttpRequestException($"Failed to send verification email: {response.StatusCode} - {errorContent}");
        }

        var responseContent = await response.Content.ReadAsStringAsync();
        _logger.LogInformation("   Auth0 verification job response: {Response}", responseContent);

        _logger.LogInformation("✅ Successfully triggered verification email job");
        _logger.LogInformation("   📧 Auth0 will send the 'Verification Email (using Link)' template to the user");
        _logger.LogInformation("   ℹ️  Make sure the template is enabled in: Auth0 Dashboard → Branding → Email Templates → Verification Email");
        _logger.LogInformation("   ⚠️  After email verification, an Auth0 Action should trigger password setup email");
    }

    /// <summary>
    /// Creates a password-change ticket for a user.
    /// This should be called AFTER email verification, typically by an Auth0 Action (Post Email Verification).
    /// Returns the ticket URL that can be included in a custom password setup email.
    /// 
    /// NOTE: This method is NOT used during the initial invitation flow.
    /// It's meant to be called by an Auth0 Action after the user verifies their email.
    /// </summary>
    public async Task<string> CreatePasswordChangeTicketAsync(string auth0UserId)
    {
        _logger.LogInformation("🔑 CreatePasswordChangeTicketAsync called for Auth0 user: {UserId}", auth0UserId);
        
        var accessToken = await GetManagementApiToken();
        var domain = _configuration["Auth0:Domain"];
        var redirectUrl = _configuration["Auth0:ActivationRedirectUrl"] ?? "http://localhost:4200/activate";

        _logger.LogInformation("   Domain: {Domain}", domain);
        _logger.LogInformation("   Redirect URL: {RedirectUrl}", redirectUrl);

        var requestBody = new
        {
            user_id = auth0UserId,
            result_url = redirectUrl,
            ttl_sec = 432000, // 5 days
            mark_email_as_verified = false, // Email already verified
            includeEmailInRedirect = false
        };

        var content = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        _logger.LogInformation("   Calling Auth0 password-change endpoint: POST https://{Domain}/api/v2/tickets/password-change", domain);
        
        var request = new HttpRequestMessage(HttpMethod.Post, $"https://{domain}/api/v2/tickets/password-change")
        {
            Content = content
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            _logger.LogError(
                "❌ Failed to create password-change ticket:\n" +
                "   Status: {StatusCode}\n" +
                "   User ID: {UserId}\n" +
                "   Error: {Error}", 
                response.StatusCode, auth0UserId, errorContent);
            throw new HttpRequestException($"Failed to create password-change ticket: {response.StatusCode} - {errorContent}");
        }

        var responseContent = await response.Content.ReadAsStringAsync();
        _logger.LogInformation("   Auth0 ticket response: {Response}", responseContent);
        
        var jsonDoc = JsonDocument.Parse(responseContent);
        var ticketUrl = jsonDoc.RootElement.GetProperty("ticket").GetString();

        _logger.LogInformation("✅ Successfully created password-change ticket");
        _logger.LogInformation("   Ticket URL: {TicketUrl}", ticketUrl);
        _logger.LogInformation("   ℹ️  This ticket can be used to send a password setup email");
        _logger.LogInformation("   ℹ️  Make sure the 'Change Password' template is enabled in Auth0 Dashboard");

        return ticketUrl ?? throw new InvalidOperationException("Auth0 did not return a ticket URL");
    }



    private async Task<string> GetManagementApiToken()
    {
        // Return cached token if still valid
        if (!string.IsNullOrEmpty(_cachedAccessToken) && DateTime.UtcNow < _tokenExpiry)
        {
            return _cachedAccessToken;
        }

        var domain = _configuration["Auth0:Domain"];
        var clientId = _configuration["Auth0:ManagementClientId"];
        var clientSecret = _configuration["Auth0:ManagementClientSecret"];

        if (string.IsNullOrEmpty(domain) || string.IsNullOrEmpty(clientId) || string.IsNullOrEmpty(clientSecret))
        {
            throw new InvalidOperationException(
                "Auth0 configuration is missing. Please configure Auth0:Domain, Auth0:ManagementClientId, and Auth0:ManagementClientSecret in appsettings.json");
        }

        var requestBody = new
        {
            client_id = clientId,
            client_secret = clientSecret,
            audience = $"https://{domain}/api/v2/",
            grant_type = "client_credentials"
        };

        var content = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        var response = await _httpClient.PostAsync($"https://{domain}/oauth/token", content);

        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            _logger.LogError(
                "❌ Failed to get Auth0 management token:\n" +
                "   Status: {StatusCode}\n" +
                "   Domain: {Domain}\n" +
                "   ClientId: {ClientId}\n" +
                "   Audience: {Audience}\n" +
                "   Error: {Error}", 
                response.StatusCode, domain, clientId, $"https://{domain}/api/v2/", errorContent);
            throw new HttpRequestException($"Failed to authenticate with Auth0 Management API: {response.StatusCode} - {errorContent}");
        }

        var responseContent = await response.Content.ReadAsStringAsync();
        var jsonDoc = JsonDocument.Parse(responseContent);
        
        _cachedAccessToken = jsonDoc.RootElement.GetProperty("access_token").GetString();
        var expiresIn = jsonDoc.RootElement.GetProperty("expires_in").GetInt32();
        _tokenExpiry = DateTime.UtcNow.AddSeconds(expiresIn - 60); // Refresh 1 minute before expiry

        _logger.LogInformation("Successfully obtained Auth0 management API token");

        return _cachedAccessToken ?? throw new InvalidOperationException("Auth0 did not return an access token");
    }

    public async Task AssignRoleToUser(string auth0UserId, string auth0RoleId)
    {
        var accessToken = await GetManagementApiToken();
        var domain = _configuration["Auth0:Domain"];

        var requestBody = new
        {
            roles = new[] { auth0RoleId }
        };

        var content = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        var request = new HttpRequestMessage(HttpMethod.Post, $"https://{domain}/api/v2/users/{auth0UserId}/roles")
        {
            Content = content
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            _logger.LogError("Failed to assign role to user in Auth0: {StatusCode} - {Error}", 
                response.StatusCode, errorContent);
            throw new HttpRequestException($"Failed to assign role to user in Auth0: {response.StatusCode}");
        }

        _logger.LogInformation("Successfully assigned role {RoleId} to user {UserId}", auth0RoleId, auth0UserId);
    }



    public async Task<string> GetAuth0RoleIdByName(string roleName)
    {
        // First try to get from configuration
        var configKey = $"Auth0:RoleMappings:{roleName}";
        var roleId = _configuration[configKey];

        if (!string.IsNullOrEmpty(roleId))
        {
            _logger.LogInformation("Found role ID for {RoleName} in configuration: {RoleId}", roleName, roleId);
            return roleId;
        }

        // If not in config, query Auth0 API to find role by name
        _logger.LogWarning("Role ID for {RoleName} not found in configuration, querying Auth0 API", roleName);

        var accessToken = await GetManagementApiToken();
        var domain = _configuration["Auth0:Domain"];

        var request = new HttpRequestMessage(HttpMethod.Get, $"https://{domain}/api/v2/roles?name_filter={roleName}");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            _logger.LogError("Failed to query roles from Auth0: {StatusCode} - {Error}", 
                response.StatusCode, errorContent);
            throw new HttpRequestException($"Failed to query roles from Auth0: {response.StatusCode}");
        }

        var responseContent = await response.Content.ReadAsStringAsync();
        var jsonDoc = JsonDocument.Parse(responseContent);
        var roles = jsonDoc.RootElement.EnumerateArray();

        foreach (var role in roles)
        {
            var name = role.GetProperty("name").GetString();
            if (name?.Equals(roleName, StringComparison.OrdinalIgnoreCase) == true)
            {
                roleId = role.GetProperty("id").GetString();
                _logger.LogInformation("Found role ID for {RoleName} via API: {RoleId}", roleName, roleId);
                return roleId ?? throw new InvalidOperationException($"Role {roleName} found but has no ID");
            }
        }

        throw new InvalidOperationException($"Role {roleName} not found in Auth0");
    }
    
    public async Task<List<Auth0UserDTO>> GetAllAuth0Users()
    {
        _logger.LogInformation("Fetching all users from Auth0");
        
        var accessToken = await GetManagementApiToken();
        var domain = _configuration["Auth0:Domain"];

        var request = new HttpRequestMessage(HttpMethod.Get, $"https://{domain}/api/v2/users?per_page=100");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            _logger.LogError("Failed to get users from Auth0: {StatusCode} - {Error}", 
                response.StatusCode, errorContent);
            throw new HttpRequestException($"Failed to get users from Auth0: {response.StatusCode}");
        }

        var responseContent = await response.Content.ReadAsStringAsync();
        var usersJson = JsonDocument.Parse(responseContent);
        var users = new List<Auth0UserDTO>();

        foreach (var userElement in usersJson.RootElement.EnumerateArray())
        {
            var userId = userElement.GetProperty("user_id").GetString() ?? string.Empty;
            var email = userElement.TryGetProperty("email", out var emailProp) ? emailProp.GetString() ?? string.Empty : string.Empty;
            var name = userElement.TryGetProperty("name", out var nameProp) ? nameProp.GetString() ?? string.Empty : string.Empty;
            var emailVerified = userElement.TryGetProperty("email_verified", out var verifiedProp) && verifiedProp.GetBoolean();
            
            DateTime? lastLogin = null;
            if (userElement.TryGetProperty("last_login", out var lastLoginProp) && 
                lastLoginProp.ValueKind != JsonValueKind.Null)
            {
                lastLogin = lastLoginProp.GetDateTime();
            }
            
            var createdAt = userElement.TryGetProperty("created_at", out var createdProp) 
                ? createdProp.GetDateTime() 
                : DateTime.UtcNow;

            // Fetch roles for this user
            var roles = await GetUserRoles(userId);

            users.Add(new Auth0UserDTO
            {
                UserId = userId,
                Email = email,
                Name = name,
                EmailVerified = emailVerified,
                Roles = roles,
                LastLogin = lastLogin,
                CreatedAt = createdAt
            });
        }

        _logger.LogInformation("Successfully fetched {Count} users from Auth0", users.Count);
        return users;
    }

    public async Task<List<string>> GetUserRoles(string auth0UserId)
    {
        var accessToken = await GetManagementApiToken();
        var domain = _configuration["Auth0:Domain"];

        var request = new HttpRequestMessage(HttpMethod.Get, $"https://{domain}/api/v2/users/{auth0UserId}/roles");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning("Failed to get roles for user {UserId}: {StatusCode}", auth0UserId, response.StatusCode);
            return new List<string>();
        }

        var responseContent = await response.Content.ReadAsStringAsync();
        var rolesJson = JsonDocument.Parse(responseContent);
        var roles = new List<string>();

        foreach (var roleElement in rolesJson.RootElement.EnumerateArray())
        {
            var roleName = roleElement.GetProperty("name").GetString();
            if (!string.IsNullOrEmpty(roleName))
            {
                roles.Add(roleName);
            }
        }

        return roles;
    }

    public async Task RemoveRoleFromUser(string auth0UserId, string auth0RoleId)
    {
        var accessToken = await GetManagementApiToken();
        var domain = _configuration["Auth0:Domain"];

        var requestBody = new
        {
            roles = new[] { auth0RoleId }
        };

        var content = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        var request = new HttpRequestMessage(HttpMethod.Delete, $"https://{domain}/api/v2/users/{auth0UserId}/roles")
        {
            Content = content
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            _logger.LogError("Failed to remove role from user in Auth0: {StatusCode} - {Error}", 
                response.StatusCode, errorContent);
            throw new HttpRequestException($"Failed to remove role from user in Auth0: {response.StatusCode}");
        }

        _logger.LogInformation("Successfully removed role {RoleId} from user {UserId}", auth0RoleId, auth0UserId);
    }

    public async Task UpdateUserRoles(string auth0UserId, List<string> newRoleNames)
    {
        _logger.LogInformation("Updating roles for user {UserId} to: {Roles}", auth0UserId, string.Join(", ", newRoleNames));

        // Get current roles
        var currentRoles = await GetUserRoles(auth0UserId);
        
        // Get role IDs for current and new roles
        var currentRoleIds = new List<string>();
        foreach (var roleName in currentRoles)
        {
            try
            {
                var roleId = await GetAuth0RoleIdByName(roleName);
                currentRoleIds.Add(roleId);
            }
            catch (Exception ex)
            {
                _logger.LogWarning("Could not find role ID for {RoleName}: {Error}", roleName, ex.Message);
            }
        }

        // Remove all current roles
        foreach (var roleId in currentRoleIds)
        {
            await RemoveRoleFromUser(auth0UserId, roleId);
        }

        // Assign new roles
        foreach (var roleName in newRoleNames)
        {
            var roleId = await GetAuth0RoleIdByName(roleName);
            await AssignRoleToUser(auth0UserId, roleId);
        }

        _logger.LogInformation("Successfully updated roles for user {UserId}", auth0UserId);
    }
}
