@echo off
cd /d "%~dp0"
where python.exe >nul 2>&1
if errorlevel 1 (
  start "" "%~dp0dist\index.html"
) else (
  python.exe tools\launch.py
  if errorlevel 1 pause
)
