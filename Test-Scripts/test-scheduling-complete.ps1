# Complete Scheduling Test Script
# Creates test VVNs and runs all scheduling algorithms including BruteForce
# Tests the complete backend → Prolog → backend flow

param(
    [Parameter(Mandatory=$false)]
    [string]$TestDate = (Get-Date).AddDays(1).ToString("yyyy-MM-dd"),

    [Parameter(Mandatory=$false)]
    [string]$BackendUrl = "http://localhost:8080",

    [Parameter(Mandatory=$false)]
    [string]$DockId = "4ae4a3ea-1b06-46f3-8528-b913574496c6", # East Container Terminal

    [Parameter(Mandatory=$false)]
    [switch]$SkipVVNCreation = $false
)

$ErrorActionPreference = "Continue"
$SuccessCount = 0
$FailureCount = 0

function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Step {
    param([string]$Message)
    Write-Host "[$(Get-Date -Format 'HH:mm:ss')] $Message" -ForegroundColor Yellow
}

function Write-Success {
    param([string]$Message)
    Write-Host "  [OK] $Message" -ForegroundColor Green
    $script:SuccessCount++
}

function Write-Failure {
    param([string]$Message)
    Write-Host "  [FAIL] $Message" -ForegroundColor Red
    $script:FailureCount++
}

function Write-Info {
    param([string]$Message)
    Write-Host "    $Message" -ForegroundColor Gray
}

Write-Section "Complete Scheduling Test Suite"
Write-Info "Test Date: $TestDate"
Write-Info "Backend URL: $BackendUrl"
Write-Info "Dock ID: $DockId"
Write-Host ""

# ============================================================================
# PHASE 1: Backend Health Check
# ============================================================================
Write-Section "Phase 1: Backend Health Check"

Write-Step "Checking backend availability..."
try {
    $response = Invoke-WebRequest -Uri "$BackendUrl/api/scheduling/algorithms" -Method Get -TimeoutSec 10
    if ($response.StatusCode -eq 200) {
        Write-Success "Backend API is running"
        
        $algorithms = ($response.Content | ConvertFrom-Json).algorithms
        Write-Info "Available algorithms: $($algorithms.Count)"
        
        $bruteForce = $algorithms | Where-Object { $_.name -eq "BruteForce" }
        if ($bruteForce) {
            Write-Success "BruteForce algorithm is available"
            Write-Info "Description: $($bruteForce.description)"
        } else {
            Write-Failure "BruteForce algorithm not found"
        }
    }
} catch {
    Write-Failure "Backend not responding: $($_.Exception.Message)"
    Write-Info "Please start the backend with: cd backend/WebApi; dotnet run"
    exit 1
}

# ============================================================================
# PHASE 2: Create Test VVNs
# ============================================================================
if (-not $SkipVVNCreation) {
    Write-Section "Phase 2: Create Test VVNs"

    Write-Step "Fetching available vessels..."
    try {
        $vessels = Invoke-RestMethod -Uri "$BackendUrl/api/VesselRecord" -Method Get
        Write-Success "Found $($vessels.Count) vessels in system"
    } catch {
        Write-Failure "Could not fetch vessels: $($_.Exception.Message)"
        exit 1
    }

    if ($vessels.Count -lt 5) {
        Write-Info "Only $($vessels.Count) vessels available (need 5 for optimal test)"
    }

    # Define test scenarios
    $testVVNs = @(
        @{
            vessel = $vessels[0]
            captain = "Capt. Zeus"
            crew = 15
            entryHour = "06:00"
            exitHour = "18:00"
            volume = 2600  # 26 units in scheduler (26 * 100 TEU)
            description = "Large cargo vessel - early arrival"
        },
        @{
            vessel = $vessels[1 % $vessels.Count]
            captain = "Capt. Poseidon"
            crew = 12
            entryHour = "08:00"
            exitHour = "17:00"
            volume = 1700  # 17 units
            description = "Container ship - morning arrival"
        },
        @{
            vessel = $vessels[2 % $vessels.Count]
            captain = "Capt. Mare"
            crew = 10
            entryHour = "10:00"
            exitHour = "15:00"
            volume = 1200  # 12 units
            description = "Medium vessel - mid-morning"
        },
        @{
            vessel = $vessels[3 % $vessels.Count]
            captain = "Capt. Nautilus"
            crew = 8
            entryHour = "12:00"
            exitHour = "14:00"
            volume = 800   # 8 units
            description = "Small vessel - noon arrival"
        },
        @{
            vessel = $vessels[4 % $vessels.Count]
            captain = "Capt. Float"
            crew = 14
            entryHour = "14:00"
            exitHour = "22:00"
            volume = 1200  # 12 units
            description = "Container ship - afternoon"
        }
    )

    Write-Step "Creating $($testVVNs.Count) test VVNs..."
    $createdVVNs = @()

    for ($i = 0; $i -lt $testVVNs.Count; $i++) {
        $testData = $testVVNs[$i]
        
        # Handle vessel ID
        $vesselIdRaw = if ($testData.vessel.id.value) { $testData.vessel.id.value } else { $testData.vessel.id }
        $vesselId = "$vesselIdRaw"

        # Create VVN request with correct field names
        $vvnRequest = @{
            status = "PENDING"
            captainName = $testData.captain
            crewCount = $testData.crew
            safetyOfficers = @("Officer A", "Officer B")
            entryDate = "${TestDate}T$($testData.entryHour):00"
            exitDate = "${TestDate}T$($testData.exitHour):00"
            vesselRecordId = $vesselId
            volume = $testData.volume
        }

        try {
            Write-Info "[$($i+1)/$($testVVNs.Count)] $($testData.vessel.vesselName) - Volume: $($testData.volume) TEU"
            
            # Create VVN
            $vvn = Invoke-RestMethod -Uri "$BackendUrl/api/VesselVisitNotifications" `
                                     -Method Post `
                                     -ContentType "application/json" `
                                     -Body ($vvnRequest | ConvertTo-Json)
            
            # Submit for approval
            $null = Invoke-RestMethod -Uri "$BackendUrl/api/VesselVisitNotifications/$($vvn.id)/submit" `
                                      -Method Patch `
                                      -ContentType "application/json"
            
            # Approve the VVN
            $approved = Invoke-RestMethod -Uri "$BackendUrl/api/VesselVisitNotifications/$($vvn.id)/approve" `
                                          -Method Patch `
                                          -ContentType "application/json"
            
            # Assign to dock
            $dockAssignment = @{ assignedDockId = $DockId } | ConvertTo-Json
            $null = Invoke-RestMethod -Uri "$BackendUrl/api/VesselVisitNotifications/$($vvn.id)/assign-dock" `
                                      -Method Patch `
                                      -ContentType "application/json" `
                                      -Body $dockAssignment
            
            $createdVVNs += $approved
            Write-Success "VVN created and approved: $($approved.id)"
        } catch {
            Write-Failure "Failed to create VVN: $($_.Exception.Message)"
            # Try to get detailed error from response
            if ($_.Exception.Response) {
                try {
                    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
                    $responseBody = $reader.ReadToEnd()
                    Write-Info "Server response: $responseBody"
                } catch {
                    # Could not read response
                }
            }
        }
    }

    Write-Host ""
    Write-Info "Created and approved $($createdVVNs.Count) VVNs for testing"
} else {
    Write-Section "Phase 2: Skipping VVN Creation"
    Write-Info "Using existing VVNs in database"
}

# ============================================================================
# PHASE 3: Test All Scheduling Algorithms (Single-Crane)
# ============================================================================
Write-Section "Phase 3: Test Scheduling Algorithms (Single-Crane)"

$algorithms = @("Optimal", "Heuristic", "BruteForce")
$results = @{}

foreach ($algo in $algorithms) {
    Write-Step "Testing algorithm: $algo"
    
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
                                      -Body $scheduleRequest
        $endTime = Get-Date
        $elapsed = ($endTime - $startTime).TotalSeconds

        $results[$algo] = @{
            Success = $true
            Response = $response
            ElapsedSeconds = $elapsed
        }

        Write-Success "$algo completed successfully"
        Write-Info "Mode: $($response.mode)"
        Write-Info "Vessels scheduled: $($response.summary.vesselCount)"
        Write-Info "Total delay: $($response.summary.totalDelayMinutes) minutes"
        Write-Info "Computation time: $([math]::Round($response.summary.computationTimeSeconds, 3))s"
        Write-Info "API request time: $([math]::Round($elapsed, 3))s"
    } catch {
        $results[$algo] = @{
            Success = $false
            Error = $_.Exception.Message
        }
        Write-Failure "$algo failed: $($_.Exception.Message)"
    }
}

# ============================================================================
# PHASE 4: Algorithm Comparison
# ============================================================================
Write-Section "Phase 4: Algorithm Comparison"

Write-Host "Algorithm Performance Comparison:" -ForegroundColor White
Write-Host ""
Write-Host ("  {0,-15} {1,10} {2,15} {3,12}" -f "Algorithm", "Delay(min)", "Comp.Time(s)", "API Time(s)") -ForegroundColor Cyan
Write-Host ("  {0,-15} {1,10} {2,15} {3,12}" -f "---------", "----------", "-------------", "------------") -ForegroundColor Cyan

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
    Write-Success "Best algorithm: $bestAlgo (delay: $minDelay minutes)"
    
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
            Write-Success "BruteForce found optimal or equal solution"
        } else {
            Write-Failure "BruteForce did not find optimal solution (unexpected!)"
        }
    }
}

# ============================================================================
# PHASE 5: Test Multi-Crane Mode
# ============================================================================
Write-Section "Phase 5: Test Multi-Crane Mode"

Write-Step "Testing multi-crane scheduling with EAT..."

$multiCraneRequest = @{
    targetDate = $TestDate
    algorithm = "Optimal"
    multiCraneMode = $true
    maxCranes = 5
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$BackendUrl/api/scheduling/playground/run" `
                                  -Method Post `
                                  -ContentType "application/json" `
                                  -Body $multiCraneRequest

    Write-Success "Multi-crane mode completed"
    Write-Info "Mode: $($response.mode)"
    
    if ($response.scenarios) {
        Write-Info "Scenarios generated: $($response.scenarios.Count)"
        
        Write-Host ""
        Write-Host "  Crane Scenarios:" -ForegroundColor Cyan
        foreach ($scenario in $response.scenarios) {
            $cranes = $scenario.cranes
            $delay = $scenario.totalDelayMinutes
            $status = if ($delay -eq 0) { "[OK] Zero delay" } else { "$delay min delay" }
            Write-Host ("    {0} cranes: {1}" -f $cranes, $status) -ForegroundColor White
        }
        
        # Find optimal crane count
        $optimalScenario = $response.scenarios | Where-Object { $_.totalDelayMinutes -eq 0 } | Select-Object -First 1
        if ($optimalScenario) {
            Write-Success "Optimal crane count: $($optimalScenario.cranes) (zero delay achieved)"
        } else {
            $minDelayScenario = $response.scenarios | Sort-Object totalDelayMinutes | Select-Object -First 1
            Write-Info "Best scenario: $($minDelayScenario.cranes) cranes with $($minDelayScenario.totalDelayMinutes) min delay"
        }
    }
} catch {
    Write-Failure "Multi-crane test failed: $($_.Exception.Message)"
}

# ============================================================================
# PHASE 6: Detailed Schedule Output
# ============================================================================
Write-Section "Phase 6: Detailed Schedule Output"

if ($results["BruteForce"].Success) {
    Write-Step "BruteForce Schedule Details:"
    Write-Host ""
    
    $schedule = $results["BruteForce"].Response.items
    
    Write-Host ("  {0,-15} {1,-25} {2,12} {3,12} {4,10}" -f "VVN ID", "Vessel Name", "Start", "End", "Delay") -ForegroundColor Cyan
    Write-Host ("  {0,-15} {1,-25} {2,12} {3,12} {4,10}" -f "------", "-----------", "-----", "---", "-----") -ForegroundColor Cyan
    
    foreach ($item in $schedule) {
        $vvnShort = $item.vvnId.Substring(0, 8)
        $start = ([DateTime]$item.scheduledStart).ToString("HH:mm")
        $end = ([DateTime]$item.scheduledEnd).ToString("HH:mm")
        $delay = "$($item.delayMinutes)m"
        
        $color = if ($item.delayMinutes -eq 0) { "Green" } else { "Yellow" }
        Write-Host ("  {0,-15} {1,-25} {2,12} {3,12} {4,10}" -f $vvnShort, $item.vesselName, $start, $end, $delay) -ForegroundColor $color
    }
}

# ============================================================================
# PHASE 7: Cleanup (Optional)
# ============================================================================
if (-not $SkipVVNCreation) {
    Write-Section "Phase 7: Cleanup"
    
    Write-Host "Created VVNs are left in database for inspection." -ForegroundColor Yellow
    Write-Host "To manually cleanup, delete VVNs with IDs:" -ForegroundColor Yellow
    foreach ($vvn in $createdVVNs) {
        Write-Info "$($vvn.id)"
    }
}

# ============================================================================
# SUMMARY
# ============================================================================
Write-Section "Test Summary"

Write-Host "Test Results:" -ForegroundColor White
Write-Host ("  [OK] Success: {0}" -f $SuccessCount) -ForegroundColor Green
Write-Host ("  [FAIL] Failure: {0}" -f $FailureCount) -ForegroundColor Red
Write-Host ""

if ($FailureCount -eq 0) {
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    exit 0
} else {
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "  SOME TESTS FAILED" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    exit 1
}

