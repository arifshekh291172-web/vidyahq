@echo off
setlocal EnableExtensions EnableDelayedExpansion
title VidyaHQ - GitHub Push
cd /d "%~dp0"

echo.
echo ======================================================
echo   VidyaHQ - Push Changes to GitHub
echo ======================================================
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Git is not installed or not in PATH.
  pause
  exit /b 1
)

if not exist ".git" (
  echo [ERROR] This folder is not initialized as a Git repository yet.
  pause
  exit /b 1
)

git remote -v
echo.
echo Current changes:
git status --short
echo.

set "MSG="
set /p MSG="Enter commit message (leave blank for timestamped update): "
if not defined MSG (
  for /f "usebackq delims=" %%T in (`powershell -NoProfile -Command "Get-Date -Format 'yyyy-MM-dd HH:mm'"`) do set "STAMP=%%T"
  set "MSG=Update VidyaHQ (!STAMP!)"
)

echo.
echo [1/3] Staging all changes...
git add -A
if errorlevel 1 (
  echo [ERROR] git add failed.
  pause
  exit /b 1
)

git diff --cached --quiet
if not errorlevel 1 (
  echo [INFO] No new changes to commit. Checking push status...
) else (
  echo [2/3] Committing: "!MSG!"
  git commit -m "!MSG!"
  if errorlevel 1 (
    echo [ERROR] git commit failed.
    pause
    exit /b 1
  )
)

echo [3/3] Pushing to GitHub (origin main)...
git push -u origin main
if errorlevel 1 (
  echo.
  echo [ERROR] Push failed. Check your internet connection or GitHub credentials.
  pause
  exit /b 1
)

echo.
echo [OK] Successfully pushed to GitHub!
echo.
pause
exit /b 0
