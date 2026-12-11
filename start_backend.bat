@echo off
title Campus Navigator - Backend - keep this window open
cd /d %~dp0backend

if not exist venv (
  echo First time only: creating venv and installing backend packages...
  python -m venv venv
  venv\Scripts\python.exe -m pip install -r requirements.txt
  echo.
)

echo Backend starting on http://localhost:8000   (stop: Ctrl+C)
echo Database: MySQL - set through backend\.env (DATABASE_URL)
echo.
venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
pause
