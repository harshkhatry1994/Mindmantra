import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from typing import Optional

from app.auth import get_current_user
from app.database import db_insert, db_select, db_select_one, db_update

router = APIRouter(prefix="/mood", tags=["mood"])

class MoodCreate(BaseModel):
    score: int
    label: str
    note: Optional[str] = None

@router.post("/log")
async def log_mood(mood_data: MoodCreate, user: dict = Depends(get_current_user)):
    now = datetime.utcnow()
    mood_dict = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "score": mood_data.score,
        "label": mood_data.label,
        "note": mood_data.note,
        "created_at": now.isoformat()
    }
    res = await db_insert("moods", mood_dict)
    
    # Update streak logic
    streak = await db_select_one("streaks", {"user_id": user["id"]})
    if streak:
        new_streak = streak.get("current_streak", 0) + 1
        db_update_data = {
            "current_streak": new_streak,
            "longest_streak": max(new_streak, streak.get("longest_streak", 0)),
            "last_activity_date": now.date().isoformat()
        }
        await db_update("streaks", {"user_id": user["id"]}, db_update_data)
        
    if "_id" in res: del res["_id"]
    return res

@router.get("/today")
async def get_today_mood(user: dict = Depends(get_current_user)):
    today_prefix = datetime.utcnow().date().isoformat()
    moods = await db_select("moods", {"user_id": user["id"]}, limit=20)
    for m in moods:
        if m["created_at"].startswith(today_prefix):
            if "_id" in m: del m["_id"]
            return m
    return None

@router.get("/history")
async def get_mood_history(limit: int = 30, user: dict = Depends(get_current_user)):
    moods = await db_select("moods", {"user_id": user["id"]}, limit=limit)
    for m in moods:
        if "_id" in m: del m["_id"]
    return moods

@router.get("/weekly")
async def get_weekly_moods(user: dict = Depends(get_current_user)):
    from datetime import timedelta
    now = datetime.utcnow()
    start_date = now - timedelta(days=7)
    
    moods = await db_select("moods", {"user_id": user["id"]})
    
    # Group by weekday
    daily_stats = {}
    for m in moods:
        m_date = datetime.fromisoformat(m["created_at"])
        if m_date >= start_date:
            day_name = m_date.strftime("%a")
            if day_name not in daily_stats:
                daily_stats[day_name] = []
            daily_stats[day_name].append(m["score"])

    res = []
    days_order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    # Get current weekday and rotate to start 7 days ago
    curr_weekday = now.weekday() # 0 is Mon
    for i in range(7):
        day_idx = (curr_weekday - 6 + i) % 7
        day_name = days_order[day_idx]
        scores = daily_stats.get(day_name, [])
        res.append({
            "date": day_name,
            "avg_score": round(sum(scores) / len(scores), 1) if scores else 0,
            "entries": len(scores)
        })
    return res
