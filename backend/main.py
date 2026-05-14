"""MindMintra — AI Mental Wellness Companion API"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.config import get_settings
from app.database import init_database, close_database

# ── Rate limiter ──────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address)

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="MindMintra API",
    description="AI-powered mental wellness companion — empathetic, safe, non-diagnostic.",
    version="1.0.0",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── CORS ──────────────────────────────────────────────────────────────────────
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:8080",
        "http://localhost:8081",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
from app.routers import auth, users, mood, journal, chat, analytics, recommendations, reports, voice, wellness  # noqa: E402

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(mood.router)
app.include_router(journal.router)
app.include_router(chat.router)
app.include_router(analytics.router)
app.include_router(recommendations.router)
app.include_router(reports.router)
app.include_router(voice.router)
app.include_router(wellness.router)


# ── Startup ───────────────────────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    await init_database()
    print("🧠 MindMintra API is live")


@app.on_event("shutdown")
async def on_shutdown():
    await close_database()


# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["health"])
async def health_check():
    return {
        "status": "ok",
        "name": "MindMintra API",
        "version": "1.0.0",
        "message": "🌿 Your AI wellness companion is ready",
    }


@app.get("/health", tags=["health"])
async def health():
    return {"status": "ok"}
