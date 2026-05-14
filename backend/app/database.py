"""MongoDB Atlas client using Motor for async operations."""
from __future__ import annotations
import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import get_settings

_client: AsyncIOMotorClient | None = None
_db = None

async def init_database():
    """Initialise MongoDB connection."""
    global _client, _db
    settings = get_settings()
    try:
        _client = AsyncIOMotorClient(settings.MONGODB_URI)
        _db = _client[settings.MONGODB_DB_NAME]
        # Test connection
        await _client.admin.command('ping')
        print(f"✅ Connected to MongoDB: {settings.MONGODB_DB_NAME}")
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        raise e

async def close_database():
    """Close MongoDB connection."""
    global _client
    if _client:
        _client.close()
        print("🔌 MongoDB connection closed")

def get_db():
    return _db

# ── Database Helpers ─────────────────────────────────────────────────────────

async def db_insert(collection_name: str, data: dict) -> dict:
    """Insert a document into a collection."""
    db = get_db()
    if "created_at" not in data:
        data["created_at"] = datetime.datetime.utcnow().isoformat()
    result = await db[collection_name].insert_one(data)
    data["_id"] = str(result.inserted_id)
    return data

async def db_select(
    collection_name: str,
    filters: dict | None = None,
    order_by: str = "created_at",
    ascending: bool = False,
    limit: int | None = None,
) -> list[dict]:
    """Select multiple documents from a collection."""
    db = get_db()
    cursor = db[collection_name].find(filters or {})
    
    sort_dir = 1 if ascending else -1
    cursor.sort(order_by, sort_dir)
    
    if limit:
        cursor.limit(limit)
        
    results = await cursor.to_list(length=limit or 1000)
    for res in results:
        res["_id"] = str(res["_id"])
    return results

async def db_select_one(collection_name: str, filters: dict) -> dict | None:
    """Select a single document from a collection."""
    db = get_db()
    result = await db[collection_name].find_one(filters)
    if result:
        result["_id"] = str(result["_id"])
    return result

async def db_update(collection_name: str, filters: dict, data: dict) -> dict | None:
    """Update documents matching filters."""
    db = get_db()
    if "updated_at" not in data:
        data["updated_at"] = datetime.datetime.utcnow().isoformat()
    
    await db[collection_name].update_one(filters, {"$set": data})
    return await db_select_one(collection_name, filters)

async def db_delete(collection_name: str, filters: dict) -> bool:
    """Delete documents matching filters."""
    db = get_db()
    await db[collection_name].delete_one(filters)
    return True

async def db_count(collection_name: str, filters: dict | None = None) -> int:
    """Count documents matching filters."""
    db = get_db()
    return await db[collection_name].count_documents(filters or {})
