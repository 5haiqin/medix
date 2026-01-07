@echo off
echo ========================================
echo   MEDIX - Starting All Services
echo ========================================
echo.

echo [1/2] Starting Backend...
start "MEDIX Backend" cmd /k "cd backend && python manage.py runserver"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend...
start "MEDIX Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo   MEDIX is starting...
echo   Backend: http://localhost:8000
echo   Frontend: http://localhost:5173
echo ========================================
echo.
echo Wait 10 seconds, then open your browser to:
echo http://localhost:5173
echo.

timeout /t 10 /nobreak

echo Opening browser...
start http://localhost:5173

echo.
echo Done! MEDIX is running.
echo Close this window when you're finished with your demo.
pause
