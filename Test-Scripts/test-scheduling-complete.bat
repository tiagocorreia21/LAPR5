@echo off
REM Complete Scheduling Test Suite
REM Creates test VVNs and runs all scheduling algorithms

echo ========================================
echo   Complete Scheduling Test Suite
echo ========================================
echo.

powershell.exe -ExecutionPolicy Bypass -File "%~dp0test-scheduling-complete.ps1" %*

