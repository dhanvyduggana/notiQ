from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.orm import DeclarativeBase
from datetime import datetime


class Base(DeclarativeBase):
    pass


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    source = Column(String, index=True)
    sender = Column(String)
    title = Column(String)
    body = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)
    urgency_score = Column(Float, default=50.0)
    urgency_label = Column(String, default="medium")
    status = Column(String, default="delivered")
    reason = Column(Text)
    user_feedback = Column(String, nullable=True)
    is_read = Column(Boolean, default=False)


class UserPreference(Base):
    __tablename__ = "user_preferences"

    id = Column(Integer, primary_key=True, index=True)
    source = Column(String, unique=True, index=True)
    allowed_ratio = Column(Float, default=1.0)
    is_blacklisted = Column(Boolean, default=False)
    priority_boost = Column(Float, default=0.0)


class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    mode = Column(String, default="Work")
    started_at = Column(DateTime, default=datetime.utcnow)
    total_received = Column(Integer, default=0)
    total_delivered = Column(Integer, default=0)
    noise_reduced_pct = Column(Float, default=0.0)


class BlockedSender(Base):
    __tablename__ = "blocked_senders"

    id = Column(Integer, primary_key=True, index=True)
    sender = Column(String, unique=True, index=True)
    source = Column(String)
    blocked_at = Column(DateTime, default=datetime.utcnow)
