from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from bson import ObjectId
from app.models.meeting import PyObjectId

class UserBase(BaseModel):
    email: EmailStr = Field(..., description="User's email address")
    full_name: str = Field(..., min_length=1, max_length=100)
    company: Optional[str] = Field(None, max_length=100)
    role: Optional[str] = Field(None, max_length=50)
    department: Optional[str] = Field(None, max_length=50)
    timezone: str = Field(default="UTC")
    preferences: Dict[str, Any] = Field(default_factory=dict)

class UserCreate(UserBase):
    password: str = Field(..., min_length=8, max_length=100)

class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=100)
    company: Optional[str] = Field(None, max_length=100)
    role: Optional[str] = Field(None, max_length=50)
    department: Optional[str] = Field(None, max_length=50)
    timezone: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None

class UserPasswordUpdate(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)

class User(UserBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    hashed_password: str
    is_active: bool = Field(default=True)
    is_verified: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None
    login_count: int = Field(default=0)
    oauth_provider: Optional[str] = None  # google, microsoft, etc.
    oauth_id: Optional[str] = None
    avatar_url: Optional[str] = None
    subscription_plan: str = Field(default="free")  # free, pro, enterprise
    api_usage: Dict[str, Any] = Field(default_factory=dict)

    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str, datetime: str},
        "json_schema_extra": {
            "example": {
                "email": "john.doe@company.com",
                "full_name": "John Doe",
                "company": "Tech Corp",
                "role": "Product Manager",
                "department": "Product",
                "timezone": "America/New_York"
            }
        }
    }

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    company: Optional[str]
    role: Optional[str]
    department: Optional[str]
    timezone: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    last_login: Optional[datetime]
    avatar_url: Optional[str]
    subscription_plan: str
    preferences: Dict[str, Any]

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[str] = None

class UserStats(BaseModel):
    total_meetings: int
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    total_transcription_minutes: int
    meetings_this_month: int
    tasks_this_month: int

class GoogleOAuthUser(BaseModel):
    email: EmailStr
    full_name: str
    avatar_url: Optional[str] = None
    google_id: str

class UserListResponse(BaseModel):
    users: List[UserResponse]
    total: int
    page: int
    per_page: int
    total_pages: int