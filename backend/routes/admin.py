from fastapi import APIRouter, Depends
from datetime import datetime

from middleware.auth import require_admin
from database import get_database

router = APIRouter(prefix="/admin", tags=["admin"])
db = get_database()

@router.get("/stats")
async def get_admin_stats(token_data: dict = Depends(require_admin)):
    total_events = await db.events.count_documents({})
    total_users = await db.users.count_documents({"role": "user"})
    total_registrations = await db.registrations.count_documents({})
    
    return {
        "total_events": total_events,
        "total_users": total_users,
        "total_registrations": total_registrations
    }

@router.get("/registrations")
async def get_all_registrations(token_data: dict = Depends(require_admin)):
    registrations = await db.registrations.find({}, {"_id": 0}).to_list(length=1000)
    
    result = []
    for reg in registrations:
        user = await db.users.find_one({"id": reg["user_id"]}, {"_id": 0, "hashed_password": 0})
        event = await db.events.find_one({"id": reg["event_id"]}, {"_id": 0})
        
        if user and event:
            if isinstance(reg.get('registered_at'), str):
                reg['registered_at'] = datetime.fromisoformat(reg['registered_at'])
            if isinstance(event.get('created_at'), str):
                event['created_at'] = datetime.fromisoformat(event['created_at'])
            if isinstance(user.get('created_at'), str):
                user['created_at'] = datetime.fromisoformat(user['created_at'])
            
            result.append({
                "registration": reg,
                "user": user,
                "event": event
            })
    
    return result