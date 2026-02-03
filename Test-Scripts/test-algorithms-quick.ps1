# Quick Scheduling Algorithm Test
# Tests all scheduling algorithms without VVN creation
# Uses existing approved VVNs in the database

param(
    [Parameter(Mandatory=$false)]
    [string]$TestDate = (Get-Date).AddDays(1).ToString("yyyy-MM-dd"),

    [Parameter(Mandatory=$false)]
    [string]$BackendUrl = "http://localhost:8080"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Quick Scheduling Algorithm Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Test Date: $TestDate" -ForegroundColor Yellow
Write-Host "Backend URL: $BackendUrl" -ForegroundColor Yellow
Write-Host ""

# Test all algorithms
$algorithms = @("Optimal", "Heuristic", "BruteForce")
$results = @{}

Write-Host "Testing Scheduling Algorithms..." -ForegroundColor Yellow
Write-Host ""

foreach ($algo in $algorithms) {
    Write-Host "  [$algo]" -ForegroundColor Cyan -NoNewline
    
    $scheduleRequest = @{
        targetDate = $TestDate
        algorithm = $algo
        multiCraneMode = $false
        maxCranes = 1
    } | ConvertTo-Json

    try {
        $startTime = Get-Date
        $response = Invoke-RestMethod -Uri "$BackendUrl/api/scheduling/playground/run" `
                                      -Method Post `
                                      -ContentType "application/json" `
                                      -Body $scheduleRequest `
                                      -ErrorAction Stop
        $endTime = Get-Date
        $elapsed = ($endTime - $startTime).TotalSeconds

        $results[$algo] = @{
            Success = $true
            Response = $response
            ElapsedSeconds = $elapsed
        }

        Write-Host " [OK]" -ForegroundColor Green
        Write-Host "    Vessels: $($response.summary.vesselCount)" -ForegroundColor Gray
        Write-Host "    Delay: $($response.summary.totalDelayMinutes) min" -ForegroundColor Gray
        Write-Host "    Comp Time: $([math]::Round($response.summary.computationTimeSeconds, 3))s" -ForegroundColor Gray
        Write-Host "    API Time: $([math]::Round($elapsed, 3))s" -ForegroundColor Gray
    } catch {
        $results[$algo] = @{
            Success = $false
            Error = $_.Exception.Message
        }
        Write-Host " [FAIL]" -ForegroundColor Red
        Write-Host "    Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Results Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host ("  {0,-15} {1,10} {2,15} {3,12}" -f "Algorithm", "Delay(min)", "Comp.Time(s)", "API Time(s)") -ForegroundColor White
Write-Host ("  {0,-15} {1,10} {2,15} {3,12}" -f "---------", "----------", "-------------", "------------") -ForegroundColor White

$minDelay = 999999
$bestAlgo = ""

foreach ($algo in $algorithms) {
    if ($results[$algo].Success) {
        $delay = $results[$algo].Response.summary.totalDelayMinutes
        $compTime = [math]::Round($results[$algo].Response.summary.computationTimeSeconds, 3)
        $apiTime = [math]::Round($results[$algo].ElapsedSeconds, 3)
        
        Write-Host ("  {0,-15} {1,10} {2,15} {3,12}" -f $algo, $delay, $compTime, $apiTime) -ForegroundColor White
        
        if ($delay -lt $minDelay) {
            $minDelay = $delay
            $bestAlgo = $algo
        }
    } else {
        Write-Host ("  {0,-15} {1,10}" -f $algo, "FAILED") -ForegroundColor Red
    }
}

Write-Host ""
if ($bestAlgo -ne "") {
    Write-Host "Best algorithm: $bestAlgo (delay: $minDelay minutes)" -ForegroundColor Green
    
    # Verify BruteForce optimality
    if ($results["BruteForce"].Success) {
        $bfDelay = $results["BruteForce"].Response.summary.totalDelayMinutes
        
        $isOptimal = $true
        foreach ($algo in $algorithms) {
            if ($results[$algo].Success) {
                if ($results[$algo].Response.summary.totalDelayMinutes -lt $bfDelay) {
                    $isOptimal = $false
                }
            }
        }
        
        if ($isOptimal) {
            Write-Host "[OK] BruteForce found optimal or equal solution" -ForegroundColor Green
        } else {
            Write-Host "[WARN] BruteForce did not find optimal solution" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "All algorithms failed" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Complete" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

