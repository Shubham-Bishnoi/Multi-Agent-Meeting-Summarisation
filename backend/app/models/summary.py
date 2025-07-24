from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from bson import ObjectId
from app.models.meeting import PyObjectId

class SummaryChunk(BaseModel):
    chunk_id: str = Field(..., description="Unique identifier for the chunk")
    start_time: Optional[float] = Field(None, description="Start time in seconds")
    end_time: Optional[float] = Field(None, description="End time in seconds")
    text: str = Field(..., description="Original text content")
    summary: str = Field(..., description="Summary of this chunk")
    key_points: List[str] = Field(default_factory=list)
    speakers: List[str] = Field(default_factory=list)
    topics: List[str] = Field(default_factory=list)
    sentiment: Optional[str] = Field(None, description="positive, negative, neutral")
    importance_score: Optional[float] = Field(None, ge=0, le=1)

class SummaryBase(BaseModel):
    summary_type: str = Field(default="full")  # full, executive, bullet_points, action_items
    content: str = Field(..., description="Main summary content")
    key_points: List[str] = Field(default_factory=list)
    decisions_made: List[str] = Field(default_factory=list)
    next_steps: List[str] = Field(default_factory=list)
    participants_summary: Dict[str, str] = Field(default_factory=dict)
    topics_discussed: List[str] = Field(default_factory=list)
    sentiment_analysis: Optional[Dict[str, Any]] = Field(default_factory=dict)
    confidence_score: Optional[float] = Field(None, ge=0, le=1)

class SummaryCreate(SummaryBase):
    meeting_id: str = Field(..., description="ID of the meeting this summary belongs to")

class Summary(SummaryBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    meeting_id: str = Field(..., description="ID of the meeting this summary belongs to")
    user_id: str = Field(..., description="ID of the user who owns the meeting")
    chunks: List[SummaryChunk] = Field(default_factory=list)
    processing_time_seconds: Optional[float] = None
    model_used: str = Field(default="gpt-3.5-turbo")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    status: str = Field(default="completed")  # processing, completed, failed
    error_message: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)

    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str, datetime: str},
        "json_schema_extra": {
            "example": {
                "summary_type": "full",
                "content": "This meeting focused on the Q1 product roadmap...",
                "key_points": [
                    "Decided to prioritize mobile app development",
                    "Budget approved for additional developers",
                    "Launch target set for March 2024"
                ],
                "decisions_made": [
                    "Hire 2 additional frontend developers",
                    "Allocate $50k budget for Q1"
                ],
                "next_steps": [
                    "John to create job postings by Friday",
                    "Sarah to finalize technical specifications"
                ],
                "topics_discussed": ["roadmap", "hiring", "budget", "timeline"]
            }
        }
    }

class SummaryResponse(BaseModel):
    id: str
    meeting_id: str
    user_id: str
    summary_type: str
    content: str
    key_points: List[str]
    decisions_made: List[str]
    next_steps: List[str]
    participants_summary: Dict[str, str]
    topics_discussed: List[str]
    sentiment_analysis: Dict[str, Any]
    confidence_score: Optional[float]
    chunks: List[SummaryChunk]
    processing_time_seconds: Optional[float]
    model_used: str
    created_at: datetime
    status: str
    metadata: Dict[str, Any]

class SummaryUpdate(BaseModel):
    summary_type: Optional[str] = None
    content: Optional[str] = None
    key_points: Optional[List[str]] = None
    decisions_made: Optional[List[str]] = None
    next_steps: Optional[List[str]] = None
    participants_summary: Optional[Dict[str, str]] = None
    topics_discussed: Optional[List[str]] = None

class SummaryRequest(BaseModel):
    meeting_id: str
    summary_type: str = Field(default="full")
    include_chunks: bool = Field(default=True)
    max_length: Optional[int] = Field(None, ge=100, le=5000)
    focus_areas: Optional[List[str]] = Field(default_factory=list)

class SummaryStats(BaseModel):
    total_summaries: int
    avg_processing_time: float
    success_rate: float
    summaries_by_type: Dict[str, int]
    avg_confidence_score: float