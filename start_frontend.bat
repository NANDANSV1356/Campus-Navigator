@echo off
title Campus Navigator - Frontend - keep this window open
cd /d %~dp0frontend

if not exist node_modules (
  echo First time only: installing frontend packages...
  call npm install
  echo.
)

echo Frontend starting on http://localhost:5173   (stop: Ctrl+C)
echo Open in browser:  http://localhost:5173
echo Teacher Site (hidden):  http://localhost:5173/#/teacher
echo.
call npm run dev
pause
