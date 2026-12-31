@echo off
setlocal EnableExtensions
title VidyaHQ - Stop Server
cd /d "%~dp0"

echo.
echo ======================================================
echo   Stopping VidyaHQ Server (Port 3000)
echo ======================================================
echo.

set "STOPPED=0"

for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":3000 .*LISTENING"') do (
  if not "%%P"=="0" (
    echo [INFO] Stopping process PID %%P listening on port 3000...
    taskkill /F /T /PID %%P >nul 2>&1
    set "STOPPED=1"
  )
)

REM Close titled server window if still open
taskkill /F /FI "WINDOWTITLE eq VidyaHQ Server*" >nul 2>&1

if "%STOPPED%"=="1" (
  echo [OK] VidyaHQ server stopped successfully.
) else (
  echo [INFO] No VidyaHQ server was listening on port 3000.
)

echo.
timeout /t 2 /nobreak >nul
exit /b 0
