@echo off
TITLE MEDIX - LAUNCH CONTROL
COLOR 0B
CLS

ECHO ========================================================
ECHO          MEDIX: SYSTEM STARTUP SEQUENCE
ECHO ========================================================
ECHO.

:: 1. Cleanup Old Processes
ECHO [1/4] Cleaning up previous sessions...
taskkill /F /IM python.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

:: 2. Start Backend (Django)
ECHO [2/4] Initializing Backend Server (Port 8000)...
cd backend
:: Install requirements quietly to ensure stability
pip install -r requirements.txt >nul 2>&1
:: Start server in a new minimized window
start /MIN "MEDIX_BACKEND" cmd /k "python manage.py runserver 0.0.0.0:8000"
cd ..
timeout /t 5 >nul

:: 3. Start Frontend (Vite)
ECHO [3/4] Initializing Frontend Interface (Port 5173)...
cd frontend
:: Start vite in a new minimized window
start /MIN "MEDIX_FRONTEND" cmd /k "npm run dev -- --host"
cd ..
timeout /t 4 >nul

:: 4. Launch Dashboard
ECHO [4/4] Launching Admin Dashboard...
start http://localhost:5173/dashboard

ECHO.
ECHO ========================================================
ECHO    SYSTEM ONLINE - MINIMIZED WINDOWS RUNNING
ECHO ========================================================
ECHO.
ECHO    - Backend is running in background.
ECHO    - Frontend is running in background.
ECHO    - Dashboard opened in your browser.
ECHO.
ECHO    DO NOT CLOSE THE MINIMIZED COMMAND WINDOWS.
ECHO.
PAUSE
