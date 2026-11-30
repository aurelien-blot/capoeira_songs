@echo off
setlocal EnableExtensions
title Capoeira Songs
cd /d "%~dp0" || goto fail
where git >nul 2>&1 || (echo Git is required. Install from https://git-scm.com/ & goto fail)
where node >nul 2>&1 || (echo Node.js 20 or later is required. Install from https://nodejs.org/ & goto fail)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)" || goto fail
for /f "delims=" %%B in ('git branch --show-current') do set "BRANCH=%%B"
if not "%BRANCH%"=="main" (echo Switch to main before running this launcher. & goto fail)
echo Updating Capoeira Songs...
git pull --ff-only origin main || goto fail
echo Starting application...
start "Capoeira Songs server" cmd /k "node server.mjs"
powershell -NoProfile -Command "$u='http://127.0.0.1:5173'; for($i=0;$i -lt 40;$i++){try{if((Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 1).StatusCode -eq 200){exit 0}}catch{};Start-Sleep -Milliseconds 500};exit 1"
if errorlevel 1 (echo Server did not respond. Check the server window. & goto fail)
set "CHROME="
for /f "delims=" %%C in ('where chrome.exe 2^>nul') do if not defined CHROME set "CHROME=%%C"
if not defined CHROME if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not defined CHROME (echo Google Chrome not found. Install Chrome or open http://localhost:5173 manually. & goto fail)
start "" "%CHROME%" --new-window "http://localhost:5173" || goto fail
exit /b 0
:fail
echo Startup stopped. No local changes have been forcibly overwritten.
pause
exit /b 1
