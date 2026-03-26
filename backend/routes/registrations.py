from fastapi import APIRouter, HTTPException, status, Depends
import uuid
from datetime import datetime, timezone
from typing import List

from models.registration import RegistrationCreate, Registration
from middleware.auth import verify_token
from database import get_database

router = APIRouter(prefix="/registrations", tags=["registrations"])
db = get_database()

@router.post("", response_model=Registration)
async def register_for_event(
    registration_data: RegistrationCreate,
    token_data: dict = Depends(verify_token)
):
    event = await db.events.find_one({"id": registration_data.event_id}, {"_id": 0})
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    existing_registration = await db.registrations.find_one({
        "user_id": token_data["user_id"],
        "event_id": registration_data.event_id
    }, {"_id": 0})
    
    if existing_registration:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already registered for this event"
        )
    
    registration_dict = {
        "id": str(uuid.uuid4()),
        "user_id": token_data["user_id"],
        "event_id": registration_data.event_id,
        "registered_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.registrations.insert_one(registration_dict)
    
    registration_dict['registered_at'] = datetime.fromisoformat(registration_dict['registered_at'])
    return registration_dict

@router.get("/user/{user_id}", response_model=List[dict])
async def get_user_registrations(
    user_id: str,
    token_data: dict = Depends(verify_token)
):
    if token_data["user_id"] != user_id and token_data["role"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    registrations = await db.registrations.find({"user_id": user_id}, {"_id": 0}).to_list(length=1000)
    
    result = []
    for reg in registrations:
        event = await db.events.find_one({"id": reg["event_id"]}, {"_id": 0})
        if event:
            if isinstance(event.get('created_at'), str):
                event['created_at'] = datetime.fromisoformat(event['created_at'])
            if isinstance(reg.get('registered_at'), str):
                reg['registered_at'] = datetime.fromisoformat(reg['registered_at'])
            result.append({
                "registration": reg,
                "event": event
            })
    
    return result

@router.delete("/{registration_id}")
async def cancel_registration(
    registration_id: str,
    token_data: dict = Depends(verify_token)
):
    registration = await db.registrations.find_one({"id": registration_id}, {"_id": 0})
    if not registration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found"
        )
    
    if registration["user_id"] != token_data["user_id"] and token_data["role"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    await db.registrations.delete_one({"id": registration_id})
    
    return {"message": "Registration cancelled successfully"}