from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, date
from bson import ObjectId
from app.models.meeting import PyObjectId

class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    assignee: str = Field(..., description="Email or ID of the person assigned")
    due_date: Optional[date] = None
    priority: str = Field(default="medium")  # low, medium, high, urgent
    category: str = Field(default="general")  # follow-up, action-item, decision, etc.
    estimated_hours: Optional[float] = Field(None, ge=0)

class TaskCreate(TaskBase):
    meeting_id: str = Field(..., description="ID of the meeting this task belongs to")

class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    assignee: Optional[str] = None
    due_date: Optional[date] = None
    priority: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None
    estimated_hours: Optional[float] = Field(None, ge=0)
    actual_hours: Optional[float] = Field(None, ge=0)
    completion_notes: Optional[str] = None

class Task(TaskBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    meeting_id: str = Field(..., description="ID of the meeting this task belongs to")
    user_id: str = Field(..., description="ID of the user who created the meeting")
    status: str = Field(default="pending")  # pending, in_progress, completed, cancelled
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    actual_hours: Optional[float] = Field(None, ge=0)
    completion_notes: Optional[str] = None
    extracted_from_ai: bool = Field(default=True, description="Whether this task was extracted by AI")
    confidence_score: Optional[float] = Field(None, ge=0, le=1, description="AI confidence in task extraction")
    metadata: Dict[str, Any] = Field(default_factory=dict)

    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str, date: str, datetime: str},
        "json_schema_extra": {
            "example": {
                "title": "Follow up with client about project requirements",
                "description": "Schedule a call to clarify the technical requirements discussed in the meeting",
                "assignee": "john@company.com",
                "due_date": "2024-01-15",
                "priority": "high",
                "category": "follow-up",
                "estimated_hours": 2.0
            }
        }
    }

class TaskResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    assignee: str
    due_date: Optional[date]
    priority: str
    category: str
    meeting_id: str
    user_id: str
    status: str
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]
    estimated_hours: Optional[float]
    actual_hours: Optional[float]
    completion_notes: Optional[str]
    extracted_from_ai: bool
    confidence_score: Optional[float]
    metadata: Dict[str, Any]

class TaskListResponse(BaseModel):
    tasks: List[TaskResponse]
    total: int
    page: int
    per_page: int
    total_pages: int

class TaskStats(BaseModel):
    total_tasks: int
    pending_tasks: int
    in_progress_tasks: int
    completed_tasks: int
    overdue_tasks: int
    tasks_by_priority: Dict[str, int]
    tasks_by_category: Dict[str, int]

class BulkTaskUpdate(BaseModel):
    task_ids: List[str]
    updates: TaskUpdate

class TaskAssignment(BaseModel):
    task_id: str
    assignee: str
    due_date: Optional[date] = None
    notes: Optional[str] = None