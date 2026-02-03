@echo off
REM Script to stop all development servers
REM Usage: stop-dev.bat

echo.
echo ============================================
echo   Stopping All Development Servers
echo ============================================
echo.

REM Kill processes on specific ports using PowerShell
echo Stopping Backend .NET (Port 8080)...
powershell -Command "Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo Stopping Backend OEM (Port 4000)...
powershell -Command "Get-NetTCPConnection -LocalPort 4000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo Stopping Frontend (Port 4200)...
powershell -Command "Get-NetTCPConnection -LocalPort 4200 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo.
echo Cleaning up remaining processes...
taskkill /F /IM dotnet.exe 2>nul
taskkill /F /IM node.exe 2>nul

echo.
echo ============================================
echo   All Servers Stopped
echo ============================================
echo.
echo To start the servers again, run:
echo   start-dev.bat
echo.
pause
