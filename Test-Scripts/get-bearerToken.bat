@echo off
setlocal enabledelayedexpansion

REM ======================================
REM  Auth0 Token Fetcher
REM  Obtém token Bearer do Auth0
REM ======================================

echo.
echo ========================================
echo  Auth0 Token Fetcher
echo ========================================
echo.

REM Configuração (substitua com suas credenciais)
set AUTH0_DOMAIN=dev-24t7g72wqtwqysgd.eu.auth0.com
set CLIENT_ID=nHY8yiumeaP1KQByYeSsUch9xmpnpkM0
set CLIENT_SECRET=qmUuzGTgnVO9ysePCufzC9Pj7bMd68MsUKDCQz0YQ27a-qjmc7sJfCqrEU936Jta
set AUDIENCE="https://bilbao-port"

# 2. Testar endpoint com token correto (substitua YOUR_TOKEN_HERE)
curl -X GET "http://localhost:4000/api/operationPlans?from=2026-01-03&to=2026-01-10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

REM Verificar se curl está disponível
where curl >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] curl nao encontrado. Instale o curl ou use Windows 10+
    pause
    exit /b 1
)

echo [INFO] Requesting Auth0 token...
echo.
echo Domain: %AUTH0_DOMAIN%
echo Client ID: %CLIENT_ID%
echo Audience: %AUDIENCE%
echo.

REM Criar payload JSON
set "payload={\"grant_type\":\"client_credentials\",\"client_id\":\"%CLIENT_ID%\",\"client_secret\":\"%CLIENT_SECRET%\",\"audience\":\"%AUDIENCE%\"}"

REM Fazer request
curl -s -X POST "https://%AUTH0_DOMAIN%/oauth/token" ^
    -H "Content-Type: application/json" ^
    -d "%payload%" > response.json

REM Verificar se o request foi bem-sucedido
if %errorlevel% neq 0 (
    echo [ERROR] Failed to request token
    pause
    exit /b 1
)

REM Extrair token (requer PowerShell para parsing JSON)
for /f "delims=" %%i in ('powershell -Command "(Get-Content response.json | ConvertFrom-Json).access_token"') do set TOKEN=%%i

if "%TOKEN%"=="" (
    echo [ERROR] Failed to extract token from response
    echo.
    echo Response:
    type response.json
    del response.json
    pause
    exit /b 1
)

echo [SUCCESS] Token obtained successfully!
echo.
echo ========================================
echo  Authorization Header:
echo ========================================
echo Bearer %TOKEN%
echo.

REM Copiar para clipboard
echo %TOKEN% | clip
echo [INFO] Token copied to clipboard!
echo.

REM Salvar em ficheiro
echo %TOKEN% > auth0_token.txt
echo [INFO] Token saved to: auth0_token.txt
echo.

REM Cleanup
del response.json

REM Mostrar informações adicionais
powershell -Command "$json = Get-Content auth0_token.txt | ConvertFrom-Json; Write-Host '[INFO] Token Type:' $json.token_type; Write-Host '[INFO] Expires In:' $json.expires_in 'seconds'" 2>nul

pause
