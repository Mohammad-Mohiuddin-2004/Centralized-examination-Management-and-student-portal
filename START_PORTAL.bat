@echo off
title REVA University - Centralized Examination Portal Launcher
color 0A

echo ===================================================================
echo     REVA UNIVERSITY - CENTRALIZED EXAMINATION MANAGEMENT PORTAL
echo ===================================================================
echo.
echo [1/3] Starting Python FastAPI Backend Server on http://localhost:8000...
start "REVA Exam Backend Server" cmd /k "cd /d %~dp0 && python start_backend.py"

echo [2/3] Starting React Frontend UI Server on http://localhost:5173...
start "REVA Exam Frontend UI" cmd /k "cd /d %~dp0frontend && npm run dev"

echo [3/3] Waiting for servers to boot up...
timeout /t 4 /nobreak > nul

echo.
echo Launching Portal in your default web browser...
start http://localhost:5173

echo.
echo ===================================================================
echo   PORTAL IS LIVE!
echo   ---------------------------------------------------------------
echo   Web Portal URL:  http://localhost:5173
echo   API Swagger URL: http://localhost:8000/docs
echo.
echo   DEMO CREDENTIALS:
echo   - Admin:   username: admin       password: admin123
echo   - Student: SRN:      R23MCA001   password: password123
echo ===================================================================
echo.
echo (Keep the opened backend and frontend windows running while using the app.)
echo Press any key to exit this launcher window.
pause > nul
