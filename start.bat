@echo off
echo.
echo ==========================================
echo   NotiQ — Smart Notification Filter
echo   Starting up...
echo ==========================================
echo.

echo [1/3] Installing backend dependencies...
cd backend
pip install -r requirements.txt -q
echo Done.

echo [2/3] Starting FastAPI backend...
start "NotiQ Backend" cmd /k "uvicorn main:app --host 0.0.0.0 --port 8000"
timeout /t 3 >nul

echo [3/3] Starting React frontend...
cd ..\frontend
call npm install -q
start "NotiQ Frontend" cmd /k "npm run dev"

echo.
echo ==========================================
echo   NotiQ is running!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo ==========================================
echo.
pause
