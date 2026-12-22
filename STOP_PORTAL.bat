@echo off
title Stop REVA Examination Portal
color 0C

echo ===================================================================
echo     STOPPING REVA EXAMINATION PORTAL SERVERS
echo ===================================================================
echo.

echo Terminating Backend and Frontend processes...
taskkill /FI "WINDOWTITLE eq REVA Exam Backend Server*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq REVA Exam Frontend UI*" /T /F >nul 2>&1

echo Shutting down any node/python servers on ports 8000 and 5173...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8000" ^| find "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5173" ^| find "LISTENING"') do taskkill /F /PID %%a >nul 2>&1

echo.
echo [OK] All Examination Portal services have been stopped successfully!
echo.
pause
