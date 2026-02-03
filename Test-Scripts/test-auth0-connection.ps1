# Auth0 Management API Connection Test Script
# This script tests if your Auth0 Management API credentials are correct

$domain = "dev-24t7g72wqtwqysgd.eu.auth0.com"
$clientId = "nHY8yiumeaP1KQByYeSsUch9xmpnpkM0"
$clientSecret = "qmUuzGTgnVO9ysePCufzC9Pj7bMd68MsUKDCQz0YQ27a-qjmc7sJfCqrEU936Jta"

Write-Host "╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║          Auth0 Management API Connection Test                    ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

Write-Host "📝 Configuration:" -ForegroundColor Yellow
Write-Host "   Domain:    $domain"
Write-Host "   ClientId:  $clientId"
Write-Host "   Secret:    $($clientSecret.Substring(0,10))..." 
Write-Host ""

# Step 1: Get Management API Token
Write-Host "🔐 Step 1: Requesting Management API token..." -ForegroundColor Cyan
$tokenBody = @{
    client_id = $clientId
    client_secret = $clientSecret
    audience = "https://$domain/api/v2/"
    grant_type = "client_credentials"
} | ConvertTo-Json

try {
    $tokenResponse = Invoke-RestMethod -Method Post -Uri "https://$domain/oauth/token" -Body $tokenBody -ContentType "application/json" -ErrorAction Stop
    Write-Host "   ✅ Token obtained successfully!" -ForegroundColor Green
    $token = $tokenResponse.access_token
    Write-Host "   Token (first 20 chars): $($token.Substring(0,20))..." -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "   ❌ Failed to get token!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.ErrorDetails.Message) {
        $errorObj = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "   Error Code: $($errorObj.error)" -ForegroundColor Red
        Write-Host "   Description: $($errorObj.error_description)" -ForegroundColor Red
        
        Write-Host ""
        Write-Host "💡 Common Solutions:" -ForegroundColor Yellow
        if ($errorObj.error -eq "unauthorized_client") {
            Write-Host "   1. This is a Machine-to-Machine (M2M) application, not a SPA" -ForegroundColor Yellow
            Write-Host "   2. The M2M application is authorized for Auth0 Management API" -ForegroundColor Yellow
            Write-Host "   3. Client ID and Secret are correct" -ForegroundColor Yellow
        }
        elseif ($errorObj.error -eq "access_denied") {
            Write-Host "   1. Grant required scopes to your M2M application" -ForegroundColor Yellow
            Write-Host "   2. Go to: Auth0 Dashboard → APIs → Auth0 Management API" -ForegroundColor Yellow
            Write-Host "   3. Machine to Machine Applications → Find your app → Add scopes" -ForegroundColor Yellow
        }
    }
    
    exit 1
}

# Step 2: Test Listing Users
Write-Host "📋 Step 2: Testing user list endpoint..." -ForegroundColor Cyan
$headers = @{
    Authorization = "Bearer $token"
}

try {
    $users = Invoke-RestMethod -Method Get -Uri "https://$domain/api/v2/users?per_page=5" -Headers $headers -ErrorAction Stop
    Write-Host "   ✅ Successfully listed users!" -ForegroundColor Green
    Write-Host "   Found $($users.length) users (max 5 shown)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "   ❌ Failed to list users!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Hint: The M2M application needs 'read:users' scope" -ForegroundColor Yellow
    Write-Host ""
}

# Step 3: Test Listing Roles
Write-Host "🎭 Step 3: Testing roles endpoint..." -ForegroundColor Cyan
try {
    $roles = Invoke-RestMethod -Method Get -Uri "https://$domain/api/v2/roles" -Headers $headers -ErrorAction Stop
    Write-Host "   ✅ Successfully listed roles!" -ForegroundColor Green
    Write-Host "   Found $($roles.length) roles:" -ForegroundColor Gray
    foreach ($role in $roles) {
        Write-Host "      - $($role.name) (ID: $($role.id))" -ForegroundColor Gray
    }
    Write-Host ""
} catch {
    Write-Host "   ❌ Failed to list roles!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Hint: The M2M application needs 'read:roles' scope" -ForegroundColor Yellow
    Write-Host ""
}

# Step 4: Check Scopes
Write-Host "🔍 Step 4: Checking granted scopes..." -ForegroundColor Cyan
try {
    # Decode JWT to see scopes (simple base64 decode of payload)
    $tokenParts = $token.Split('.')
    $payload = $tokenParts[1]
    # Add padding if needed
    while ($payload.Length % 4 -ne 0) { $payload += "=" }
    $payloadJson = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($payload))
    $payloadObj = $payloadJson | ConvertFrom-Json
    
    Write-Host "   Granted scopes:" -ForegroundColor Gray
    $scopes = $payloadObj.scope -split ' '
    foreach ($scope in $scopes) {
        $icon = if ($scope -match "create:users|read:users|update:users|create:user_tickets|read:roles|update:roles|create:role_members") { "✅" } else { "  " }
        Write-Host "      $icon $scope" -ForegroundColor Gray
    }
    Write-Host ""
    
    # Check required scopes
    $requiredScopes = @("create:users", "read:users", "create:user_tickets", "read:roles", "update:roles", "create:role_members")
    $missingScopes = $requiredScopes | Where-Object { $scopes -notcontains $_ }
    
    if ($missingScopes.Count -gt 0) {
        Write-Host "   ⚠️  Missing required scopes:" -ForegroundColor Yellow
        foreach ($scope in $missingScopes) {
            Write-Host "      - $scope" -ForegroundColor Yellow
        }
        Write-Host ""
        Write-Host "   Add these scopes in Auth0 Dashboard:" -ForegroundColor Yellow
        Write-Host "   Applications → APIs → Auth0 Management API → Machine to Machine Applications" -ForegroundColor Yellow
    } else {
        Write-Host "   ✅ All required scopes are granted!" -ForegroundColor Green
    }
    Write-Host ""
} catch {
    Write-Host "   ⚠️  Could not decode token to check scopes" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                     Test Summary                                  ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

if ($token) {
    Write-Host "✅ Auth0 Management API connection is working!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Make sure the backend is using these same credentials" -ForegroundColor Yellow
    Write-Host "2. Restart the backend: dotnet run" -ForegroundColor Yellow
    Write-Host "3. Try creating a user from the frontend" -ForegroundColor Yellow
} else {
    Write-Host "❌ Auth0 Management API connection failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please:" -ForegroundColor Yellow
    Write-Host "1. Verify the credentials in this script match your Auth0 M2M application" -ForegroundColor Yellow
    Write-Host "2. Check that the M2M application is authorized for Auth0 Management API" -ForegroundColor Yellow
    Write-Host "3. Add required scopes (see AUTH0_MANAGEMENT_API_TROUBLESHOOTING.md)" -ForegroundColor Yellow
}
Write-Host ""

