from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime, timezone
from typing import Optional

class EventBase(BaseModel):
    title: str
    description: str
    date: str
    location: str
    image_url: Optional[str] = None

class EventCreate(EventBase):
    pass

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None

class Event(EventBase):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))