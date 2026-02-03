@echo off
REM Quick Scheduling Algorithm Test
REM Tests algorithms without creating VVNs

echo ========================================
echo   Quick Scheduling Algorithm Test
echo ========================================
echo.

powershell.exe -ExecutionPolicy Bypass -File "%~dp0test-algorithms-quick.ps1" %*

