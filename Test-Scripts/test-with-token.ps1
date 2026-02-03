<#
.SYNOPSIS
    Obtém token Auth0 e testa um endpoint da API

.DESCRIPTION
    Script que obtém um token válido do Auth0 e permite testar endpoints da API OEM

.PARAMETER Endpoint
    O endpoint da API para testar (ex: /api/oem/algorithms)

.PARAMETER Method
    Método HTTP (GET, POST, PUT, DELETE). Default: GET

.PARAMETER Body
    Corpo da requisição em JSON (para POST/PUT)

.EXAMPLE
    .\test-with-token.ps1 -Endpoint "/api/oem/algorithms"
    
.EXAMPLE
    .\test-with-token.ps1 -Endpoint "/api/oem/operation-plans/preview" -Method POST -Body '{"targetDay":"2026-01-15","algorithm":"OPTIMAL","author":"test@example.com"}'

.NOTES
    Autor: Sistema de Gestão Portuária
    Data: 2026-01-03
#>

param(
    [Parameter(Mandatory=$false)]
    [string]$Endpoint = "",
    
    [Parameter(Mandatory=$false)]
    [ValidateSet("GET", "POST", "PUT", "DELETE", "PATCH")]
    [string]$Method = "GET",
    
    [Parameter(Mandatory=$false)]
    [string]$Body = "",
    
    [Parameter(Mandatory=$false)]
    [string]$BaseUrl = "http://localhost:3000"
)

# ═══════════════════════════════════════════════════════════════════════════
# CONFIGURAÇÃO
# ═══════════════════════════════════════════════════════════════════════════

$AUTH0_DOMAIN = "dev-24t7g72wqtwqysgd.eu.auth0.com"
$AUTH0_CLIENT_ID = "nHY8yiumeaP1KQByYeSsUch9xmpnpkM0"
$AUTH0_CLIENT_SECRET = "qmUuzGTgnVO9ysePCufzC9Pj7bMd68MsUKDCQz0YQ27a-qjmc7sJfCqrEU936Jta"
$AUTH0_AUDIENCE = "https://$AUTH0_DOMAIN/api/v2/"

# ═══════════════════════════════════════════════════════════════════════════
# HEADER
# ═══════════════════════════════════════════════════════════════════════════

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║            🔐 Auth0 Token + API Tester                            ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# ═══════════════════════════════════════════════════════════════════════════
# GET TOKEN
# ═══════════════════════════════════════════════════════════════════════════

Write-Host "🔄 Step 1: Getting Auth0 token..." -ForegroundColor Yellow

$tokenBody = @{
    client_id     = $AUTH0_CLIENT_ID
    client_secret = $AUTH0_CLIENT_SECRET
    audience      = $AUTH0_AUDIENCE
    grant_type    = "client_credentials"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod `
        -Method Post `
        -Uri "https://$AUTH0_DOMAIN/oauth/token" `
        -Body $tokenBody `
        -ContentType "application/json" `
        -ErrorAction Stop
    
    $token = $response.access_token
    Write-Host "   ✅ Token obtained!" -ForegroundColor Green
    
    # Save token
    $tokenFile = Join-Path $PSScriptRoot "current-token.txt"
    $token | Out-File -FilePath $tokenFile -Encoding UTF8 -NoNewline
    Write-Host "   💾 Saved to: current-token.txt" -ForegroundColor Gray
    Write-Host ""
    
} catch {
    Write-Host "   ❌ Failed to get token: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# ═══════════════════════════════════════════════════════════════════════════
# TEST API (if endpoint provided)
# ═══════════════════════════════════════════════════════════════════════════

if ($Endpoint) {
    Write-Host "🌐 Step 2: Testing API endpoint..." -ForegroundColor Yellow
    Write-Host "   URL:    $BaseUrl$Endpoint" -ForegroundColor Gray
    Write-Host "   Method: $Method" -ForegroundColor Gray
    if ($Body) {
        Write-Host "   Body:   $Body" -ForegroundColor Gray
    }
    Write-Host ""
    
    $headers = @{
        Authorization = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    try {
        $params = @{
            Method = $Method
            Uri = "$BaseUrl$Endpoint"
            Headers = $headers
            ErrorAction = "Stop"
        }
        
        if ($Body -and ($Method -eq "POST" -or $Method -eq "PUT" -or $Method -eq "PATCH")) {
            $params.Body = $Body
        }
        
        $apiResponse = Invoke-RestMethod @params
        
        Write-Host "   ✅ API call successful!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 Response:" -ForegroundColor Yellow
        Write-Host "─────────────────────────────────────────────────────────────────" -ForegroundColor DarkGray
        $apiResponse | ConvertTo-Json -Depth 10 | Write-Host -ForegroundColor White
        Write-Host "─────────────────────────────────────────────────────────────────" -ForegroundColor DarkGray
        Write-Host ""
        
    } catch {
        Write-Host "   ❌ API call failed!" -ForegroundColor Red
        Write-Host "   Status: $($_.Exception.Response.StatusCode.value__) $($_.Exception.Response.StatusDescription)" -ForegroundColor Red
        Write-Host "   Error:  $($_.Exception.Message)" -ForegroundColor Red
        
        if ($_.ErrorDetails.Message) {
            Write-Host ""
            Write-Host "   Response body:" -ForegroundColor Yellow
            try {
                $_.ErrorDetails.Message | ConvertFrom-Json | ConvertTo-Json -Depth 5 | Write-Host -ForegroundColor Red
            } catch {
                Write-Host "   $($_.ErrorDetails.Message)" -ForegroundColor Red
            }
        }
        Write-Host ""
    }
} else {
    # Show usage examples
    Write-Host "💡 Token ready! Example API calls:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Test algorithms endpoint:" -ForegroundColor Cyan
    Write-Host "   .\test-with-token.ps1 -Endpoint '/api/oem/algorithms'" -ForegroundColor Gray
    Write-Host ""
    Write-Host "   Generate operation plans preview:" -ForegroundColor Cyan
    Write-Host '   .\test-with-token.ps1 -Endpoint "/api/oem/operation-plans/preview" -Method POST -Body ''{"targetDay":"2026-01-15","algorithm":"OPTIMAL","author":"admin@example.com"}''' -ForegroundColor Gray
    Write-Host ""
    Write-Host "   Search operation plans:" -ForegroundColor Cyan
    Write-Host "   .\test-with-token.ps1 -Endpoint '/api/oem/operation-plans?from=2026-01-01&to=2026-01-31'" -ForegroundColor Gray
    Write-Host ""
    Write-Host "   Confirm operation plans:" -ForegroundColor Cyan
    Write-Host '   .\test-with-token.ps1 -Endpoint "/api/oem/operation-plans/confirm" -Method POST -Body ''{"targetDay":"2026-01-15","algorithm":"OPTIMAL","author":"admin@example.com"}''' -ForegroundColor Gray
    Write-Host ""
}

# ═══════════════════════════════════════════════════════════════════════════
# FOOTER
# ═══════════════════════════════════════════════════════════════════════════

Write-Host "📖 Other usage options:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Use in PowerShell:" -ForegroundColor Cyan
Write-Host '   $token = Get-Content ".\current-token.txt"' -ForegroundColor Gray
Write-Host '   $headers = @{ Authorization = "Bearer $token" }' -ForegroundColor Gray
Write-Host '   Invoke-RestMethod -Uri "http://localhost:3000/api/oem/algorithms" -Headers $headers' -ForegroundColor Gray
Write-Host ""
Write-Host "   Use in cURL:" -ForegroundColor Cyan
Write-Host '   curl -H "Authorization: Bearer $(cat current-token.txt)" http://localhost:3000/api/oem/algorithms' -ForegroundColor Gray
Write-Host ""

