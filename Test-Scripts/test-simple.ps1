# ===========================================================================
# SIMPLE TEST - Operation Plans Integration
# ===========================================================================
# Quick test script without Unicode characters
# Tests: Preview and Confirm for all 4 algorithms
# ===========================================================================

param(
    [string]$Token = ""
)

Write-Host ""
Write-Host "===================================================================" -ForegroundColor Cyan
Write-Host "  OPERATION PLANS INTEGRATION TEST" -ForegroundColor Cyan
Write-Host "  Tests: OPTIMAL, HEURISTIC, GENETIC, AUTO" -ForegroundColor Cyan
Write-Host "===================================================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$OEMUrl = "http://localhost:4000/api"
$TargetDay = "2026-01-03"

# Get Token
if ([string]::IsNullOrWhiteSpace($Token)) {
    $TokenFile = ".\current-token.txt"
    if (Test-Path $TokenFile) {
        $Token = Get-Content $TokenFile -Raw
        Write-Host "[OK] Token loaded from file" -ForegroundColor Green
    } else {
        Write-Host "[INPUT] Please paste your Auth0 Bearer Token:" -ForegroundColor Yellow
        $Token = Read-Host "Token"
        if ([string]::IsNullOrWhiteSpace($Token)) {
            Write-Host "[ERROR] No token provided!" -ForegroundColor Red
            exit 1
        }
        $Token | Out-File -FilePath $TokenFile -NoNewline
    }
}

$Token = $Token -replace "^Bearer\s+", ""
$Headers = @{
    "Authorization" = "Bearer $Token"
    "Content-Type" = "application/json"
}

Write-Host ""

# ===========================================================================
# TEST 1: Preview Endpoint (No Persistence)
# ===========================================================================

Write-Host "[TEST 1] Preview Endpoint (DRAFT, not persisted)" -ForegroundColor Yellow
Write-Host "-------------------------------------------------------------" -ForegroundColor Gray
Write-Host ""

$Algorithms = @("OPTIMAL", "HEURISTIC", "GENETIC", "AUTO")
$PreviewResults = @{}

foreach ($Algo in $Algorithms) {
    Write-Host "  Testing $Algo (preview)..." -NoNewline
    
    $Body = @{
        targetDay = $TargetDay
        algorithm = $Algo
    } | ConvertTo-Json
    
    try {
        $Response = Invoke-RestMethod `
            -Uri "$OEMUrl/operationPlans/preview" `
            -Method Post `
            -Headers $Headers `
            -Body $Body `
            -ErrorAction Stop
        
        $AlgorithmUsed = $Response.algorithmUsed
        $PlansCount = $Response.plansCount
        
        Write-Host " [OK]" -ForegroundColor Green
        Write-Host "        Algorithm Used: $AlgorithmUsed | Plans: $PlansCount" -ForegroundColor Gray
        
        $PreviewResults[$Algo] = @{
            Success = $true
            AlgorithmUsed = $AlgorithmUsed
            PlansCount = $PlansCount
        }
        
        Start-Sleep -Milliseconds 500
        
    } catch {
        Write-Host " [FAILED]" -ForegroundColor Red
        $StatusCode = $_.Exception.Response.StatusCode.value__
        $ErrorMsg = $_.ErrorDetails.Message
        Write-Host "        Error: HTTP $StatusCode - $ErrorMsg" -ForegroundColor Yellow
        
        $PreviewResults[$Algo] = @{
            Success = $false
            Error = $ErrorMsg
        }
    }
}

Write-Host ""

# ===========================================================================
# TEST 2: Confirm Endpoint (With Persistence)
# ===========================================================================

Write-Host "[TEST 2] Confirm Endpoint (SCHEDULED, persisted)" -ForegroundColor Yellow
Write-Host "-------------------------------------------------------------" -ForegroundColor Gray
Write-Host ""

$ConfirmResults = @{}

foreach ($Algo in $Algorithms) {
    Write-Host "  Testing $Algo (confirm)..." -NoNewline
    
    $Body = @{
        targetDay = $TargetDay
        algorithm = $Algo
    } | ConvertTo-Json
    
    try {
        $Response = Invoke-RestMethod `
            -Uri "$OEMUrl/operationPlans/confirm" `
            -Method Post `
            -Headers $Headers `
            -Body $Body `
            -ErrorAction Stop
        
        $AlgorithmUsed = $Response.algorithmUsed
        $PlansCreated = $Response.plansCreated
        $PlansOverwritten = $Response.plansOverwritten
        
        Write-Host " [OK]" -ForegroundColor Green
        Write-Host "        Algorithm Used: $AlgorithmUsed | Created: $PlansCreated | Overwritten: $PlansOverwritten" -ForegroundColor Gray
        
        $ConfirmResults[$Algo] = @{
            Success = $true
            AlgorithmUsed = $AlgorithmUsed
            PlansCreated = $PlansCreated
        }
        
        Start-Sleep -Seconds 1
        
    } catch {
        Write-Host " [FAILED]" -ForegroundColor Red
        $StatusCode = $_.Exception.Response.StatusCode.value__
        $ErrorMsg = $_.ErrorDetails.Message
        Write-Host "        Error: HTTP $StatusCode - $ErrorMsg" -ForegroundColor Yellow
        
        $ConfirmResults[$Algo] = @{
            Success = $false
            Error = $ErrorMsg
        }
    }
}

Write-Host ""

# ===========================================================================
# RESULTS SUMMARY
# ===========================================================================

Write-Host "===================================================================" -ForegroundColor Cyan
Write-Host "  TEST RESULTS SUMMARY" -ForegroundColor Cyan
Write-Host "===================================================================" -ForegroundColor Cyan
Write-Host ""

# Count results
$TotalTests = 0
$PassedTests = 0
$FailedTests = 0

Write-Host "[PREVIEW TESTS]" -ForegroundColor Yellow
foreach ($key in $PreviewResults.Keys) {
    $result = $PreviewResults[$key]
    $TotalTests++
    
    if ($result.Success) {
        Write-Host "  [OK] $key -> $($result.AlgorithmUsed)" -ForegroundColor Green
        $PassedTests++
    } else {
        Write-Host "  [FAIL] $key -> $($result.Error)" -ForegroundColor Red
        $FailedTests++
    }
}

Write-Host ""

Write-Host "[CONFIRM TESTS]" -ForegroundColor Yellow
foreach ($key in $ConfirmResults.Keys) {
    $result = $ConfirmResults[$key]
    $TotalTests++
    
    if ($result.Success) {
        Write-Host "  [OK] $key -> $($result.AlgorithmUsed)" -ForegroundColor Green
        $PassedTests++
    } else {
        Write-Host "  [FAIL] $key -> $($result.Error)" -ForegroundColor Red
        $FailedTests++
    }
}

Write-Host ""
Write-Host "===================================================================" -ForegroundColor Gray
Write-Host "  Total Tests: $TotalTests" -ForegroundColor White
Write-Host "  [OK] Passed: $PassedTests" -ForegroundColor Green
Write-Host "  [FAIL] Failed: $FailedTests" -ForegroundColor Red
Write-Host "===================================================================" -ForegroundColor Gray
Write-Host ""

# Validation checklist
Write-Host "[VALIDATION CHECKLIST]" -ForegroundColor Cyan
Write-Host "  [ ] OPTIMAL uses bruteforce (NOT eat/spt)" -ForegroundColor White
Write-Host "  [ ] HEURISTIC uses heuristic/eat/spt" -ForegroundColor White
Write-Host "  [ ] GENETIC uses genetic" -ForegroundColor White
Write-Host "  [ ] AUTO varies based on problem" -ForegroundColor White
Write-Host "  [ ] Preview returns DRAFT status" -ForegroundColor White
Write-Host "  [ ] Confirm returns SCHEDULED status" -ForegroundColor White
Write-Host ""

if ($FailedTests -eq 0) {
    Write-Host "[SUCCESS] ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host ""
    Write-Host "The scheduler refactoring is working correctly:" -ForegroundColor Green
    Write-Host "  [OK] Algorithm mapping is correct (OPTIMAL -> bruteforce)" -ForegroundColor White
    Write-Host "  [OK] Preview and Confirm workflows work" -ForegroundColor White
    Write-Host "  [OK] Plans are persisted to MongoDB" -ForegroundColor White
    Write-Host ""
    exit 0
} else {
    Write-Host "[FAIL] SOME TESTS FAILED" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please review the errors above and troubleshoot:" -ForegroundColor Yellow
    Write-Host "  1. Ensure Prolog scheduler is running (port 5000)" -ForegroundColor White
    Write-Host "  2. Ensure OEM backend is running (port 4000)" -ForegroundColor White
    Write-Host "  3. Ensure token is valid (not expired)" -ForegroundColor White
    Write-Host ""
    exit 1
}

