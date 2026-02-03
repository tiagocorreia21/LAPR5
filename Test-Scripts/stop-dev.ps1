# Stop All Development Servers Script
# Usage: .\stop-dev.ps1

Write-Host "🛑 Stopping All Development Servers..." -ForegroundColor Red
Write-Host ""

# Function to kill processes on specific ports
function Kill-ProcessOnPort {
    param(
        [int]$Port,
        [string]$ServiceName
    )
    
    try {
        $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        if ($connections) {
            foreach ($conn in $connections) {
                $process = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
                if ($process) {
                    Write-Host "  Stopping $ServiceName (Port $Port, PID: $($conn.OwningProcess))..." -ForegroundColor Yellow
                    Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
                    Write-Host "  ✅ $ServiceName stopped" -ForegroundColor Green
                }
            }
        } else {
            Write-Host "  ℹ️  $ServiceName (Port $Port): Not running" -ForegroundColor Gray
        }
    } catch {
        Write-Host "  ℹ️  $ServiceName (Port $Port): Not running" -ForegroundColor Gray
    }
}

# Stop services by port
Write-Host "📡 Stopping services by port..." -ForegroundColor Cyan
Kill-ProcessOnPort -Port 8080 -ServiceName "Backend .NET"
Kill-ProcessOnPort -Port 4000 -ServiceName "Backend OEM"
Kill-ProcessOnPort -Port 4200 -ServiceName "Frontend"

Write-Host ""

# Also kill by process name as backup
Write-Host "🔄 Cleaning up remaining processes..." -ForegroundColor Cyan

$dotnetProcesses = Get-Process | Where-Object { $_.ProcessName -eq "dotnet" }
if ($dotnetProcesses) {
    Write-Host "  Stopping $($dotnetProcesses.Count) dotnet process(es)..." -ForegroundColor Yellow
    $dotnetProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    Write-Host "  ✅ Dotnet processes stopped" -ForegroundColor Green
} else {
    Write-Host "  ℹ️  No dotnet processes running" -ForegroundColor Gray
}

$nodeProcesses = Get-Process | Where-Object { $_.ProcessName -eq "node" }
if ($nodeProcesses) {
    Write-Host "  Stopping $($nodeProcesses.Count) node process(es)..." -ForegroundColor Yellow
    $nodeProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    Write-Host "  ✅ Node processes stopped" -ForegroundColor Green
} else {
    Write-Host "  ℹ️  No node processes running" -ForegroundColor Gray
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ All development servers have been stopped!" -ForegroundColor Green
Write-Host ""
Write-Host "To start the servers again, run:" -ForegroundColor White
Write-Host "  .\Test-Scripts\start-dev.ps1" -ForegroundColor Gray
Write-Host ""
