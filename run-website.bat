@echo off
title SkillScan AI Backend
cd /d "%~dp0backend"
set PORT=5050
echo Starting SkillScan AI backend...
echo.
echo App will open at: http://localhost:5050/app
echo Demo login: demo@skillscan.ai / demo123
echo.
start "" "http://localhost:5050/app"
where node >nul 2>nul
if %errorlevel%==0 (
  node server-lite.js
) else (
  "C:\Users\LENOVO\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" server-lite.js
)
pause
