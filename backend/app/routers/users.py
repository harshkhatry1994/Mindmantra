from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional

from app.auth import get_current_user
from app.database import db_select_one, db_update

router = APIRouter(prefix="/users", tags=["users"])

class UserUpdate(BaseModel):
    name: Optional[str] = None
    avatar_url: Optional[str] = None

@router.get("/me")
async def get_me(user: dict = Depends(get_current_user)):
    safe_user = {k: v for k, v in user.items() if k != "password_hash" and k != "_id"}
    return safe_user

@router.patch("/me")
async def update_me(update_data: UserUpdate, user: dict = Depends(get_current_user)):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    if not update_dict:
        return {k: v for k, v in user.items() if k != "password_hash" and k != "_id"}
        
    updated = await db_update("users", {"id": user["id"]}, update_dict)
    if not updated:
        safe_user = {k: v for k, v in user.items() if k != "password_hash" and k != "_id"}
        return safe_user
    safe_user = {k: v for k, v in updated.items() if k != "password_hash" and k != "_id"}
    return safe_user

@router.get("/me/streak")
async def get_streak(user: dict = Depends(get_current_user)):
    streak = await db_select_one("streaks", {"user_id": user["id"]})
    if not streak:
        return {"current_streak": 0, "longest_streak": 0}
    return {
        "current_streak": streak.get("current_streak", 0),
        "longest_streak": streak.get("longest_streak", 0)
    }
