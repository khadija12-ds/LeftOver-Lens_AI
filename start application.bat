@echo off
title Leftover Lens AI - Startup
cd /d "%~dp0"

echo Starting Leftover Lens AI...
echo.

start "Leftover Lens AI - Backend" cmd /k "cd /d ""%~dp0"" && python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

start "Leftover Lens AI - Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"

timeout /t 5 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo Backend and frontend startup commands have been launched.
echo Keep both terminal windows open while using the application.
pause
