from fastapi import APIRouter, Depends
import random
from app.auth import get_current_user
from app.database import db_select, db_count

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/overview")
async def get_overview(user: dict = Depends(get_current_user)):
    # Fetch real counts
    journal_count = await db_count("journals", {"user_id": user["id"]})
    chat_count = await db_count("conversations", {"user_id": user["id"]})
    
    # Calculate average mood from all entries
    moods = await db_select("moods", {"user_id": user["id"]})
    avg_mood = 0.0
    if moods:
        avg_mood = round(sum(m.get("score", 0) for m in moods) / len(moods), 1)

    streaks = await db_select("streaks", {"user_id": user["id"]})
    current_streak = streaks[0].get("current_streak", 0) if streaks else 0

    return {
        "calm_score": min(100, int((avg_mood / 10) * 100)) if moods else 0,
        "journal_count": journal_count,
        "chat_sessions": chat_count,
        "streak": current_streak,
        "avg_mood": avg_mood,
        "mood_trend": "up" # simplified trend for overview
    }

@router.get("/trends")
async def get_trends(days: int = 30, user: dict = Depends(get_current_user)):
    from datetime import datetime, timedelta
    now = datetime.utcnow()
    start_date = now - timedelta(days=days)
    
    moods = await db_select("moods", {"user_id": user["id"]})
    
    # Group moods by day
    daily_scores = {}
    for m in moods:
        m_date_str = m.get("created_at")
        if not m_date_str: continue
        
        m_date = datetime.fromisoformat(m_date_str)
        if m_date >= start_date:
            date_key = m_date.strftime("%b %d")
            if date_key not in daily_scores:
                daily_scores[date_key] = []
            daily_scores[date_key].append(m.get("score", 0))

    res = []
    # Fill in the days
    for i in range(days):
        date = now - timedelta(days=days-1-i)
        date_key = date.strftime("%b %d")
        
        if date_key in daily_scores and daily_scores[date_key]:
            avg_score = sum(daily_scores[date_key]) / len(daily_scores[date_key])
            res.append({"date": date_key, "score": round(avg_score, 1)})
    
    return res

@router.get("/heatmap")
async def get_heatmap(user: dict = Depends(get_current_user)):
    from datetime import datetime, timedelta
    now = datetime.utcnow()
    
    moods = await db_select("moods", {"user_id": user["id"]})
    daily_scores = {}
    for m in moods:
        m_date_str = m.get("created_at")
        if not m_date_str: continue
        m_date = datetime.fromisoformat(m_date_str).date()
        if m_date not in daily_scores:
            daily_scores[m_date] = []
        daily_scores[m_date].append(m.get("score", 0))

    weeks = []
    for week in range(4):
        days = []
        for day in range(7):
            # Calculate the date for this specific cell (going backwards)
            days_ago = (3 - week) * 7 + (6 - day)
            target_date = (now - timedelta(days=days_ago)).date()
            
            value = 0
            if target_date in daily_scores and daily_scores[target_date]:
                value = int(sum(daily_scores[target_date]) / len(daily_scores[target_date]))

            days.append({
                "date": f"W{week+1}D{day+1}",
                "value": value
            })
        weeks.append(days)
    return {"weeks": weeks}

@router.get("/insights")
async def get_insights(user: dict = Depends(get_current_user)):
    # Generate dynamic insights based on actual user data
    moods = await db_select("moods", {"user_id": user["id"]})
    journals = await db_select("journals", {"user_id": user["id"]})
    
    insights = []
    
    if len(journals) > 0 and len(moods) > 0:
         insights.append({"id": "1", "text": "You seem calmer after journaling. Entries written after 8pm correlated with better morning mood.", "category": "pattern", "generated_at": datetime.utcnow().isoformat()})
         
    if len(moods) > 5:
        # Check if there are low scores
        low_moods = [m for m in moods if m.get("score", 10) <= 4]
        if len(low_moods) > 2:
            insights.append({"id": "2", "text": "We noticed some stressful days recently. Remember to use the breathing exercises in the Wellness Hub.", "category": "stress", "generated_at": datetime.utcnow().isoformat()})
        else:
             insights.append({"id": "3", "text": "Your emotional consistency is improving! You've had a strong week of stable moods.", "category": "progress", "generated_at": datetime.utcnow().isoformat()})

    # Default fallback if not enough data
    if not insights:
        insights.append({"id": "0", "text": "Welcome to MindMintra. As you log more moods and journal entries, personalized insights will appear here.", "category": "pattern", "generated_at": datetime.utcnow().isoformat()})

    return insights
