from fastapi import APIRouter, Depends
from pydantic import BaseModel
import uuid
from datetime import datetime

from app.auth import get_current_user
from app.database import db_insert, db_select

router = APIRouter(prefix="/recommendations", tags=["recommendations"])

class Feedback(BaseModel):
    id: str
    helpful: bool

@router.get("/daily")
async def get_daily_recommendations(user: dict = Depends(get_current_user)):
    from datetime import datetime, timedelta
    
    # Base pool of recommendations
    all_recs = [
        { "id": "1", "type": "breathing", "title": "4-7-8 Breathing", "description": "Calm your nervous system", "duration": "5 min", "icon": "🌬️" },
        { "id": "2", "type": "breathing", "title": "Box Breathing", "description": "4-4-4-4 pattern · Reduce stress", "duration": "4 min", "icon": "🫁" },
        { "id": "3", "type": "hydration", "title": "Sip Warm Water", "description": "Stay hydrated · Grounds your body", "duration": "now", "icon": "💧" },
        { "id": "4", "type": "music", "title": "Lo-fi Piano", "description": "Ambient focus music", "duration": "20 min", "icon": "🎵" },
        { "id": "5", "type": "mindfulness", "title": "Gratitude Practice", "description": "3 things you're grateful for", "duration": "3 min", "icon": "🙏" },
        { "id": "6", "type": "mindfulness", "title": "Body Scan", "description": "Release tension · Mind-body awareness", "duration": "8 min", "icon": "🧘" },
        { "id": "7", "type": "movement", "title": "Mindful Walk", "description": "10 min outdoors · Mood booster", "duration": "10 min", "icon": "🚶" },
        { "id": "8", "type": "movement", "title": "Gentle Stretch", "description": "Neck, shoulders, back", "duration": "5 min", "icon": "🤸" },
    ]

    # Get recent mood to personalize
    now = datetime.utcnow()
    yesterday = (now - timedelta(days=1)).isoformat()
    moods = await db_select("moods", {"user_id": user["id"]}, limit=10)
    recent_moods = [m for m in moods if m.get("created_at", "") >= yesterday]
    
    selected_recs = []
    
    if not recent_moods:
         selected_recs = [all_recs[1], all_recs[2], all_recs[4], all_recs[6]]
    else:
         avg_recent_score = sum(m.get("score", 5) for m in recent_moods) / len(recent_moods)
         
         if avg_recent_score <= 4:
             selected_recs = [all_recs[0], all_recs[2], all_recs[5], all_recs[7]]
         elif avg_recent_score >= 7:
             selected_recs = [all_recs[4], all_recs[6], all_recs[3], all_recs[1]]
         else:
             selected_recs = [all_recs[1], all_recs[2], all_recs[4], all_recs[3]]
             
    return selected_recs

@router.post("/feedback")
async def give_feedback(feedback: Feedback, user: dict = Depends(get_current_user)):
    await db_insert("recommendation_feedback", {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "recommendation_id": feedback.id,
        "helpful": feedback.helpful,
        "created_at": datetime.utcnow().isoformat()
    })
    return {"message": "Feedback recorded"}
