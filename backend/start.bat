@echo off
echo ============================================
echo   DeutschTrainer AI - Starting Server
echo ============================================
echo.

:: Check if .env exists
if not exist ".env" (
    echo [WARNING] .env file not found - API key not set!
    echo Create a .env file here with: GEMINI_API_KEY=your_key_here
    echo Get your key at: https://aistudio.google.com/app/apikey
    echo.
    echo Starting anyway - you can add the key and restart.
    echo.
)

set PYTHON=C:\Users\ASUS\AppData\Local\Microsoft\WindowsApps\python3.10.exe

echo Installing/verifying Python dependencies...
"%PYTHON%" -m pip install fastapi "uvicorn[standard]" google-generativeai python-dotenv httpx pydantic --quiet

echo.
echo [OK] Dependencies ready.
echo.
echo Starting server at http://localhost:8000
echo Open this URL in Chrome after the server starts.
echo Press Ctrl+C to stop.
echo.

"%PYTHON%" -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
