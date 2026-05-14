import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List

from app.auth import get_current_user
from app.database import db_insert, db_select, db_delete, db_select_one, db_update
from app.config import get_settings

import json
from groq import Groq

router = APIRouter(prefix="/journal", tags=["journal"])

class JournalCreate(BaseModel):
    content: str
    mood_at_time: Optional[int] = None
    tags: Optional[List[str]] = []

@router.post("/entry")
async def create_entry(entry: JournalCreate, user: dict = Depends(get_current_user)):
    settings = get_settings()
    now = datetime.utcnow()
    
    # Generate AI summary and tags if possible
    ai_summary = ""
    ai_tags = entry.tags or []
    
    if settings.GROQ_API_KEY and len(entry.content) > 10:
        try:
            client = Groq(api_key=settings.GROQ_API_KEY)
            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "Analyze this journal entry. Provide a 1-sentence warm summary and 3 emotional tags. Format as JSON: {\"summary\": \"...\", \"tags\": [\"...\", \"...\", \"...\"]}"},
                    {"role": "user", "content": entry.content}
                ],
                response_format={"type": "json_object"}
            )
            analysis = json.loads(response.choices[0].message.content)
            ai_summary = analysis.get("summary", "")
            ai_tags = list(set(ai_tags + analysis.get("tags", [])))
        except Exception as e:
            print(f"Journal AI Analysis Error: {e}")

    journal_dict = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "content": entry.content,
        "summary": ai_summary,
        "tags": ai_tags,
        "mood_score": entry.mood_at_time,
        "created_at": now.isoformat()
    }
    res = await db_insert("journals", journal_dict)
    if "_id" in res: del res["_id"]
    return res

@router.get("/entries")
async def get_entries(limit: int = 50, user: dict = Depends(get_current_user)):
    entries = await db_select("journals", {"user_id": user["id"]}, limit=limit)
    for e in entries:
        if "_id" in e: del e["_id"]
    return entries

@router.get("/entries/{entry_id}")
async def get_entry(entry_id: str, user: dict = Depends(get_current_user)):
    entry = await db_select_one("journals", {"id": entry_id, "user_id": user["id"]})
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    if "_id" in entry: del entry["_id"]
    return entry

@router.delete("/entries/{entry_id}")
async def delete_entry(entry_id: str, user: dict = Depends(get_current_user)):
    await db_delete("journals", {"id": entry_id, "user_id": user["id"]})
    return {"message": "Deleted"}

@router.put("/entries/{entry_id}")
async def update_entry(entry_id: str, entry: JournalCreate, user: dict = Depends(get_current_user)):
    settings = get_settings()
    now = datetime.utcnow()
    
    # Generate AI summary and tags if possible
    ai_summary = ""
    ai_tags = entry.tags or []
    
    if settings.GROQ_API_KEY and len(entry.content) > 10:
        try:
            client = Groq(api_key=settings.GROQ_API_KEY)
            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "Analyze this journal entry. Provide a 1-sentence warm summary and 3 emotional tags. Format as JSON: {\"summary\": \"...\", \"tags\": [\"...\", \"...\", \"...\"]}"},
                    {"role": "user", "content": entry.content}
                ],
                response_format={"type": "json_object"}
            )
            analysis = json.loads(response.choices[0].message.content)
            ai_summary = analysis.get("summary", "")
            ai_tags = list(set(ai_tags + analysis.get("tags", [])))
        except Exception as e:
            print(f"Journal AI Analysis Error: {e}")

    update_dict = {
        "content": entry.content,
        "summary": ai_summary,
        "tags": ai_tags,
        "mood_score": entry.mood_at_time,
        "updated_at": now.isoformat()
    }
    
    await db_update("journals", {"id": entry_id, "user_id": user["id"]}, update_dict)
    
    updated_entry = await db_select_one("journals", {"id": entry_id})
    if updated_entry and "_id" in updated_entry:
        del updated_entry["_id"]
    return updated_entry
