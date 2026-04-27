import asyncio
import json
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from typing import Optional
from collections import defaultdict

from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from apscheduler.schedulers.asyncio import AsyncIOScheduler

from database import engine, SessionLocal, get_db
from models import Base, Notification, UserPreference, Session as SessionModel, BlockedSender
from classifier import get_classifier
from context_engine import get_context_engine
from notification_generator import generate_notification, generate_seed_notifications

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()
connected_clients: list[WebSocket] = []
current_session_id: Optional[int] = None


async def broadcast(data: dict):
    disconnected = []
    for ws in connected_clients:
        try:
            await ws.send_text(json.dumps(data, default=str))
        except Exception:
            disconnected.append(ws)
    for ws in disconnected:
        connected_clients.remove(ws)


def create_notification_in_db(db: Session, notif_data: dict) -> Notification:
    classifier = get_classifier()
    engine_ctx = get_context_engine()

    result = classifier.classify(notif_data["title"], notif_data["body"], notif_data["source"])

    pref = db.query(UserPreference).filter(UserPreference.source == notif_data["source"]).first()
    score = result["score"]
    if pref:
        if pref.is_blacklisted:
            score = max(1.0, score * 0.1)
        score = min(99.0, score * pref.allowed_ratio + pref.priority_boost)

    blocked_sender = db.query(BlockedSender).filter(
        BlockedSender.sender == notif_data["sender"]
    ).first()
    if blocked_sender:
        score = max(1.0, score * 0.05)

    mode = engine_ctx.get_current_mode()
    should_deliver, delivery_reason = engine_ctx.should_deliver(notif_data["source"], score, mode)

    status = "delivered" if should_deliver else "blocked"

    notif = Notification(
        source=notif_data["source"],
        sender=notif_data["sender"],
        title=notif_data["title"],
        body=notif_data["body"],
        timestamp=notif_data.get("timestamp", datetime.utcnow()),
        urgency_score=score,
        urgency_label=result["label"],
        status=status,
        reason=result["reason"] if should_deliver else delivery_reason,
        is_read=False,
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif


async def generate_and_broadcast():
    db = SessionLocal()
    try:
        notif_data = generate_notification()
        notif = create_notification_in_db(db, notif_data)

        await broadcast({
            "type": "new_notification",
            "notification": {
                "id": notif.id,
                "source": notif.source,
                "sender": notif.sender,
                "title": notif.title,
                "body": notif.body,
                "timestamp": notif.timestamp.isoformat(),
                "urgency_score": notif.urgency_score,
                "urgency_label": notif.urgency_label,
                "status": notif.status,
                "reason": notif.reason,
                "is_read": notif.is_read,
                "user_feedback": notif.user_feedback,
            }
        })

        stats = compute_stats(db)
        await broadcast({"type": "stats_update", "stats": stats})
    except Exception as e:
        logger.error(f"Error generating notification: {e}")
    finally:
        db.close()


def compute_stats(db: Session) -> dict:
    total = db.query(Notification).count()
    delivered = db.query(Notification).filter(Notification.status == "delivered").count()
    filtered = total - delivered
    noise_pct = round((filtered / total * 100) if total > 0 else 0, 1)

    by_source = {}
    for src in ["WhatsApp", "Gmail", "Instagram", "LinkedIn", "Zomato", "Paytm", "News", "YouTube"]:
        src_total = db.query(Notification).filter(Notification.source == src).count()
        src_delivered = db.query(Notification).filter(
            Notification.source == src, Notification.status == "delivered"
        ).count()
        if src_total > 0:
            by_source[src] = {
                "total": src_total,
                "delivered": src_delivered,
                "blocked": src_total - src_delivered,
                "allowed_pct": round(src_delivered / src_total * 100, 1),
            }

    by_hour = defaultdict(lambda: {"delivered": 0, "blocked": 0})
    cutoff = datetime.utcnow() - timedelta(hours=24)
    recent = db.query(Notification).filter(Notification.timestamp >= cutoff).all()
    for n in recent:
        h = n.timestamp.strftime("%H:00")
        if n.status == "delivered":
            by_hour[h]["delivered"] += 1
        else:
            by_hour[h]["blocked"] += 1

    by_label = {}
    for label in ["critical", "high", "medium", "low", "spam"]:
        by_label[label] = db.query(Notification).filter(Notification.urgency_label == label).count()

    return {
        "total": total,
        "delivered": delivered,
        "filtered": filtered,
        "noise_pct": noise_pct,
        "by_source": by_source,
        "by_hour": dict(by_hour),
        "by_label": by_label,
        "time_saved_minutes": round(filtered * 8 / 60, 1),
    }


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        count = db.query(Notification).count()
        if count == 0:
            logger.info("Seeding database with initial notifications...")
            seed_data = generate_seed_notifications(80)
            for nd in seed_data:
                create_notification_in_db(db, nd)
            logger.info(f"Seeded {len(seed_data)} notifications")

        for src in ["WhatsApp", "Gmail", "Instagram", "LinkedIn", "Zomato", "Paytm", "News", "YouTube"]:
            pref = db.query(UserPreference).filter(UserPreference.source == src).first()
            if not pref:
                db.add(UserPreference(source=src, allowed_ratio=1.0, is_blacklisted=False, priority_boost=0.0))
        db.commit()
    finally:
        db.close()

    scheduler.add_job(generate_and_broadcast, "interval", seconds=8, id="notif_gen")
    scheduler.start()
    logger.info("Scheduler started — generating notifications every 8s")

    yield

    scheduler.shutdown()
    logger.info("Scheduler stopped")


app = FastAPI(title="NotiQ API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class FeedbackRequest(BaseModel):
    action: str


class ModeRequest(BaseModel):
    mode: str


class ThresholdRequest(BaseModel):
    mode: str
    threshold: int


@app.get("/api/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.get("/api/notifications")
def get_notifications(
    limit: int = 100,
    status: str = "all",
    db: Session = Depends(get_db)
):
    q = db.query(Notification).order_by(Notification.timestamp.desc())
    if status != "all":
        q = q.filter(Notification.status == status)
    notifs = q.limit(limit).all()
    return [
        {
            "id": n.id,
            "source": n.source,
            "sender": n.sender,
            "title": n.title,
            "body": n.body,
            "timestamp": n.timestamp.isoformat(),
            "urgency_score": n.urgency_score,
            "urgency_label": n.urgency_label,
            "status": n.status,
            "reason": n.reason,
            "is_read": n.is_read,
            "user_feedback": n.user_feedback,
        }
        for n in notifs
    ]


@app.get("/api/notifications/{notif_id}")
def get_notification(notif_id: int, db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.id == notif_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    return n


@app.post("/api/notifications/{notif_id}/feedback")
async def submit_feedback(notif_id: int, req: FeedbackRequest, db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.id == notif_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Not found")

    n.user_feedback = req.action
    n.is_read = True

    if req.action == "blocked":
        blocked = db.query(BlockedSender).filter(BlockedSender.sender == n.sender).first()
        if not blocked:
            db.add(BlockedSender(sender=n.sender, source=n.source))

        pref = db.query(UserPreference).filter(UserPreference.source == n.source).first()
        if pref:
            pref.allowed_ratio = max(0.1, pref.allowed_ratio * 0.85)
        db.commit()
        return {"message": f"Got it — I'll filter {n.sender} more aggressively", "action": "blocked"}

    elif req.action == "approved":
        pref = db.query(UserPreference).filter(UserPreference.source == n.source).first()
        if pref:
            pref.allowed_ratio = min(1.5, pref.allowed_ratio * 1.05)
        db.commit()
        return {"message": f"Noted — boosting priority for {n.source}", "action": "approved"}

    db.commit()
    return {"message": "Feedback recorded", "action": req.action}


@app.get("/api/stats/summary")
def get_stats(db: Session = Depends(get_db)):
    return compute_stats(db)


@app.get("/api/stats/timeline")
def get_timeline(db: Session = Depends(get_db)):
    cutoff = datetime.utcnow() - timedelta(hours=24)
    notifs = db.query(Notification).filter(Notification.timestamp >= cutoff).all()

    timeline = defaultdict(lambda: {"hour": "", "delivered": 0, "blocked": 0, "total": 0})
    for n in notifs:
        h = n.timestamp.strftime("%H:00")
        timeline[h]["hour"] = h
        timeline[h]["total"] += 1
        if n.status == "delivered":
            timeline[h]["delivered"] += 1
        else:
            timeline[h]["blocked"] += 1

    return sorted(timeline.values(), key=lambda x: x["hour"])


@app.get("/api/context/mode")
def get_mode():
    engine = get_context_engine()
    return engine.get_mode_rules()


@app.post("/api/context/mode")
def set_mode(req: ModeRequest):
    engine = get_context_engine()
    valid_modes = ["Work", "Focus", "Sleep", "Commute", "Free"]
    if req.mode not in valid_modes:
        raise HTTPException(status_code=400, detail=f"Invalid mode. Choose from: {valid_modes}")
    engine.set_manual_mode(req.mode)
    return engine.get_mode_rules()


@app.delete("/api/context/mode")
def reset_mode():
    engine = get_context_engine()
    engine.clear_manual_mode()
    return engine.get_mode_rules()


@app.get("/api/preferences")
def get_preferences(db: Session = Depends(get_db)):
    prefs = db.query(UserPreference).all()
    blocked = db.query(BlockedSender).all()
    return {
        "preferences": [
            {
                "source": p.source,
                "allowed_ratio": p.allowed_ratio,
                "is_blacklisted": p.is_blacklisted,
                "priority_boost": p.priority_boost,
            }
            for p in prefs
        ],
        "blocked_senders": [
            {"sender": b.sender, "source": b.source, "blocked_at": b.blocked_at.isoformat()}
            for b in blocked
        ],
    }


@app.post("/api/preferences/{source}/blacklist")
def blacklist_source(source: str, db: Session = Depends(get_db)):
    pref = db.query(UserPreference).filter(UserPreference.source == source).first()
    if pref:
        pref.is_blacklisted = True
        db.commit()
    return {"message": f"{source} blacklisted"}


@app.delete("/api/preferences/{source}/blacklist")
def unblacklist_source(source: str, db: Session = Depends(get_db)):
    pref = db.query(UserPreference).filter(UserPreference.source == source).first()
    if pref:
        pref.is_blacklisted = False
        pref.allowed_ratio = 1.0
        db.commit()
    return {"message": f"{source} unblacklisted"}


@app.delete("/api/preferences/senders/{sender}")
def unblock_sender(sender: str, db: Session = Depends(get_db)):
    db.query(BlockedSender).filter(BlockedSender.sender == sender).delete()
    db.commit()
    return {"message": f"{sender} unblocked"}


@app.post("/api/preferences/reset")
def reset_preferences(db: Session = Depends(get_db)):
    db.query(UserPreference).update({"allowed_ratio": 1.0, "is_blacklisted": False, "priority_boost": 0.0})
    db.query(BlockedSender).delete()
    db.commit()
    return {"message": "All preferences reset"}


@app.get("/api/context/all-modes")
def get_all_modes():
    engine = get_context_engine()
    return engine.get_all_modes()


@app.websocket("/ws/notifications")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.append(websocket)
    logger.info(f"WebSocket client connected. Total: {len(connected_clients)}")

    db = SessionLocal()
    try:
        stats = compute_stats(db)
        await websocket.send_text(json.dumps({"type": "connected", "stats": stats}))

        while True:
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30)
            except asyncio.TimeoutError:
                await websocket.send_text(json.dumps({"type": "ping"}))
    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
    finally:
        if websocket in connected_clients:
            connected_clients.remove(websocket)
        db.close()
