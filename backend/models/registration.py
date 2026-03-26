from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime, timezone

class RegistrationCreate(BaseModel):
    event_id: str

class Registration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    user_id: str
    event_id: str
    registered_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))