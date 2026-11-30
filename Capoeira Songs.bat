@echo off
setlocal EnableExtensions
title Capoeira Songs
set "CAPOEIRA_ROOT=%~dp0"
powershell.exe -NoLogo -NoProfile -Command "& ([scriptblock]::Create([IO.File]::ReadAllText((Join-Path $env:CAPOEIRA_ROOT 'launch.ps1'))))"
if errorlevel 1 (
    echo.
    echo Startup failed. See the error above.
    pause
    exit /b 1
)
exit /b 0
