import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr

from app.auth import get_password_hash, verify_password, create_access_token, get_current_user
from app.database import db_insert, db_select_one

router = APIRouter(prefix="/auth", tags=["auth"])

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str


@router.post("/register")
async def register(user_data: UserCreate):
    existing = await db_select_one("users", {"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    user_dict = {
        "id": str(uuid.uuid4()),
        "name": user_data.name,
        "email": user_data.email,
        "password_hash": get_password_hash(user_data.password),
        "created_at": datetime.utcnow().isoformat()
    }
    await db_insert("users", user_dict)
    
    # Initialize streak record
    await db_insert("streaks", {
        "id": str(uuid.uuid4()),
        "user_id": user_dict["id"],
        "current_streak": 0,
        "longest_streak": 0,
        "last_activity_date": None
    })
    
    return {"message": "User created successfully"}

@router.post("/login")
async def login(user_data: UserLogin):
    user = await db_select_one("users", {"email": user_data.email})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
        
    access_token = create_access_token(data={"sub": user["id"]})
    
    # Return user data without password hash
    safe_user = {k: v for k, v in user.items() if k != "password_hash" and k != "_id"}
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": safe_user
    }

# Stub for Google Auth matching the href in frontend
@router.get("/google")
async def google_auth():
    # In a real app, this redirects to Google's consent screen
    raise HTTPException(status_code=501, detail="Google OAuth not fully implemented in demo mode")
