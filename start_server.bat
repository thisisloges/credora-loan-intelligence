@echo off
echo ============================================
echo   CREDORA - Starting Prediction Server
echo ============================================
echo.
echo Starting Flask backend on http://127.0.0.1:5000
echo Once started, open frontend\index.html in your browser.
echo Press Ctrl+C to stop the server.
echo.
call "%~dp0venv\Scripts\activate.bat"
python app.py
