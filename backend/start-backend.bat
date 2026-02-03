@echo off
REM Backend Development Startup Script
REM Project: LEI-SEM5-PI-2025-26-3DI-05_v2

echo ========================================
echo   Backend Development Server
echo ========================================
echo.

REM Check if we're in the right directory
if not exist "WebApi\WebApi.csproj" (
    echo ERROR: This script must be run from the backend folder!
    echo Current directory: %CD%
    echo Expected: ...\backend\
    pause
    exit /b 1
)

echo [1/3] Checking prerequisites...
echo   - .NET 9.0 SDK: Checking...
dotnet --version >nul 2>&1
if errorlevel 1 (
    echo   ERROR: .NET SDK not found! Install from https://dotnet.microsoft.com
    pause
    exit /b 1
)
echo   - .NET SDK: OK

echo.
echo [2/3] Checking configuration files...
if not exist "WebApi\appsettings.Development.json" (
    echo   WARNING: appsettings.Development.json not found!
    echo   Create it with Auth0 secret. See QUICKREF_AUTH0_SECRET.md
    echo.
    pause
)
echo   - Configuration: OK

echo.
echo [3/3] Starting backend...
echo   - Environment: Development
echo   - Port: http://localhost:8080
echo   - Swagger: http://localhost:8080/swagger
echo   - Press Ctrl+C to stop
echo.

cd WebApi
dotnet run

