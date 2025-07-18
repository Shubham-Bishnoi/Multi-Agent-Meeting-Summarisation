from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")

class MeetingBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    participants: List[str] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)
    duration_minutes: Optional[int] = Field(None, ge=0)
    meeting_type: str = Field(default="general")  # general, standup, review, etc.

class MeetingCreate(MeetingBase):
    pass

class MeetingUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    participants: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    duration_minutes: Optional[int] = Field(None, ge=0)
    meeting_type: Optional[str] = None

class Meeting(MeetingBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: str = Field(..., description="ID of the user who created the meeting")
    transcript: Optional[str] = None
    summary: Optional[str] = None
    audio_file_path: Optional[str] = None
    status: str = Field(default="processing")  # processing, completed, failed
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    transcription_status: str = Field(default="pending")  # pending, processing, completed, failed
    summary_status: str = Field(default="pending")  # pending, processing, completed, failed
    task_extraction_status: str = Field(default="pending")  # pending, processing, completed, failed
    metadata: Dict[str, Any] = Field(default_factory=dict)

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        schema_extra = {
            "example": {
                "title": "Weekly Team Standup",
                "description": "Weekly standup meeting to discuss progress and blockers",
                "participants": ["john@company.com", "jane@company.com"],
                "tags": ["standup", "weekly"],
                "duration_minutes": 30,
                "meeting_type": "standup"
            }
        }

class MeetingResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    participants: List[str]
    tags: List[str]
    duration_minutes: Optional[int]
    meeting_type: str
    user_id: str
    transcript: Optional[str]
    summary: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime
    transcription_status: str
    summary_status: str
    task_extraction_status: str
    metadata: Dict[str, Any]

class MeetingListResponse(BaseModel):
    meetings: List[MeetingResponse]
    total: int
    page: int
    per_page: int
    total_pages: int