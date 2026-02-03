@echo off
REM Test script for Port Facilities Docks Endpoint
REM US 4.1.8 - Verify the docks dropdown endpoint is working

echo ========================================
echo Testing GET /api/portFacilities/docks
echo ========================================
echo.

REM Check if OEM backend is running
echo [1/4] Checking if OEM backend is running on port 4000...
curl -s http://localhost:4000/api/health >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: OEM backend is not running on port 4000
    echo Please start it with: cd oem ^&^& npm start
    exit /b 1
)
echo ✓ OEM backend is running
echo.

REM Check if C# backend is running
echo [2/4] Checking if C# backend is running on port 8080...
curl -s http://localhost:8080/api/dock >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: C# backend is not running on port 8080
    echo The docks endpoint will return 503 (service unavailable)
    echo Start it with: cd backend\WebApi ^&^& dotnet run
    echo.
) else (
    echo ✓ C# backend is running
    echo.
)

REM Test direct OEM endpoint (without auth - should return 401)
echo [3/4] Testing direct OEM endpoint (without auth)...
echo URL: http://localhost:4000/api/portFacilities/docks
curl -s -o nul -w "HTTP Status: %%{http_code}\n" http://localhost:4000/api/portFacilities/docks
echo Expected: 401 (Unauthorized - missing token)
echo.

REM Test through Angular proxy (without auth - should return 401)
echo [4/4] Testing through Angular proxy...
echo URL: http://localhost:4200/api/portFacilities/docks
curl -s -o nul -w "HTTP Status: %%{http_code}\n" http://localhost:4200/api/portFacilities/docks
echo Expected: 401 (Unauthorized - missing token)
echo.

echo ========================================
echo NEXT STEPS:
echo ========================================
echo 1. If you see 404 instead of 401, restart OEM backend:
echo    cd oem
echo    npm start
echo.
echo 2. To test with authentication, get a token and run:
echo    curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:4000/api/portFacilities/docks
echo.
echo 3. Frontend dropdown should now load real docks
echo    Navigate to VVE History and click Edit on a VVE
echo ========================================
