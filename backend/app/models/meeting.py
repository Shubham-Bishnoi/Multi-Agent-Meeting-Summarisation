from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(cls, _source_type, _handler):
        from pydantic_core import core_schema
        return core_schema.json_or_python_schema(
            json_schema=core_schema.str_schema(),
            python_schema=core_schema.union_schema([
                core_schema.is_instance_schema(ObjectId),
                core_schema.chain_schema([
                    core_schema.str_schema(),
                    core_schema.no_info_plain_validator_function(cls.validate),
                ])
            ]),
            serialization=core_schema.plain_serializer_function_ser_schema(
                lambda x: str(x)
            ),
        )

    @classmethod
    def validate(cls, v):
        if isinstance(v, ObjectId):
            return v
        if isinstance(v, str):
            if ObjectId.is_valid(v):
                return ObjectId(v)
        raise ValueError("Invalid ObjectId")

    @classmethod
    def __get_pydantic_json_schema__(cls, _core_schema, handler):
        return {"type": "string"}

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

    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str},
        "json_schema_extra": {
            "example": {
                "title": "Weekly Team Standup",
                "description": "Weekly standup meeting to discuss progress and blockers",
                "participants": ["john@company.com", "jane@company.com"],
                "tags": ["standup", "weekly"],
                "duration_minutes": 30,
                "meeting_type": "standup"
            }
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