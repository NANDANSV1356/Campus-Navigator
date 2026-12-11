@echo off
title Campus Navigator - Launcher
cd /d %~dp0

echo ============================================
echo  Campus Navigator - starting both servers
echo ============================================
echo.

if exist "backend\.env" goto backend_env_ok
echo First time only: creating backend\.env from the template.
echo In Notepad, put YOUR MySQL password in the DATABASE_URL line,
echo then save and close Notepad to continue.
echo.
copy "backend\.env.example" "backend\.env" >nul
notepad "backend\.env"

:backend_env_ok
if exist "frontend\.env" goto frontend_env_ok
echo Creating frontend\.env for the real backend - MySQL mode...
echo VITE_API_URL=http://localhost:8000> "frontend\.env"
echo VITE_USE_MOCK=false>> "frontend\.env"

:frontend_env_ok
echo Starting BACKEND  - http://localhost:8000  (new window)
start "Campus Navigator - Backend" "%~dp0start_backend.bat"

echo Starting FRONTEND - http://localhost:5173  (new window)
start "Campus Navigator - Frontend" "%~dp0start_frontend.bat"

echo.
echo Both servers are starting - the browser opens in a few seconds.
echo Keep the two new windows OPEN while you use the project.
echo To stop: close those two windows (or press Ctrl+C inside each).
timeout /t 8 /nobreak >nul
start http://localhost:5173
exit
