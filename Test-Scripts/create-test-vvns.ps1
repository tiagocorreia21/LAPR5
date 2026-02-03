# Create Test VVNs for Scheduling Demo
# This script creates multiple vessel visit notifications on the same dock and day
# Perfect for demonstrating the scheduler's optimization capabilities

param(
    [Parameter(Mandatory=$false)]
    [string]$TestDate = (Get-Date).AddDays(1).ToString("yyyy-MM-dd"),

    [Parameter(Mandatory=$false)]
    [string]$BackendUrl = "http://localhost:8080",

    [Parameter(Mandatory=$false)]
    [string]$DockId = "4ae4a3ea-1b06-46f3-8528-b913574496c6" # East Container Terminal
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Create Test VVNs for Scheduling" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Target Date: $TestDate" -ForegroundColor Yellow
Write-Host "Dock ID: $DockId" -ForegroundColor Yellow
Write-Host ""

# Get available vessels
Write-Host "[1/3] Fetching available vessels..." -ForegroundColor Yellow
try {
    $vessels = Invoke-RestMethod -Uri "$BackendUrl/api/VesselRecord"
    Write-Host "  [OK] Found $($vessels.Count) vessels in system" -ForegroundColor Green
} catch {
    Write-Host "  [FAIL] Could not fetch vessels: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

if ($vessels.Count -lt 5) {
    Write-Host "  [WARN] Only $($vessels.Count) vessels available. Need at least 5 for good test." -ForegroundColor Yellow
}

# Define test scenarios - 5 vessels arriving throughout the day
$testVVNs = @(
    @{
        vessel = $vessels[0]
        captain = "Captain Anderson"
        crew = 15
        entryHour = "06:00"
        exitHour = "18:00"
        volume = 1200
        description = "Early morning arrival - longest operation"
    },
    @{
        vessel = $vessels[1 % $vessels.Count]
        captain = "Captain Brown"
        crew = 12
        entryHour = "08:00"
        exitHour = "16:00"
        volume = 800
        description = "Mid-morning arrival - medium operation"
    },
    @{
        vessel = $vessels[2 % $vessels.Count]
        captain = "Captain Chen"
        crew = 10
        entryHour = "10:00"
        exitHour = "14:00"
        volume = 600
        description = "Late morning arrival - shorter operation"
    },
    @{
        vessel = $vessels[3 % $vessels.Count]
        captain = "Captain Davis"
        crew = 14
        entryHour = "12:00"
        exitHour = "20:00"
        volume = 1000
        description = "Noon arrival - medium-long operation"
    },
    @{
        vessel = $vessels[4 % $vessels.Count]
        captain = "Captain Evans"
        crew = 11
        entryHour = "14:00"
        exitHour = "22:00"
        volume = 700
        description = "Afternoon arrival - medium operation"
    }
)

Write-Host ""
Write-Host "[2/3] Creating VVNs..." -ForegroundColor Yellow
Write-Host ""

$createdVVNs = @()

for ($i = 0; $i -lt $testVVNs.Count; $i++) {
    $testData = $testVVNs[$i]

    # FIX 1: Handle Vessel ID (Force to String)
    $vesselIdRaw = if ($testData.vessel.id.value) { $testData.vessel.id.value } else { $testData.vessel.id }
    $vesselId = "$vesselIdRaw"

    Write-Host "  [$($i+1)/$($testVVNs.Count)] Creating VVN for $($testData.vessel.vesselName)..." -ForegroundColor Cyan
    Write-Host "    Entry: ${TestDate}T$($testData.entryHour)" -ForegroundColor White
    Write-Host "    Exit: ${TestDate}T$($testData.exitHour)" -ForegroundColor White
    Write-Host "    Volume: $($testData.volume) TEU" -ForegroundColor White

    # FIX 2: Changed status to "PENDING"
    $vvnRequest = @{
        status = "PENDING"
        captainName = $testData.captain
        crewCount = $testData.crew
        safetyOfficers = @("Safety Officer A", "Safety Officer B")
        entryDate = "${TestDate}T$($testData.entryHour):00"
        exitDate = "${TestDate}T$($testData.exitHour):00"
        vesselRecordId = $vesselId
        volume = $testData.volume
    } | ConvertTo-Json

    try {
        $created = Invoke-RestMethod -Uri "$BackendUrl/api/VesselVisitNotifications" `
            -Method Post `
            -Body $vvnRequest `
            -ContentType "application/json"

        Write-Host "    [OK] Created VVN: $($created.id)" -ForegroundColor Green
        $createdVVNs += $created
    } catch {
        Write-Host "    [FAIL] Failed to create VVN (400 Bad Request)" -ForegroundColor Red

        # FIX 3: Read the actual error message from the server response
        $stream = $_.Exception.Response.GetResponseStream()
        if ($stream) {
            $reader = New-Object System.IO.StreamReader($stream)
            $errorBody = $reader.ReadToEnd()
            Write-Host "    SERVER REASON: $errorBody" -ForegroundColor Yellow
        } else {
            Write-Host "    Error: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }

    Write-Host ""
}

Write-Host ""
Write-Host "[3/4] Approving VVNs..." -ForegroundColor Yellow

# First, submit all VVNs (change status from PENDING/IN_PROGRESS to SUBMITTED)
Write-Host "[3a/3] Submitting VVNs for approval..." -ForegroundColor Yellow
foreach ($vvn in $createdVVNs) {
    try {
        $submitted = Invoke-RestMethod -Uri "$BackendUrl/api/VesselVisitNotifications/$($vvn.id)/submit" `
            -Method Patch `
            -ContentType "application/json"
        Write-Host "  [OK] Submitted VVN $($vvn.id)" -ForegroundColor Gray
    } catch {
        Write-Host "  [WARN] Could not submit VVN $($vvn.id): $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "[3b/3] Approving VVNs..." -ForegroundColor Yellow
$approvedCount = 0

foreach ($vvn in $createdVVNs) {
    Write-Host "  Approving VVN $($vvn.id) for $($vvn.vesselName)..." -ForegroundColor Cyan

    # Approval endpoint expects query parameters, not JSON body
    $approveUrl = "$BackendUrl/api/VesselVisitNotifications/$($vvn.id)/approve?dockId=$DockId&officerId=PORT_OFFICER_001"

    try {
        $approved = Invoke-RestMethod -Uri $approveUrl -Method Patch

        Write-Host "    [OK] Approved and assigned to dock" -ForegroundColor Green
        $approvedCount++
    } catch {
        Write-Host "    [FAIL] Failed to approve: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Data Creation Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Summary:" -ForegroundColor Yellow
Write-Host "  Created: $($createdVVNs.Count) VVNs" -ForegroundColor White
Write-Host "  Approved: $approvedCount VVNs" -ForegroundColor White
Write-Host "  Date: $TestDate" -ForegroundColor White
Write-Host "  Dock: All assigned to same dock (for optimization)" -ForegroundColor White
Write-Host ""

if ($approvedCount -ge 3) {
    Write-Host "[SUCCESS] Test data ready! Run scheduling test:" -ForegroundColor Green
    Write-Host ""
    Write-Host "  test-scheduler.bat -TargetDate `"$TestDate`"" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Expected Results:" -ForegroundColor Yellow
    Write-Host "  - Single crane: High delays due to sequential processing" -ForegroundColor White
    Write-Host "  - Multi-crane: Delays decrease with more cranes" -ForegroundColor White
    Write-Host "  - Optimal crane count: 2-3 cranes for zero or minimal delay" -ForegroundColor White
} else {
    Write-Host "[WARN] Only $approvedCount VVNs approved. Need at least 3 for good test." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Test Scenario Details:" -ForegroundColor Cyan
Write-Host "---------------------" -ForegroundColor Cyan
foreach ($testData in $testVVNs) {
    Write-Host "  - $($testData.vessel.vesselName)" -ForegroundColor White
    Write-Host "    Arrival: $($testData.entryHour), Departure: $($testData.exitHour)" -ForegroundColor Gray
    Write-Host "    Volume: $($testData.volume) TEU" -ForegroundColor Gray
    Write-Host "    $($testData.description)" -ForegroundColor Gray
}

Write-Host ""