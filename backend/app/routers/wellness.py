import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.auth import get_current_user
from app.database import db_insert, db_select, db_update, db_select_one

router = APIRouter(prefix="/wellness", tags=["wellness"])

class WellnessAction(BaseModel):
    type: str # 'breathing', 'meditation', 'sleep', 'water'
    value: float | int | str
    meta: dict | None = None

@router.post("/log")
async def log_wellness_activity(action: WellnessAction, user: dict = Depends(get_current_user)):
    now = datetime.utcnow()
    entry = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "type": action.type,
        "value": action.value,
        "meta": action.meta,
        "created_at": now.isoformat()
    }
    await db_insert("wellness", entry)
    
    # Update calm score logic
    # In a real app, this would be a complex calculation
    # For now, we'll increment a daily calm score in the user's profile
    return {"message": "Logged", "entry": entry}

@router.get("/today")
async def get_today_wellness(user: dict = Depends(get_current_user)):
    # Fetch all wellness entries for today
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    entries = await db_select("wellness", {"user_id": user["id"]})
    today_entries = [e for e in entries if e.get("created_at", "") >= today_start]
    
    # Aggregate data
    stats = {
        "water": sum(e["value"] for e in today_entries if e["type"] == "water"),
        "meditation": sum(e["value"] for e in today_entries if e["type"] == "meditation"),
        "breathing": len([e for e in today_entries if e["type"] == "breathing"]),
        "sleep": next((e["value"] for e in today_entries if e["type"] == "sleep"), 0)
    }
    return stats

@router.get("/history")
async def get_wellness_history(user: dict = Depends(get_current_user), limit: int = 30):
    entries = await db_select("wellness", {"user_id": user["id"]}, limit=limit)
    return entries
