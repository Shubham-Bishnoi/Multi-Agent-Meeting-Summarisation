from typing import List, Optional, Dict, Any
from datetime import datetime, date
from bson import ObjectId
from pymongo import DESCENDING
from app.db.database import get_database
from app.models.task import Task, TaskCreate, TaskUpdate
import logging

logger = logging.getLogger(__name__)

class TaskCRUD:
    def __init__(self):
        self.collection_name = "tasks"
    
    async def create_task(self, task_data: TaskCreate, user_id: str) -> Task:
        """Create a new task"""
        db = get_database()
        
        task_dict = task_data.dict()
        task_dict["user_id"] = user_id
        task_dict["created_at"] = datetime.utcnow()
        task_dict["updated_at"] = datetime.utcnow()
        task_dict["status"] = "pending"
        task_dict["extracted_from_ai"] = True
        task_dict["metadata"] = {}
        
        result = await db[self.collection_name].insert_one(task_dict)
        
        created_task = await db[self.collection_name].find_one({"_id": result.inserted_id})
        return Task(**created_task)
    
    async def create_tasks_bulk(self, tasks_data: List[TaskCreate], user_id: str) -> List[Task]:
        """Create multiple tasks at once"""
        db = get_database()
        
        tasks_to_insert = []
        for task_data in tasks_data:
            task_dict = task_data.dict()
            task_dict["user_id"] = user_id
            task_dict["created_at"] = datetime.utcnow()
            task_dict["updated_at"] = datetime.utcnow()
            task_dict["status"] = "pending"
            task_dict["extracted_from_ai"] = True
            task_dict["metadata"] = {}
            tasks_to_insert.append(task_dict)
        
        if not tasks_to_insert:
            return []
        
        result = await db[self.collection_name].insert_many(tasks_to_insert)
        
        # Fetch created tasks
        created_tasks = await db[self.collection_name].find(
            {"_id": {"$in": result.inserted_ids}}
        ).to_list(length=len(result.inserted_ids))
        
        return [Task(**task) for task in created_tasks]
    
    async def get_task_by_id(self, task_id: str, user_id: str) -> Optional[Task]:
        """Get a task by ID"""
        db = get_database()
        
        try:
            object_id = ObjectId(task_id)
        except Exception:
            return None
        
        task = await db[self.collection_name].find_one({
            "_id": object_id,
            "user_id": user_id
        })
        
        if task:
            return Task(**task)
        return None
    
    async def get_tasks_by_user(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 20,
        status: Optional[str] = None,
        assignee: Optional[str] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        meeting_id: Optional[str] = None,
        due_date_start: Optional[date] = None,
        due_date_end: Optional[date] = None,
        overdue_only: bool = False
    ) -> tuple[List[Task], int]:
        """Get tasks for a user with filtering and pagination"""
        db = get_database()
        
        # Build query
        query = {"user_id": user_id}
        
        if status:
            query["status"] = status
        
        if assignee:
            query["assignee"] = assignee
        
        if priority:
            query["priority"] = priority
        
        if category:
            query["category"] = category
        
        if meeting_id:
            query["meeting_id"] = meeting_id
        
        if due_date_start or due_date_end:
            date_query = {}
            if due_date_start:
                date_query["$gte"] = due_date_start
            if due_date_end:
                date_query["$lte"] = due_date_end
            query["due_date"] = date_query
        
        if overdue_only:
            query["due_date"] = {"$lt": date.today()}
            query["status"] = {"$ne": "completed"}
        
        # Get total count
        total = await db[self.collection_name].count_documents(query)
        
        # Get tasks with pagination
        cursor = db[self.collection_name].find(query).sort("created_at", DESCENDING).skip(skip).limit(limit)
        tasks = await cursor.to_list(length=limit)
        
        return [Task(**task) for task in tasks], total
    
    async def get_tasks_by_meeting(self, meeting_id: str, user_id: str) -> List[Task]:
        """Get all tasks for a specific meeting"""
        db = get_database()
        
        cursor = db[self.collection_name].find({
            "meeting_id": meeting_id,
            "user_id": user_id
        }).sort("created_at", DESCENDING)
        
        tasks = await cursor.to_list(length=None)
        return [Task(**task) for task in tasks]
    
    async def update_task(self, task_id: str, user_id: str, update_data: TaskUpdate) -> Optional[Task]:
        """Update a task"""
        db = get_database()
        
        try:
            object_id = ObjectId(task_id)
        except Exception:
            return None
        
        update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        # Handle status change to completed
        if update_data.status == "completed" and "completed_at" not in update_dict:
            update_dict["completed_at"] = datetime.utcnow()
        elif update_data.status and update_data.status != "completed":
            update_dict["completed_at"] = None
        
        result = await db[self.collection_name].update_one(
            {"_id": object_id, "user_id": user_id},
            {"$set": update_dict}
        )
        
        if result.modified_count:
            updated_task = await db[self.collection_name].find_one({"_id": object_id})
            return Task(**updated_task)
        
        return None
    
    async def update_tasks_bulk(
        self,
        task_ids: List[str],
        user_id: str,
        update_data: TaskUpdate
    ) -> int:
        """Update multiple tasks at once"""
        db = get_database()
        
        try:
            object_ids = [ObjectId(task_id) for task_id in task_ids]
        except Exception:
            return 0
        
        update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        # Handle status change to completed
        if update_data.status == "completed" and "completed_at" not in update_dict:
            update_dict["completed_at"] = datetime.utcnow()
        elif update_data.status and update_data.status != "completed":
            update_dict["completed_at"] = None
        
        result = await db[self.collection_name].update_many(
            {"_id": {"$in": object_ids}, "user_id": user_id},
            {"$set": update_dict}
        )
        
        return result.modified_count
    
    async def delete_task(self, task_id: str, user_id: str) -> bool:
        """Delete a task"""
        db = get_database()
        
        try:
            object_id = ObjectId(task_id)
        except Exception:
            return False
        
        result = await db[self.collection_name].delete_one({
            "_id": object_id,
            "user_id": user_id
        })
        
        return result.deleted_count > 0
    
    async def delete_tasks_by_meeting(self, meeting_id: str, user_id: str) -> int:
        """Delete all tasks for a meeting"""
        db = get_database()
        
        result = await db[self.collection_name].delete_many({
            "meeting_id": meeting_id,
            "user_id": user_id
        })
        
        return result.deleted_count
    
    async def get_task_stats(self, user_id: str) -> Dict[str, Any]:
        """Get task statistics for a user"""
        db = get_database()
        
        pipeline = [
            {"$match": {"user_id": user_id}},
            {
                "$group": {
                    "_id": None,
                    "total_tasks": {"$sum": 1},
                    "pending_tasks": {
                        "$sum": {"$cond": [{"$eq": ["$status", "pending"]}, 1, 0]}
                    },
                    "in_progress_tasks": {
                        "$sum": {"$cond": [{"$eq": ["$status", "in_progress"]}, 1, 0]}
                    },
                    "completed_tasks": {
                        "$sum": {"$cond": [{"$eq": ["$status", "completed"]}, 1, 0]}
                    },
                    "high_priority_tasks": {
                        "$sum": {"$cond": [{"$eq": ["$priority", "high"]}, 1, 0]}
                    },
                    "overdue_tasks": {
                        "$sum": {
                            "$cond": [
                                {
                                    "$and": [
                                        {"$lt": ["$due_date", datetime.now().date()]},
                                        {"$ne": ["$status", "completed"]}
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]
        
        result = await db[self.collection_name].aggregate(pipeline).to_list(1)
        
        if result:
            return result[0]
        
        return {
            "total_tasks": 0,
            "pending_tasks": 0,
            "in_progress_tasks": 0,
            "completed_tasks": 0,
            "high_priority_tasks": 0,
            "overdue_tasks": 0
        }
    
    async def get_tasks_by_assignee(self, assignee: str, user_id: str) -> List[Task]:
        """Get all tasks assigned to a specific person"""
        db = get_database()
        
        cursor = db[self.collection_name].find({
            "assignee": assignee,
            "user_id": user_id
        }).sort("due_date", 1)
        
        tasks = await cursor.to_list(length=None)
        return [Task(**task) for task in tasks]

# Create instance
task_crud = TaskCRUD()

# Expose methods as standalone functions for backward compatibility
async def create_task(task_data: TaskCreate, user_id: str) -> Task:
    return await task_crud.create_task(task_data, user_id)

async def create_bulk_tasks(tasks_data: List[TaskCreate], user_id: str) -> List[Task]:
    return await task_crud.create_tasks_bulk(tasks_data, user_id)

async def get_task_by_id(task_id: str, user_id: str) -> Optional[Task]:
    return await task_crud.get_task_by_id(task_id, user_id)

async def get_tasks_by_user(user_id: str, skip: int = 0, limit: int = 20, **filters) -> tuple[List[Task], int]:
    return await task_crud.get_tasks_by_user(user_id, skip, limit, **filters)

async def get_tasks_by_meeting(meeting_id: str, user_id: str) -> List[Task]:
    return await task_crud.get_tasks_by_meeting(meeting_id, user_id)

async def update_task(task_id: str, user_id: str, update_data: TaskUpdate) -> Optional[Task]:
    return await task_crud.update_task(task_id, user_id, update_data)

async def bulk_update_tasks(task_ids: List[str], user_id: str, update_data: TaskUpdate) -> int:
    return await task_crud.update_tasks_bulk(task_ids, user_id, update_data)

async def delete_task(task_id: str, user_id: str) -> bool:
    return await task_crud.delete_task(task_id, user_id)

async def delete_tasks_by_meeting(meeting_id: str, user_id: str) -> int:
    return await task_crud.delete_tasks_by_meeting(meeting_id, user_id)

async def get_task_stats(user_id: str) -> Dict[str, Any]:
    return await task_crud.get_task_stats(user_id)