from typing import List, Optional, Dict, Any
from datetime import datetime
from bson import ObjectId
from pymongo import DESCENDING
from passlib.context import CryptContext
from app.db.database import get_database
from app.models.user import User, UserCreate, UserUpdate
import logging

logger = logging.getLogger(__name__)

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class UserCRUD:
    def __init__(self):
        self.collection_name = "users"
    
    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """Verify a password against its hash"""
        return pwd_context.verify(plain_password, hashed_password)
    
    def get_password_hash(self, password: str) -> str:
        """Hash a password"""
        return pwd_context.hash(password)
    
    async def create_user(self, user_data: UserCreate) -> User:
        """Create a new user"""
        db = get_database()
        
        # Check if user already exists
        existing_user = await db[self.collection_name].find_one({"email": user_data.email})
        if existing_user:
            raise ValueError("User with this email already exists")
        
        user_dict = user_data.dict()
        user_dict["hashed_password"] = self.get_password_hash(user_data.password)
        del user_dict["password"]  # Remove plain password
        
        user_dict["created_at"] = datetime.utcnow()
        user_dict["updated_at"] = datetime.utcnow()
        user_dict["is_active"] = True
        user_dict["is_verified"] = False
        user_dict["login_count"] = 0
        user_dict["api_usage"] = {}
        user_dict["subscription_plan"] = "free"
        
        result = await db[self.collection_name].insert_one(user_dict)
        
        created_user = await db[self.collection_name].find_one({"_id": result.inserted_id})
        return User(**created_user)
    
    async def get_user_by_email(self, email: str) -> Optional[User]:
        """Get a user by email"""
        db = get_database()
        
        user = await db[self.collection_name].find_one({"email": email})
        
        if user:
            return User(**user)
        return None
    
    async def get_user_by_id(self, user_id: str) -> Optional[User]:
        """Get a user by ID"""
        db = get_database()
        
        try:
            object_id = ObjectId(user_id)
        except Exception:
            return None
        
        user = await db[self.collection_name].find_one({"_id": object_id})
        
        if user:
            return User(**user)
        return None
    
    async def authenticate_user(self, email: str, password: str) -> Optional[User]:
        """Authenticate a user with email and password"""
        user = await self.get_user_by_email(email)
        if not user:
            return None
        if not self.verify_password(password, user.hashed_password):
            return None
        if not user.is_active:
            return None
        
        # Update login info
        await self.update_login_info(str(user.id))
        
        return user
    
    async def update_user(self, user_id: str, update_data: UserUpdate) -> Optional[User]:
        """Update a user"""
        db = get_database()
        
        try:
            object_id = ObjectId(user_id)
        except Exception:
            return None
        
        update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id},
            {"$set": update_dict}
        )
        
        if result.modified_count:
            updated_user = await db[self.collection_name].find_one({"_id": object_id})
            return User(**updated_user)
        
        return None
    
    async def update_password(self, user_id: str, new_password: str) -> bool:
        """Update user password"""
        db = get_database()
        
        try:
            object_id = ObjectId(user_id)
        except Exception:
            return False
        
        hashed_password = self.get_password_hash(new_password)
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id},
            {
                "$set": {
                    "hashed_password": hashed_password,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        return result.modified_count > 0
    
    async def update_login_info(self, user_id: str) -> bool:
        """Update user login information"""
        db = get_database()
        
        try:
            object_id = ObjectId(user_id)
        except Exception:
            return False
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id},
            {
                "$set": {
                    "last_login": datetime.utcnow(),
                    "updated_at": datetime.utcnow()
                },
                "$inc": {"login_count": 1}
            }
        )
        
        return result.modified_count > 0
    
    async def deactivate_user(self, user_id: str) -> bool:
        """Deactivate a user account"""
        db = get_database()
        
        try:
            object_id = ObjectId(user_id)
        except Exception:
            return False
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id},
            {
                "$set": {
                    "is_active": False,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        return result.modified_count > 0
    
    async def verify_user_email(self, user_id: str) -> bool:
        """Mark user email as verified"""
        db = get_database()
        
        try:
            object_id = ObjectId(user_id)
        except Exception:
            return False
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id},
            {
                "$set": {
                    "is_verified": True,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        return result.modified_count > 0
    
    async def update_user_profile(self, user_id: str, profile_data: Dict[str, Any]) -> bool:
        """Update user profile information"""
        db = get_database()
        
        try:
            object_id = ObjectId(user_id)
        except Exception:
            return False
        
        profile_data["updated_at"] = datetime.utcnow()
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id},
            {"$set": profile_data}
        )
        
        return result.modified_count > 0
    
    async def create_oauth_user(self, email: str, full_name: str, oauth_provider: str, oauth_id: str, avatar_url: Optional[str] = None) -> User:
        """Create a user from OAuth provider"""
        db = get_database()
        
        # Check if user already exists
        existing_user = await db[self.collection_name].find_one({"email": email})
        if existing_user:
            # Update OAuth info if user exists
            await db[self.collection_name].update_one(
                {"email": email},
                {
                    "$set": {
                        "oauth_provider": oauth_provider,
                        "oauth_id": oauth_id,
                        "avatar_url": avatar_url,
                        "is_verified": True,
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            return User(**existing_user)
        
        user_dict = {
            "email": email,
            "full_name": full_name,
            "oauth_provider": oauth_provider,
            "oauth_id": oauth_id,
            "avatar_url": avatar_url,
            "hashed_password": "",  # No password for OAuth users
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "is_active": True,
            "is_verified": True,
            "login_count": 0,
            "api_usage": {},
            "subscription_plan": "free",
            "preferences": {},
            "timezone": "UTC"
        }
        
        result = await db[self.collection_name].insert_one(user_dict)
        
        created_user = await db[self.collection_name].find_one({"_id": result.inserted_id})
        return User(**created_user)
    
    async def get_users(
        self,
        skip: int = 0,
        limit: int = 20,
        is_active: Optional[bool] = None,
        search: Optional[str] = None
    ) -> tuple[List[User], int]:
        """Get users with filtering and pagination (admin function)"""
        db = get_database()
        
        # Build query
        query = {}
        
        if is_active is not None:
            query["is_active"] = is_active
        
        if search:
            query["$or"] = [
                {"full_name": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}},
                {"company": {"$regex": search, "$options": "i"}}
            ]
        
        # Get total count
        total = await db[self.collection_name].count_documents(query)
        
        # Get users with pagination
        cursor = db[self.collection_name].find(query).sort("created_at", DESCENDING).skip(skip).limit(limit)
        users = await cursor.to_list(length=limit)
        
        return [User(**user) for user in users], total
    
    async def get_user_stats(self, user_id: str) -> Dict[str, Any]:
        """Get user statistics"""
        db = get_database()
        
        # Get meeting stats
        meeting_stats = await db.meetings.aggregate([
            {"$match": {"user_id": user_id}},
            {
                "$group": {
                    "_id": None,
                    "total_meetings": {"$sum": 1},
                    "total_duration": {"$sum": "$duration_minutes"}
                }
            }
        ]).to_list(1)
        
        # Get task stats
        task_stats = await db.tasks.aggregate([
            {"$match": {"user_id": user_id}},
            {
                "$group": {
                    "_id": None,
                    "total_tasks": {"$sum": 1},
                    "completed_tasks": {
                        "$sum": {"$cond": [{"$eq": ["$status", "completed"]}, 1, 0]}
                    },
                    "pending_tasks": {
                        "$sum": {"$cond": [{"$eq": ["$status", "pending"]}, 1, 0]}
                    }
                }
            }
        ]).to_list(1)
        
        meeting_data = meeting_stats[0] if meeting_stats else {"total_meetings": 0, "total_duration": 0}
        task_data = task_stats[0] if task_stats else {"total_tasks": 0, "completed_tasks": 0, "pending_tasks": 0}
        
        return {
            "total_meetings": meeting_data.get("total_meetings", 0),
            "total_tasks": task_data.get("total_tasks", 0),
            "completed_tasks": task_data.get("completed_tasks", 0),
            "pending_tasks": task_data.get("pending_tasks", 0),
            "total_transcription_minutes": meeting_data.get("total_duration", 0),
            "meetings_this_month": 0,  # TODO: Implement monthly stats
            "tasks_this_month": 0  # TODO: Implement monthly stats
        }

# Create instance
user_crud = UserCRUD()