@echo off
echo ==================================================
echo   TRIGGERING NEW ALERT FOR DEMO VIDEO...
echo ==================================================
cd backend
python run_live_case.py
echo.
echo DONE! Check your Telegram now.
echo.
pause
