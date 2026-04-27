#!/bin/bash
# NotiQ Startup Script
set -e

echo ""
echo "=========================================="
echo "  NotiQ — Smart Notification Filter"
echo "  Starting up..."
echo "=========================================="
echo ""

# Backend
echo "[1/3] Installing backend dependencies..."
cd backend
pip install -r requirements.txt -q
echo "✓ Backend ready"

# Start backend in background
echo "[2/3] Starting FastAPI backend on port 8000..."
uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
echo "✓ Backend started (PID: $BACKEND_PID)"

# Wait for backend to be ready
sleep 3

# Frontend
echo "[3/3] Starting React frontend on port 5173..."
cd ../frontend
npm install -q
npm run dev &
FRONTEND_PID=$!

echo ""
echo "=========================================="
echo "  NotiQ is running!"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo "=========================================="
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for both
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT
wait
