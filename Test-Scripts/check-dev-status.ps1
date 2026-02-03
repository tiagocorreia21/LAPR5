# Quick Health Check Script for Development Environment
# Usage: .\check-dev-status.ps1

Write-Host "🏥 Development Environment Health Check" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Get project root
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $projectRoot

# Check Ports
Write-Host "📡 Checking Ports..." -ForegroundColor Yellow
Write-Host ""

$ports = @{
    "8080" = "Backend .NET"
    "4000" = "Backend OEM"
    "4200" = "Frontend"
}

$allGood = $true

foreach ($port in $ports.Keys) {
    try {
        $connection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
        if ($connection) {
            $processId = $connection.OwningProcess
            $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
            Write-Host "  ✅ Port $port ($($ports[$port])): RUNNING" -ForegroundColor Green
            Write-Host "     Process: $($process.ProcessName) (PID: $processId)" -ForegroundColor Gray
        } else {
            Write-Host "  ❌ Port $port ($($ports[$port])): NOT RUNNING" -ForegroundColor Red
            $allGood = $false
        }
    } catch {
        Write-Host "  ❌ Port $port ($($ports[$port])): NOT RUNNING" -ForegroundColor Red
        $allGood = $false
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

# Check URLs
Write-Host ""
Write-Host "🌐 Testing API Endpoints..." -ForegroundColor Yellow
Write-Host ""

function Test-Endpoint {
    param(
        [string]$Url,
        [string]$Name
    )
    
    try {
        $response = Invoke-WebRequest -Uri $Url -Method Get -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
        Write-Host "  ✅ $Name`: $Url" -ForegroundColor Green
        Write-Host "     Status: $($response.StatusCode)" -ForegroundColor Gray
        return $true
    } catch {
        Write-Host "  ❌ $Name`: $Url" -ForegroundColor Red
        Write-Host "     Error: $($_.Exception.Message)" -ForegroundColor Gray
        return $false
    }
}

$backendDotNet = Test-Endpoint -Url "http://localhost:8080/api" -Name "Backend .NET"
$backendOem = Test-Endpoint -Url "http://localhost:4000/api" -Name "Backend OEM"
$frontend = Test-Endpoint -Url "http://localhost:4200" -Name "Frontend"

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

# Check Directories
Write-Host ""
Write-Host "📁 Checking Project Structure..." -ForegroundColor Yellow
Write-Host ""

$directories = @{
    "backend\WebApi" = "Backend .NET"
    "oem" = "Backend OEM"
    "frontend" = "Frontend"
}

foreach ($dir in $directories.Keys) {
    $fullPath = Join-Path $projectRoot $dir
    if (Test-Path $fullPath) {
        Write-Host "  ✅ $($directories[$dir]): $fullPath" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $($directories[$dir]): NOT FOUND" -ForegroundColor Red
        $allGood = $false
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

# Check Dependencies
Write-Host ""
Write-Host "📦 Checking Dependencies..." -ForegroundColor Yellow
Write-Host ""

# Check .NET
try {
    $dotnetVersion = & dotnet --version 2>&1
    Write-Host "  ✅ .NET SDK: $dotnetVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ .NET SDK: NOT INSTALLED" -ForegroundColor Red
    $allGood = $false
}

# Check Node.js
try {
    $nodeVersion = & node --version 2>&1
    Write-Host "  ✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Node.js: NOT INSTALLED" -ForegroundColor Red
    $allGood = $false
}

# Check npm
try {
    $npmVersion = & npm --version 2>&1
    Write-Host "  ✅ npm: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ npm: NOT INSTALLED" -ForegroundColor Red
    $allGood = $false
}

# Check Angular CLI
try {
    $ngVersion = & ng version 2>&1 | Select-String "Angular CLI" | Out-String
    if ($ngVersion) {
        Write-Host "  ✅ Angular CLI: Installed" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Angular CLI: Not detected (optional)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ⚠️  Angular CLI: Not detected (optional)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

# Check node_modules
Write-Host ""
Write-Host "📚 Checking Installed Packages..." -ForegroundColor Yellow
Write-Host ""

$oemNodeModules = Join-Path $projectRoot "oem\node_modules"
if (Test-Path $oemNodeModules) {
    Write-Host "  ✅ OEM node_modules: Installed" -ForegroundColor Green
} else {
    Write-Host "  ❌ OEM node_modules: NOT FOUND - Run 'npm install' in oem directory" -ForegroundColor Red
    $allGood = $false
}

$frontendNodeModules = Join-Path $projectRoot "frontend\node_modules"
if (Test-Path $frontendNodeModules) {
    Write-Host "  ✅ Frontend node_modules: Installed" -ForegroundColor Green
} else {
    Write-Host "  ❌ Frontend node_modules: NOT FOUND - Run 'npm install' in frontend directory" -ForegroundColor Red
    $allGood = $false
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

# Summary
Write-Host ""
Write-Host "📊 Summary" -ForegroundColor Cyan
Write-Host ""

if ($allGood -and $backendDotNet -and $backendOem -and $frontend) {
    Write-Host "  🎉 All systems operational!" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Access your application at:" -ForegroundColor White
    Write-Host "  🔷 Backend .NET:  http://localhost:8080/api" -ForegroundColor Blue
    Write-Host "  🟢 Backend OEM:   http://localhost:4000/api" -ForegroundColor Green
    Write-Host "  🔶 Frontend:      http://localhost:4200" -ForegroundColor Yellow
} elseif ($allGood) {
    Write-Host "  ⚠️  Environment OK but services not running" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  Start all services with:" -ForegroundColor White
    Write-Host "  .\Test-Scripts\start-dev.ps1" -ForegroundColor Gray
} else {
    Write-Host "  ❌ Issues detected - review the checks above" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Common fixes:" -ForegroundColor White
    Write-Host "  1. Install missing dependencies: npm install" -ForegroundColor Gray
    Write-Host "  2. Ensure .NET SDK is installed" -ForegroundColor Gray
    Write-Host "  3. Check that all directories exist" -ForegroundColor Gray
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
