from fastapi import APIRouter, HTTPException, status, Depends, Query
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from models.event import EventCreate, EventUpdate, Event
from middleware.auth import verify_token, require_admin
from database import get_database

router = APIRouter(prefix="/events", tags=["events"])
db = get_database()

@router.get("", response_model=List[Event])
async def get_events(
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100)
):
    query = {}
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}}
        ]
    
    events = await db.events.find(query, {"_id": 0}).skip(skip).limit(limit).to_list(length=limit)
    
    for event in events:
        if isinstance(event.get('created_at'), str):
            event['created_at'] = datetime.fromisoformat(event['created_at'])
    
    return events

@router.get("/{event_id}", response_model=Event)
async def get_event(event_id: str):
    event = await db.events.find_one({"id": event_id}, {"_id": 0})
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    if isinstance(event.get('created_at'), str):
        event['created_at'] = datetime.fromisoformat(event['created_at'])
    
    return event

@router.post("", response_model=Event)
async def create_event(
    event_data: EventCreate,
    token_data: dict = Depends(require_admin)
):
    event_dict = event_data.model_dump()
    event_dict["id"] = str(uuid.uuid4())
    event_dict["created_by"] = token_data["user_id"]
    event_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.events.insert_one(event_dict)
    
    event_dict['created_at'] = datetime.fromisoformat(event_dict['created_at'])
    return event_dict

@router.put("/{event_id}", response_model=Event)
async def update_event(
    event_id: str,
    event_data: EventUpdate,
    token_data: dict = Depends(require_admin)
):
    existing_event = await db.events.find_one({"id": event_id}, {"_id": 0})
    if not existing_event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    update_dict = event_data.model_dump(exclude_unset=True)
    if update_dict:
        await db.events.update_one({"id": event_id}, {"$set": update_dict})
    
    updated_event = await db.events.find_one({"id": event_id}, {"_id": 0})
    if isinstance(updated_event.get('created_at'), str):
        updated_event['created_at'] = datetime.fromisoformat(updated_event['created_at'])
    
    return updated_event

@router.delete("/{event_id}")
async def delete_event(
    event_id: str,
    token_data: dict = Depends(require_admin)
):
    result = await db.events.delete_one({"id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    await db.registrations.delete_many({"event_id": event_id})
    
    return {"message": "Event deleted successfully"}