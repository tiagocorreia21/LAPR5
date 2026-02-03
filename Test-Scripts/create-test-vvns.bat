@echo off
REM Create Test VVNs for Scheduling Demo
REM Creates 5 VVNs on the same dock and day for optimal testing

echo ========================================
echo   Create Test VVNs for Scheduling
echo ========================================
echo.

powershell.exe -ExecutionPolicy Bypass -File "%~dp0create-test-vvns.ps1" %*

