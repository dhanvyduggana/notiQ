# NotiQ — Smart Notification Filter System

**Hackathon-winning project: Context-aware AI notification filter with real-time ML classification**

---

## Quick Start

### Option 1: One command (Mac/Linux)
```bash
chmod +x start.sh && ./start.sh
```

### Option 2: Windows
```
Double-click start.bat
```

### Option 3: Manual

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend (new terminal):**
```bash
cd frontend
npm install
npm run dev
```

**Open:** http://localhost:5173

---

## What's Built

### Backend (FastAPI + Python)
- `main.py` — FastAPI app, all REST endpoints, WebSocket server
- `models.py` — SQLAlchemy models (Notification, UserPreference, Session, BlockedSender)
- `database.py` — SQLite connection
- `classifier.py` — TF-IDF + Logistic Regression ML classifier (pre-trained on 150 examples)
- `context_engine.py` — Auto-detects Work/Focus/Sleep/Commute/Free mode by time of day
- `notification_generator.py` — Realistic notification generator (8 sources, 80+ templates)

### Frontend (React + Vite)
- **Dashboard** — Live feed, mode selector, Before/After toggle, stat cards
- **Analytics** — 4 charts: timeline, source pie, urgency distribution, filter rate
- **Settings** — Per-source blacklist, blocked senders manager, data export

### Key Features
1. **Real-time WebSocket** — Notifications arrive live every 8 seconds
2. **Before/After toggle** — Dramatic demo: chaos → filtered in one click
3. **Explainable AI** — Every notification shows exactly WHY it was filtered
4. **Adaptive learning** — Clicking "Block sender" trains the system on your preferences
5. **Auto mode detection** — Detects Work/Sleep/Commute by time of day automatically
6. **Focus Shield** — Red border UI effect when Focus mode is active
7. **Time saved counter** — Shows minutes of focus time protected

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notifications | Get notifications (filter by status) |
| POST | /api/notifications/{id}/feedback | Submit approve/snooze/blocked |
| GET | /api/stats/summary | Stats: total, filtered, noise%, by source |
| GET | /api/stats/timeline | Hourly chart data |
| GET | /api/context/mode | Current mode + rules |
| POST | /api/context/mode | Override mode manually |
| GET | /api/preferences | Source preferences + blocked senders |
| POST | /api/preferences/{source}/blacklist | Blacklist an entire source |
| WS | /ws/notifications | Real-time WebSocket stream |

**Swagger UI:** http://localhost:8000/docs

---

## Demo Script (3 minutes)

1. **Open** http://localhost:5173
2. **Point out** the stat cards animating on load — X% noise blocked already
3. **Click "Show before (chaos)"** — all notifications flood in, overwhelming
4. **Click "See filtered view"** — snap back to just the important ones. That's your WOW moment.
5. **Switch to Focus mode** — watch the red Focus Shield border appear
6. **Expand a notification** → click "Block sender" → show the toast and explain adaptive learning
7. **Navigate to Analytics** — show the charts with real data
8. **Key message:** "Score 94: OTP keyword detected from Gmail" — explainable AI, not a black box

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v3 |
| Animations | Framer Motion |
| Charts | Recharts |
| Backend | FastAPI, Python 3.11 |
| Database | SQLite + SQLAlchemy |
| ML | scikit-learn (TF-IDF + Logistic Regression) |
| Real-time | WebSockets (native) |
| Scheduler | APScheduler (notification every 8s) |

---

## Requirements
- Python 3.9+
- Node.js 18+
- pip
- npm
