@echo off
setlocal EnableExtensions
title VidyaHQ - Start Server
cd /d "%~dp0"

echo.
echo ======================================================
echo   VidyaHQ - Education Institute Management SaaS
echo ======================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Please install Node.js LTS from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Installing dependencies...
  call npm.cmd install --legacy-peer-deps --no-audit --no-fund
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
) else (
  echo [1/3] Dependencies already installed.
)

if not exist ".next\BUILD_ID" (
  echo [2/3] Building production bundle...
  call npm.cmd run build
  if errorlevel 1 (
    echo [ERROR] Build failed.
    pause
    exit /b 1
  )
) else (
  echo [2/3] Production build found.
)

REM Check if port 3000 is already running
netstat -ano | findstr /R /C:":3000 .*LISTENING" >nul 2>&1
if not errorlevel 1 (
  echo [INFO] VidyaHQ appears to already be running on http://localhost:3000
  start "" "http://localhost:3000"
  timeout /t 2 /nobreak >nul
  exit /b 0
)

echo [3/3] Starting VidyaHQ server on http://localhost:3000 ...
start "VidyaHQ Server" cmd /k "cd /d ""%~dp0"" && npm.cmd run start -- -p 3000"

REM Wait up to 15s for server to come up
set /a TRIES=0
:WAIT_LOOP
timeout /t 1 /nobreak >nul
netstat -ano | findstr /R /C:":3000 .*LISTENING" >nul 2>&1
if not errorlevel 1 goto SERVER_READY
set /a TRIES+=1
if %TRIES% LSS 15 goto WAIT_LOOP

:SERVER_READY
echo.
echo [OK] VidyaHQ is live at http://localhost:3000
echo      Use stop.bat anytime to shut down the server.
echo.
start "" "http://localhost:3000"
timeout /t 3 /nobreak >nul
exit /b 0
