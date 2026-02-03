# Scheduler Testing Script
# Automated tests for the Scheduling Playground API with real VVN data

param(
    [Parameter(Mandatory=$false)]
    [string]$TargetDate = "2025-12-15",
    
    [Parameter(Mandatory=$false)]
    [string]$BackendUrl = "http://localhost:8080",
    
    [Parameter(Mandatory=$false)]
    [string]$SchedulerUrl = "http://localhost:5000"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Scheduler Testing Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Test connectivity
Write-Host "[1/5] Testing service connectivity..." -ForegroundColor Yellow

# Test Backend
try {
    $backendTest = Invoke-RestMethod -Uri "$BackendUrl/api/VesselVisitNotifications" -TimeoutSec 5
    Write-Host "  [OK] Backend API is reachable" -ForegroundColor Green
} catch {
    Write-Host "  [FAIL] Backend API is NOT reachable at $BackendUrl" -ForegroundColor Red
    Write-Host "    Start backend: cd backend\WebApi; dotnet run" -ForegroundColor Yellow
    exit 1
}

# Test Scheduler
try {
    $schedulerTest = Invoke-RestMethod -Uri "$SchedulerUrl/lapr5" -TimeoutSec 5
    Write-Host "  [OK] Prolog Scheduler is reachable" -ForegroundColor Green
} catch {
    Write-Host "  [FAIL] Prolog Scheduler is NOT reachable at $SchedulerUrl" -ForegroundColor Red
    Write-Host "    Start scheduler: cd scheduler\servidor; swipl" -ForegroundColor Yellow
    Write-Host "    Then in Prolog: ?- [logic]. ?- ['Servidor.pl']. ?- server(5000)." -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Check VVN data
Write-Host "[2/5] Checking VVN data..." -ForegroundColor Yellow

$vvns = Invoke-RestMethod -Uri "$BackendUrl/api/VesselVisitNotifications"
$approved = $vvns | Where-Object { $_.status -eq "APPROVED" -or $_.status -eq "APROVED" }

Write-Host "  Total VVNs: $($vvns.Count)" -ForegroundColor White
Write-Host "  Approved VVNs: $($approved.Count)" -ForegroundColor White

if ($approved.Count -eq 0) {
    Write-Host "  [FAIL] No approved VVNs found!" -ForegroundColor Red
    Write-Host "    Create and approve some VVNs first." -ForegroundColor Yellow
    Write-Host "    See: docs/SprintB/scheduling/TESTING_WITH_REAL_DATA.md" -ForegroundColor Yellow
    exit 1
}

Write-Host "  [OK] Found $($approved.Count) approved VVN(s)" -ForegroundColor Green
Write-Host ""
Write-Host "  Approved Vessels (with container details):" -ForegroundColor Cyan
$approved | ForEach-Object {
    $eta = [DateTime]::Parse($_.entryDate).ToString("yyyy-MM-dd HH:mm")
    $etd = if ($_.exitDate) { [DateTime]::Parse($_.exitDate).ToString("yyyy-MM-dd HH:mm") } else { "N/A" }
    
    # Build vessel info
    $vesselInfo = "    - $($_.vesselName): $eta -> $etd"
    
    # Add cargo info
    if ($_.cargoManifest) {
        $containerCount = $_.cargoManifest.containers.Count
        # ManifestType enum: 0=UNLODING, 1=LOADING
        $manifestTypeMap = @{ 0="UNLOADING"; 1="LOADING" }
        $manifestType = $manifestTypeMap[[int]$_.cargoManifest.manifestType]
        $vesselInfo += " | $manifestType ($containerCount containers)"
    } elseif ($_.volume) {
        $vesselInfo += " | Volume: $($_.volume) TEU"
    }
    
    Write-Host $vesselInfo -ForegroundColor White
    
    # Show container sample if manifest exists
    if ($_.cargoManifest -and $_.cargoManifest.containers.Count -gt 0) {
        $containerSample = $_.cargoManifest.containers | Select-Object -First 3
        foreach ($container in $containerSample) {
            # DTO has isoNumber as a complete string, not an iso object
            $isoCode = $container.isoNumber
            # CargoType enum values: 0=GENERAL, 1=REEFER, 2=HAZMAT, 3=BULK
            $cargoTypeMap = @{ 0="GENERAL"; 1="REEFER"; 2="HAZMAT"; 3="BULK" }
            $cargoType = $cargoTypeMap[[int]$container.cargoType]
            Write-Host "        - ISO: $isoCode | Type: $cargoType" -ForegroundColor DarkGray
        }
        if ($_.cargoManifest.containers.Count -gt 3) {
            $remaining = $_.cargoManifest.containers.Count - 3
            Write-Host "        ... and $remaining more container(s)" -ForegroundColor DarkGray
        }
    }
}

Write-Host ""

# Test 1: Single Crane - Optimal
Write-Host "[3/6] Test 1: Single Crane - Optimal (EAT)..." -ForegroundColor Yellow

$request1 = @{
    targetDate = $TargetDate
    algorithm = "Optimal"
    multiCraneMode = $false
} | ConvertTo-Json

try {
    $result1 = Invoke-RestMethod -Uri "$BackendUrl/api/scheduling/playground/run" `
        -Method Post `
        -Body $request1 `
        -ContentType "application/json"
    
    Write-Host "  [OK] Request successful" -ForegroundColor Green
    Write-Host "    Mode: $($result1.mode)" -ForegroundColor White
    Write-Host "    Algorithm: $($result1.algorithm)" -ForegroundColor White
    Write-Host "    Vessels Scheduled: $($result1.summary.vesselCount)" -ForegroundColor White
    Write-Host "    Total Delay: $($result1.summary.totalDelayMinutes) minutes" -ForegroundColor White
    Write-Host "    Computation Time: $($result1.summary.computationTimeMs) ms" -ForegroundColor White
    
    if ($result1.items.Count -gt 0) {
        Write-Host ""
        Write-Host "    Schedule:" -ForegroundColor Cyan
        $result1.items | ForEach-Object {
            $start = [DateTime]::Parse($_.plannedStart).ToString("HH:mm")
            $end = [DateTime]::Parse($_.plannedEnd).ToString("HH:mm")
            Write-Host "      - $($_.vesselName): $start-$end (Delay: $($_.delayMinutes)min)" -ForegroundColor White
        }
    }
} catch {
    Write-Host "  [FAIL] Request failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "    Response: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    $result1 = $null
}

Write-Host ""

# Test 2: Multi-Crane
Write-Host "[4/6] Test 2: Multi-Crane - Optimal (EAT)..." -ForegroundColor Yellow

$request2 = @{
    targetDate = $TargetDate
    algorithm = "Optimal"
    multiCraneMode = $true
    maxCranes = 5
} | ConvertTo-Json

try {
    $result2 = Invoke-RestMethod -Uri "$BackendUrl/api/scheduling/playground/run" `
        -Method Post `
        -Body $request2 `
        -ContentType "application/json"
    
    Write-Host "  [OK] Request successful" -ForegroundColor Green
    Write-Host "    Mode: $($result2.mode)" -ForegroundColor White
    Write-Host "    Vessels Scheduled: $($result2.summary.vesselCount)" -ForegroundColor White
    Write-Host "    Best Result Delay: $($result2.summary.totalDelayMinutes) minutes" -ForegroundColor White
    Write-Host "    Computation Time: $($result2.summary.computationTimeMs) ms" -ForegroundColor White
    
    if ($result2.scenarios) {
        Write-Host ""
        Write-Host "    Scenarios:" -ForegroundColor Cyan
        $result2.scenarios | ForEach-Object {
            Write-Host "      - $($_.craneCount) crane(s): $($_.totalDelayMinutes) min total delay" -ForegroundColor White
        }
        
        # Find best scenario
        $bestScenario = $result2.scenarios | Sort-Object totalDelayMinutes | Select-Object -First 1
        Write-Host ""
        Write-Host "    Best Configuration: $($bestScenario.craneCount) crane(s)" -ForegroundColor Green
    }
} catch {
    Write-Host "  [FAIL] Request failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "    Response: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    $result2 = $null
}

Write-Host ""

# Test 3: Heuristic
Write-Host "[5/6] Test 3: Heuristic (SPT)..." -ForegroundColor Yellow

$request3 = @{
    targetDate = $TargetDate
    algorithm = "Heuristic"
    multiCraneMode = $false
} | ConvertTo-Json

try {
    $result3 = Invoke-RestMethod -Uri "$BackendUrl/api/scheduling/playground/run" `
        -Method Post `
        -Body $request3 `
        -ContentType "application/json"
    
    Write-Host "  [OK] Request successful" -ForegroundColor Green
    Write-Host "    Algorithm: $($result3.algorithm)" -ForegroundColor White
    Write-Host "    Vessels Scheduled: $($result3.summary.vesselCount)" -ForegroundColor White
    Write-Host "    Total Delay: $($result3.summary.totalDelayMinutes) minutes" -ForegroundColor White
    Write-Host "    Computation Time: $($result3.summary.computationTimeMs) ms" -ForegroundColor White
    
    if ($result3.items.Count -gt 0) {
        Write-Host ""
        Write-Host "    Schedule Order:" -ForegroundColor Cyan
        $result3.items | ForEach-Object {
            Write-Host "      - $($_.vesselName)" -ForegroundColor White
        }
    }
} catch {
    Write-Host "  [FAIL] Request failed: $($_.Exception.Message)" -ForegroundColor Red
    $result3 = $null
}

Write-Host ""

# Test 4: BruteForce (NEW!)
Write-Host "[6/6] Test 4: BruteForce (Optimal Search)..." -ForegroundColor Yellow

$request4 = @{
    targetDate = $TargetDate
    algorithm = "BruteForce"
    multiCraneMode = $false
} | ConvertTo-Json

try {
    $result4 = Invoke-RestMethod -Uri "$BackendUrl/api/scheduling/playground/run" `
        -Method Post `
        -Body $request4 `
        -ContentType "application/json"
    
    Write-Host "  [OK] Request successful" -ForegroundColor Green
    Write-Host "    Algorithm: $($result4.algorithm)" -ForegroundColor White
    Write-Host "    Vessels Scheduled: $($result4.summary.vesselCount)" -ForegroundColor White
    Write-Host "    Total Delay: $($result4.summary.totalDelayMinutes) minutes" -ForegroundColor White
    Write-Host "    Computation Time: $($result4.summary.computationTimeMs) ms" -ForegroundColor White
    
    # Warning if many vessels
    if ($result4.summary.vesselCount -gt 8) {
        Write-Host "    [INFO] Large problem size - may have fallen back to heuristic" -ForegroundColor Yellow
    }
    
    if ($result4.items.Count -gt 0) {
        Write-Host ""
        Write-Host "    Schedule Order:" -ForegroundColor Cyan
        $result4.items | ForEach-Object {
            Write-Host "      - $($_.vesselName)" -ForegroundColor White
        }
    }
} catch {
    Write-Host "  [FAIL] Request failed: $($_.Exception.Message)" -ForegroundColor Red
    $result4 = $null
}

Write-Host ""

# Algorithm Comparison
if ($result1 -and $result3 -and $result4) {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  Algorithm Comparison" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host ("  {0,-15} {1,10} {2,15}" -f "Algorithm", "Delay(min)", "Comp.Time(ms)") -ForegroundColor White
    Write-Host ("  {0,-15} {1,10} {2,15}" -f "---------", "----------", "-------------") -ForegroundColor White
    
    $delay1 = $result1.summary.totalDelayMinutes
    $time1 = $result1.summary.computationTimeMs
    Write-Host ("  {0,-15} {1,10} {2,15}" -f "Optimal (EAT)", $delay1, $time1) -ForegroundColor White
    
    $delay3 = $result3.summary.totalDelayMinutes
    $time3 = $result3.summary.computationTimeMs
    Write-Host ("  {0,-15} {1,10} {2,15}" -f "Heuristic (SPT)", $delay3, $time3) -ForegroundColor White
    
    $delay4 = $result4.summary.totalDelayMinutes
    $time4 = $result4.summary.computationTimeMs
    Write-Host ("  {0,-15} {1,10} {2,15}" -f "BruteForce", $delay4, $time4) -ForegroundColor White
    
    Write-Host ""
    
    # Find best
    $minDelay = [Math]::Min([Math]::Min($delay1, $delay3), $delay4)
    $bestAlgos = @()
    if ($delay1 -eq $minDelay) { $bestAlgos += "Optimal" }
    if ($delay3 -eq $minDelay) { $bestAlgos += "Heuristic" }
    if ($delay4 -eq $minDelay) { $bestAlgos += "BruteForce" }
    
    $bestAlgoStr = $bestAlgos -join ", "
    Write-Host "  Best Result: $bestAlgoStr ($minDelay min delay)" -ForegroundColor Green
    
    # Verify BruteForce optimality
    if ($delay4 -eq $minDelay) {
        Write-Host "  [OK] BruteForce found optimal solution!" -ForegroundColor Green
    } elseif ($delay4 -gt $minDelay) {
        Write-Host "  [WARN] BruteForce did not find best solution (may have used fallback)" -ForegroundColor Yellow
    }
    
    Write-Host ""
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Testing Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Services:" -ForegroundColor Yellow
Write-Host "  Backend API: [OK] Running" -ForegroundColor Green
Write-Host "  Prolog Scheduler: [OK] Running" -ForegroundColor Green
Write-Host ""
Write-Host "Data:" -ForegroundColor Yellow
Write-Host "  Approved VVNs: [OK] $($approved.Count) found" -ForegroundColor Green
Write-Host ""
Write-Host "Algorithm Tests:" -ForegroundColor Yellow

if ($result1) {
    $delay1 = $result1.summary.totalDelayMinutes
    Write-Host "  Optimal (EAT): [OK] $delay1 min delay" -ForegroundColor Green
} else {
    Write-Host "  Optimal (EAT): [FAIL] Failed" -ForegroundColor Red
}

if ($result2) {
    $scenarios2 = $result2.scenarios.Count
    Write-Host "  Multi-Crane: [OK] $scenarios2 scenarios tested" -ForegroundColor Green
} else {
    Write-Host "  Multi-Crane: [FAIL] Failed" -ForegroundColor Red
}

if ($result3) {
    $delay3 = $result3.summary.totalDelayMinutes
    Write-Host "  Heuristic (SPT): [OK] $delay3 min delay" -ForegroundColor Green
} else {
    Write-Host "  Heuristic (SPT): [FAIL] Failed" -ForegroundColor Red
}

if ($result4) {
    $delay4 = $result4.summary.totalDelayMinutes
    Write-Host "  BruteForce: [OK] $delay4 min delay" -ForegroundColor Green
} else {
    Write-Host "  BruteForce: [FAIL] Failed" -ForegroundColor Red
}

Write-Host ""

# Overall status
$testsTotal = 4
$testsPassed = @($result1, $result2, $result3, $result4) | Where-Object { $_ -ne $null } | Measure-Object | Select-Object -ExpandProperty Count

if ($testsPassed -eq $testsTotal) {
    Write-Host "Result: ALL TESTS PASSED ($testsPassed/$testsTotal)" -ForegroundColor Green
} else {
    Write-Host "Result: $testsPassed/$testsTotal tests passed" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Notes:" -ForegroundColor Cyan
Write-Host "  - Use create-test-vvns.bat to create test VVNs" -ForegroundColor White
Write-Host "  - BruteForce is optimal for small problems (<= 8 vessels)" -ForegroundColor White
Write-Host "  - For detailed docs, see: scheduler/README_BRUTEFORCE.md" -ForegroundColor White
Write-Host ""

