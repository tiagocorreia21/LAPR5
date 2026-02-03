@echo off
REM Batch wrapper for test-scheduler.ps1
REM This bypasses execution policy restrictions

echo ========================================
echo   Scheduler Testing Script
echo ========================================
echo.

powershell.exe -ExecutionPolicy Bypass -File "%~dp0test-scheduler.ps1" %*

