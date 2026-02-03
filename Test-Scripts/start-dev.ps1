# Script to start Backend (.NET), Backend (OEM Node.js), and Frontend development servers
# Usage: .\start-dev.ps1

Write-Host "🚀 Starting All Development Servers..." -ForegroundColor Cyan
Write-Host ""

# Get the project root directory
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $projectRoot
Write-Host "📁 Project Root: $projectRoot" -ForegroundColor Gray

# Define paths
$backendDotNetPath = Join-Path $projectRoot "backend\WebApi"
$backendOemPath = Join-Path $projectRoot "oem"
$frontendPath = Join-Path $projectRoot "frontend"

# Check if paths exist
if (-not (Test-Path $backendDotNetPath)) {
    Write-Host "❌ Backend .NET path not found: $backendDotNetPath" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $backendOemPath)) {
    Write-Host "❌ Backend OEM path not found: $backendOemPath" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $frontendPath)) {
    Write-Host "❌ Frontend path not found: $frontendPath" -ForegroundColor Red
    exit 1
}

Write-Host "✅ All paths verified" -ForegroundColor Green
Write-Host ""

# Function to kill processes on specific ports
function Kill-ProcessOnPort {
    param([int]$Port)
    
    try {
        $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        foreach ($conn in $connections) {
            Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
        }
    } catch {
        # Port not in use, continue
    }
}

# Kill any existing processes on ports 8080, 4000, and 4200
Write-Host "🔄 Cleaning up old processes on ports 8080, 4000, 4200..." -ForegroundColor Yellow
Kill-ProcessOnPort -Port 8080
Kill-ProcessOnPort -Port 4000
Kill-ProcessOnPort -Port 4200

# Also try to kill by process name
Get-Process | Where-Object { $_.ProcessName -eq "dotnet" } | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process | Where-Object { $_.ProcessName -eq "node" } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "✅ Old processes stopped" -ForegroundColor Green
Write-Host ""

# Start Backend .NET in a new PowerShell window
Write-Host "🔷 Starting Backend .NET Server (Port 8080)..." -ForegroundColor Blue
$backendDotNetProcess = Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd '$backendDotNetPath'; Write-Host '🔷 Backend .NET Server Starting...' -ForegroundColor Blue; dotnet run --project WebApi.csproj"
) -PassThru
Write-Host "✅ Backend .NET process started (PID: $($backendDotNetProcess.Id))" -ForegroundColor Green

# Wait a bit before starting next service
Start-Sleep -Seconds 3

# Start Backend OEM (Node.js) in a new PowerShell window
Write-Host "🟢 Starting Backend OEM Server (Port 4000)..." -ForegroundColor Green
$backendOemProcess = Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd '$backendOemPath'; Write-Host '🟢 Backend OEM Server Starting...' -ForegroundColor Green; npm start"
) -PassThru
Write-Host "✅ Backend OEM process started (PID: $($backendOemProcess.Id))" -ForegroundColor Green

# Wait for backends to initialize
Start-Sleep -Seconds 5

# Start Frontend in a new PowerShell window
Write-Host "🔶 Starting Frontend Server (Port 4200)..." -ForegroundColor Yellow
$frontendProcess = Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd '$frontendPath'; Write-Host '🔶 Frontend Server Starting...' -ForegroundColor Yellow; npm start"
) -PassThru
Write-Host "✅ Frontend process started (PID: $($frontendProcess.Id))" -ForegroundColor Green

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "✨ All Servers Starting..." -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Status:" -ForegroundColor Cyan
Write-Host "  🔷 Backend .NET:  http://localhost:8080/api" -ForegroundColor Blue
Write-Host "  🟢 Backend OEM:   http://localhost:4000/api" -ForegroundColor Green
Write-Host "  🔶 Frontend:      http://localhost:4200" -ForegroundColor Yellow
Write-Host ""
Write-Host "⏳ Please wait for all servers to fully start (approximately 30-60 seconds)..." -ForegroundColor Yellow
Write-Host "   The frontend will automatically open in your browser when ready." -ForegroundColor Gray
Write-Host ""
Write-Host "📝 Running Processes:" -ForegroundColor Cyan
Write-Host "   Backend .NET PID: $($backendDotNetProcess.Id)" -ForegroundColor Gray
Write-Host "   Backend OEM PID:  $($backendOemProcess.Id)" -ForegroundColor Gray
Write-Host "   Frontend PID:     $($frontendProcess.Id)" -ForegroundColor Gray
Write-Host ""
Write-Host "To stop the servers, close all PowerShell windows or press Ctrl+C in each window" -ForegroundColor Gray
Write-Host ""

# Wait for user to close the main window
Write-Host "Press any key to exit this launcher (servers will keep running)..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
