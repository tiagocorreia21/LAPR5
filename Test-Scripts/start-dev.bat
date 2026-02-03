@echo off
REM Script to start Backend (.NET), Backend (OEM Node.js), and Frontend development servers
REM Usage: start-dev.bat

setlocal enabledelayedexpansion

echo.
echo ============================================
echo   Starting Backend and Frontend Servers
echo ============================================
echo.

REM Get the directory where this script is located
set PROJECT_ROOT=%~dp0
set PROJECT_ROOT=%SCRIPT_DIR%..

REM Normalize path
for %%i in ("%PROJECT_ROOT%") do set PROJECT_ROOT=%%~fi

REM Define paths
set BACKEND_DOTNET_PATH=%PROJECT_ROOT%\backend\WebApi
set BACKEND_OEM_PATH=%PROJECT_ROOT%\oem
set SCHEDULER_PATH=%PROJECT_ROOT%\scheduler\servidor
set FRONTEND_PATH=%PROJECT_ROOT%\frontend

REM Check if paths exist
if not exist "%BACKEND_DOTNET_PATH%" (
    echo [ERROR] Backend .NET path not found: %BACKEND_DOTNET_PATH%
    pause
    exit /b 1
)

if not exist "%BACKEND_OEM_PATH%" (
    echo [ERROR] Backend OEM path not found: %BACKEND_OEM_PATH%
    pause
    exit /b 1
)

if not exist "%SCHEDULER_PATH%" (
    echo [ERROR] Scheduler path not found: %SCHEDULER_PATH%
    pause
    exit /b 1
)

if not exist "%FRONTEND_PATH%" (
    echo [ERROR] Frontend path not found: %FRONTEND_PATH%
    pause
    exit /b 1
)

echo [OK] All paths verified
echo.

REM Kill any existing processes on ports 8080, 4000, 4200, and 5000
echo Cleaning up old processes on ports 8080, 4000, 4200, 5000...
taskkill /F /IM dotnet.exe 2>nul
taskkill /F /IM node.exe 2>nul
taskkill /F /IM swipl-win.exe 2>nul
taskkill /F /IM swipl.exe 2>nul
timeout /t 2 /nobreak

REM Alternative port cleanup using PowerShell
powershell -Command "Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }" 2>nul
powershell -Command "Get-NetTCPConnection -LocalPort 4000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }" 2>nul
powershell -Command "Get-NetTCPConnection -LocalPort 4200 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }" 2>nul
powershell -Command "Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }" 2>nul

echo [OK] Old processes stopped
echo.

REM Start Backend .NET
echo Starting Backend .NET Server (Port 8080)...
start "Backend .NET Server" cmd /k "cd /d "%BACKEND_DOTNET_PATH%" & dotnet run --project WebApi.csproj"
echo [OK] Backend .NET started

REM Wait a moment before starting next service
timeout /t 3 /nobreak

REM Start Backend OEM (Node.js)
echo Starting Backend OEM Server (Port 4000)...
start "Backend OEM Server" cmd /k "cd /d "%BACKEND_OEM_PATH%" & npm start"
echo [OK] Backend OEM started

REM Wait a moment before starting next service
timeout /t 3 /nobreak

REM Start Prolog Scheduler
echo Starting Prolog Scheduler Server (Port 5000)...
start "Prolog Scheduler" cmd /k "cd /d "%SCHEDULER_PATH%" & swipl -s Servidor.pl -g "server(5000)" -t halt"
echo [OK] Prolog Scheduler started

REM Wait for backends to initialize
timeout /t 5 /nobreak

REM Start Frontend
echo Starting Frontend Server (Port 4200)...
start "Frontend Server" cmd /k "cd /d "%FRONTEND_PATH%" & npm start"
echo [OK] Frontend started

echo.
echo ============================================
echo   All Servers Starting...
echo ============================================
echo.
echo [INFO] Backend .NET:      http://localhost:8080/api
echo [INFO] Backend OEM:       http://localhost:4000/api
echo [INFO] Prolog Scheduler:  http://localhost:5000
echo [INFO] Frontend:          http://localhost:4200
echo.
echo [INFO] Please wait 30-60 seconds for all servers to fully start
echo [INFO] The frontend will automatically open in your browser
echo.
echo Press any key to close this window (servers will keep running)
pause
