from typing import List, Optional, Dict, Any
from datetime import datetime
from bson import ObjectId
from pymongo import DESCENDING
from app.db.database import get_database
from app.models.meeting import Meeting, MeetingCreate, MeetingUpdate
import logging

logger = logging.getLogger(__name__)

class MeetingCRUD:
    def __init__(self):
        self.collection_name = "meetings"
    
    async def create_meeting(self, meeting_data: MeetingCreate, user_id: str) -> Meeting:
        """Create a new meeting"""
        db = get_database()
        
        meeting_dict = meeting_data.dict()
        meeting_dict["user_id"] = user_id
        meeting_dict["created_at"] = datetime.utcnow()
        meeting_dict["updated_at"] = datetime.utcnow()
        meeting_dict["status"] = "processing"
        meeting_dict["transcription_status"] = "pending"
        meeting_dict["summary_status"] = "pending"
        meeting_dict["task_extraction_status"] = "pending"
        meeting_dict["metadata"] = {}
        
        result = await db[self.collection_name].insert_one(meeting_dict)
        
        created_meeting = await db[self.collection_name].find_one({"_id": result.inserted_id})
        return Meeting(**created_meeting)
    
    async def get_meeting_by_id(self, meeting_id: str, user_id: str) -> Optional[Meeting]:
        """Get a meeting by ID"""
        db = get_database()
        
        try:
            object_id = ObjectId(meeting_id)
        except Exception:
            return None
        
        meeting = await db[self.collection_name].find_one({
            "_id": object_id,
            "user_id": user_id
        })
        
        if meeting:
            return Meeting(**meeting)
        return None
    
    async def get_meetings_by_user(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 20,
        status: Optional[str] = None,
        search: Optional[str] = None,
        tags: Optional[List[str]] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> tuple[List[Meeting], int]:
        """Get meetings for a user with filtering and pagination"""
        db = get_database()
        
        # Build query
        query = {"user_id": user_id}
        
        if status:
            query["status"] = status
        
        if search:
            query["$or"] = [
                {"title": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}}
            ]
        
        if tags:
            query["tags"] = {"$in": tags}
        
        if start_date or end_date:
            date_query = {}
            if start_date:
                date_query["$gte"] = start_date
            if end_date:
                date_query["$lte"] = end_date
            query["created_at"] = date_query
        
        # Get total count
        total = await db[self.collection_name].count_documents(query)
        
        # Get meetings with pagination
        cursor = db[self.collection_name].find(query).sort("created_at", DESCENDING).skip(skip).limit(limit)
        meetings = await cursor.to_list(length=limit)
        
        return [Meeting(**meeting) for meeting in meetings], total
    
    async def update_meeting(self, meeting_id: str, user_id: str, update_data) -> Optional[Meeting]:
        """Update a meeting"""
        db = get_database()
        
        try:
            object_id = ObjectId(meeting_id)
        except Exception:
            return None
        
        # Handle both MeetingUpdate objects and plain dictionaries
        if hasattr(update_data, 'dict'):
            update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
        else:
            update_dict = {k: v for k, v in update_data.items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id, "user_id": user_id},
            {"$set": update_dict}
        )
        
        if result.modified_count:
            updated_meeting = await db[self.collection_name].find_one({"_id": object_id})
            return Meeting(**updated_meeting)
        
        return None
    
    async def update_meeting_status(
        self,
        meeting_id: str,
        status: Optional[str] = None,
        transcription_status: Optional[str] = None,
        summary_status: Optional[str] = None,
        task_extraction_status: Optional[str] = None,
        transcript: Optional[str] = None,
        summary: Optional[str] = None
    ) -> bool:
        """Update meeting processing status"""
        db = get_database()
        
        try:
            object_id = ObjectId(meeting_id)
        except Exception:
            return False
        
        update_dict = {"updated_at": datetime.utcnow()}
        
        if status:
            update_dict["status"] = status
        if transcription_status:
            update_dict["transcription_status"] = transcription_status
        if summary_status:
            update_dict["summary_status"] = summary_status
        if task_extraction_status:
            update_dict["task_extraction_status"] = task_extraction_status
        if transcript:
            update_dict["transcript"] = transcript
        if summary:
            update_dict["summary"] = summary
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id},
            {"$set": update_dict}
        )
        
        return result.modified_count > 0
    
    async def delete_meeting(self, meeting_id: str, user_id: str) -> bool:
        """Delete a meeting"""
        db = get_database()
        
        try:
            object_id = ObjectId(meeting_id)
        except Exception:
            return False
        
        result = await db[self.collection_name].delete_one({
            "_id": object_id,
            "user_id": user_id
        })
        
        return result.deleted_count > 0
    
    async def get_meeting_stats(self, user_id: str) -> Dict[str, Any]:
        """Get meeting statistics for a user"""
        db = get_database()
        
        pipeline = [
            {"$match": {"user_id": user_id}},
            {
                "$group": {
                    "_id": None,
                    "total_meetings": {"$sum": 1},
                    "completed_meetings": {
                        "$sum": {"$cond": [{"$eq": ["$status", "completed"]}, 1, 0]}
                    },
                    "processing_meetings": {
                        "$sum": {"$cond": [{"$eq": ["$status", "processing"]}, 1, 0]}
                    },
                    "failed_meetings": {
                        "$sum": {"$cond": [{"$eq": ["$status", "failed"]}, 1, 0]}
                    },
                    "total_duration": {"$sum": "$duration_minutes"}
                }
            }
        ]
        
        result = await db[self.collection_name].aggregate(pipeline).to_list(1)
        
        if result:
            return result[0]
        
        return {
            "total_meetings": 0,
            "completed_meetings": 0,
            "processing_meetings": 0,
            "failed_meetings": 0,
            "total_duration": 0
        }

# Create instance
meeting_crud = MeetingCRUD()

# Expose methods as standalone functions for backward compatibility
async def create_meeting(meeting_data: MeetingCreate, user_id: str) -> Meeting:
    return await meeting_crud.create_meeting(meeting_data, user_id)

async def get_meeting_by_id(meeting_id: str, user_id: str) -> Optional[Meeting]:
    return await meeting_crud.get_meeting_by_id(meeting_id, user_id)

async def get_meetings_by_user(user_id: str, skip: int = 0, limit: int = 20, **filters) -> tuple[List[Meeting], int]:
    return await meeting_crud.get_meetings_by_user(user_id, skip, limit, **filters)

async def update_meeting(meeting_id: str, user_id: str, update_data) -> Optional[Meeting]:
    return await meeting_crud.update_meeting(meeting_id, user_id, update_data)

async def update_meeting_status(meeting_id: str, **kwargs) -> bool:
    return await meeting_crud.update_meeting_status(meeting_id, **kwargs)

async def delete_meeting(meeting_id: str, user_id: str) -> bool:
    return await meeting_crud.delete_meeting(meeting_id, user_id)

async def get_meeting_stats(user_id: str) -> Dict[str, Any]:
    return await meeting_crud.get_meeting_stats(user_id)