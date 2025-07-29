from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi import status
from typing import Optional, List
from datetime import date
import logging

from app.models.task import (
    TaskCreate, TaskUpdate, TaskResponse, TaskListResponse,
    TaskStats, BulkTaskUpdate, TaskAssignment
)
from app.services.task_agent import task_agent
from app.db.crud_tasks import (
    create_task, get_task_by_id, get_tasks_by_user, get_tasks_by_meeting,
    update_task, delete_task, bulk_update_tasks, get_task_stats,
    create_bulk_tasks, delete_tasks_by_meeting
)
from app.db.crud_meetings import get_meeting_by_id, update_meeting
from app.db.database import get_database
from app.routers.auth import require_auth

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/tasks", tags=["Tasks"])

@router.post("/extract/{meeting_id}", response_model=List[TaskResponse])
async def extract_tasks(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Extract tasks from meeting transcript using AI agent"""
    try:
        db = get_database()
        
        # Get meeting
        meeting = await get_meeting_by_id(db, meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Check if transcript exists
        transcript = meeting.get("transcript", "")
        if not transcript:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Meeting transcript not available. Please transcribe the meeting first."
            )
        
        # Check if tasks already extracted
        if meeting.get("task_extraction_status") == "completed":
            # Return existing tasks
            existing_tasks, _ = await get_tasks_by_meeting(db, meeting_id, str(current_user["_id"]), skip=0, limit=100)
            
            task_responses = []
            for task in existing_tasks:
                task_response = TaskResponse(
                    id=str(task["_id"]),
                    meeting_id=task["meeting_id"],
                    user_id=task["user_id"],
                    title=task["title"],
                    description=task["description"],
                    assignee=task["assignee"],
                    status=task["status"],
                    priority=task["priority"],
                    category=task["category"],
                    due_date=task.get("due_date"),
                    estimated_hours=task.get("estimated_hours"),
                    extracted_from_ai=task.get("extracted_from_ai", False),
                    confidence_score=task.get("confidence_score", 0.0),
                    created_at=task["created_at"],
                    updated_at=task["updated_at"]
                )
                task_responses.append(task_response)
            
            return task_responses
        
        # Update meeting status to processing
        await update_meeting(meeting_id, str(current_user["_id"]), {
            "task_extraction_status": "processing"
        })
        
        try:
            # Extract tasks using AI agent
            extracted_tasks = await task_agent.extract_tasks(
                transcript=transcript,
                meeting_title=meeting["title"],
                participants=meeting.get("participants", [])
            )
            
            if not extracted_tasks:
                logger.warning(f"No tasks extracted from meeting {meeting_id}")
                # Update status to completed even if no tasks found
                await update_meeting(meeting_id, str(current_user["_id"]), {
                    "task_extraction_status": "completed"
                })
                return []
            
            # Create tasks in database
            created_tasks = []
            for task_create in extracted_tasks:
                # Set meeting_id and user_id
                task_create.meeting_id = meeting_id
                
                # Create task
                task = await create_task(db, task_create, str(current_user["_id"]))
                if task:
                    task_response = TaskResponse(
                        id=str(task["_id"]),
                        meeting_id=task["meeting_id"],
                        user_id=task["user_id"],
                        title=task["title"],
                        description=task["description"],
                        assignee=task["assignee"],
                        status=task["status"],
                        priority=task["priority"],
                        category=task["category"],
                        due_date=task.get("due_date"),
                        estimated_hours=task.get("estimated_hours"),
                        extracted_from_ai=task.get("extracted_from_ai", True),
                        confidence_score=task.get("confidence_score", 0.0),
                        created_at=task["created_at"],
                        updated_at=task["updated_at"]
                    )
                    created_tasks.append(task_response)
            
            # Update meeting status
            update_data = {
                "task_extraction_status": "completed"
            }
            
            # If this is the first task extraction, update overall status
            if meeting.get("status") in ["transcribed", "summarized"]:
                update_data["status"] = "completed"
            
            await update_meeting(meeting_id, str(current_user["_id"]), update_data)
            
            logger.info(f"Successfully extracted {len(created_tasks)} tasks from meeting {meeting_id}")
            return created_tasks
            
        except Exception as e:
            logger.error(f"Task extraction error for meeting {meeting_id}: {e}")
            
            # Update status to failed
            await update_meeting(meeting_id, str(current_user["_id"]), {
                "task_extraction_status": "failed"
            })
            
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Task extraction failed: {str(e)}"
            )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in extract_tasks: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing task extraction request"
        )

@router.get("/", response_model=TaskListResponse)
async def list_tasks(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    meeting_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    assignee: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    due_date_from: Optional[date] = Query(None),
    due_date_to: Optional[date] = Query(None),
    current_user: dict = Depends(require_auth)
):
    """Get list of tasks for current user"""
    try:
        db = get_database()
        
        # Build filters
        filters = {}
        if meeting_id:
            filters["meeting_id"] = meeting_id
        if status:
            filters["status"] = status
        if priority:
            filters["priority"] = priority
        if assignee:
            filters["assignee"] = assignee
        if category:
            filters["category"] = category
        if due_date_from:
            filters["due_date_from"] = due_date_from
        if due_date_to:
            filters["due_date_to"] = due_date_to
        
        # Get tasks
        tasks, total = await get_tasks_by_user(
            db,
            str(current_user["_id"]), 
            skip=skip, 
            limit=limit, 
            status=filters.get("status"),
            assignee=filters.get("assignee"),
            priority=filters.get("priority"),
            category=filters.get("category"),
            meeting_id=filters.get("meeting_id"),
            due_date_start=filters.get("due_date_from"),
            due_date_end=filters.get("due_date_to")
        )
        
        # Convert to response format
        task_responses = []
        for task in tasks:
            task_response = TaskResponse(
                id=str(task["_id"]),
                meeting_id=task["meeting_id"],
                user_id=task["user_id"],
                title=task["title"],
                description=task["description"],
                assignee=task["assignee"],
                status=task["status"],
                priority=task["priority"],
                category=task["category"],
                due_date=task.get("due_date"),
                estimated_hours=task.get("estimated_hours"),
                extracted_from_ai=task.get("extracted_from_ai", False),
                confidence_score=task.get("confidence_score", 0.0),
                created_at=task["created_at"],
                updated_at=task["updated_at"]
            )
            task_responses.append(task_response)
        
        return TaskListResponse(
            tasks=task_responses,
            total=total,
            skip=skip,
            limit=limit
        )
        
    except Exception as e:
        logger.error(f"Error listing tasks: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving tasks"
        )

@router.get("/meeting/{meeting_id}", response_model=TaskListResponse)
async def get_meeting_tasks(
    meeting_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: dict = Depends(require_auth)
):
    """Get all tasks for a specific meeting"""
    try:
        db = get_database()
        
        # Verify meeting exists and belongs to user
        meeting = await get_meeting_by_id(db, meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Get tasks for meeting
        tasks, total = await get_tasks_by_meeting(db, meeting_id, str(current_user["_id"]), skip=skip, limit=limit)
        
        # Convert to response format
        task_responses = []
        for task in tasks:
            task_response = TaskResponse(
                id=str(task["_id"]),
                meeting_id=task["meeting_id"],
                user_id=task["user_id"],
                title=task["title"],
                description=task["description"],
                assignee=task["assignee"],
                status=task["status"],
                priority=task["priority"],
                category=task["category"],
                due_date=task.get("due_date"),
                estimated_hours=task.get("estimated_hours"),
                extracted_from_ai=task.get("extracted_from_ai", False),
                confidence_score=task.get("confidence_score", 0.0),
                created_at=task["created_at"],
                updated_at=task["updated_at"]
            )
            task_responses.append(task_response)
        
        return TaskListResponse(
            tasks=task_responses,
            total=total,
            skip=skip,
            limit=limit
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting tasks for meeting {meeting_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving meeting tasks"
        )

@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: str,
    current_user: dict = Depends(require_auth)
):
    """Get specific task by ID"""
    try:
        db = get_database()
        
        task = await get_task_by_id(db, task_id, str(current_user["_id"]))
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        
        return TaskResponse(
            id=str(task["_id"]),
            meeting_id=task["meeting_id"],
            user_id=task["user_id"],
            title=task["title"],
            description=task["description"],
            assignee=task["assignee"],
            status=task["status"],
            priority=task["priority"],
            category=task["category"],
            due_date=task.get("due_date"),
            estimated_hours=task.get("estimated_hours"),
            extracted_from_ai=task.get("extracted_from_ai", False),
            confidence_score=task.get("confidence_score", 0.0),
            created_at=task["created_at"],
            updated_at=task["updated_at"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving task"
        )

@router.post("/", response_model=TaskResponse)
async def create_task_endpoint(
    task_data: TaskCreate,
    current_user: dict = Depends(require_auth)
):
    """Create a new task"""
    try:
        db = get_database()
        
        # Verify meeting exists and belongs to user
        meeting = await get_meeting_by_id(db, task_data.meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Create task
        task = await create_task(db, task_data, str(current_user["_id"]))
        if not task:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create task"
            )
        
        return TaskResponse(
            id=str(task["_id"]),
            meeting_id=task["meeting_id"],
            user_id=task["user_id"],
            title=task["title"],
            description=task["description"],
            assignee=task["assignee"],
            status=task["status"],
            priority=task["priority"],
            category=task["category"],
            due_date=task.get("due_date"),
            estimated_hours=task.get("estimated_hours"),
            extracted_from_ai=task.get("extracted_from_ai", False),
            confidence_score=task.get("confidence_score", 0.0),
            created_at=task["created_at"],
            updated_at=task["updated_at"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating task: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error creating task"
        )

@router.put("/{task_id}", response_model=TaskResponse)
async def update_task_endpoint(
    task_id: str,
    task_update: TaskUpdate,
    current_user: dict = Depends(require_auth)
):
    """Update a task"""
    try:
        db = get_database()
        
        # Check if task exists and belongs to user
        existing_task = await get_task_by_id(db, task_id, str(current_user["_id"]))
        if not existing_task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        
        # Update task
        updated_task = await update_task(db, task_id, task_update)
        if not updated_task:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update task"
            )
        
        return TaskResponse(
            id=str(updated_task["_id"]),
            meeting_id=updated_task["meeting_id"],
            user_id=updated_task["user_id"],
            title=updated_task["title"],
            description=updated_task["description"],
            assignee=updated_task["assignee"],
            status=updated_task["status"],
            priority=updated_task["priority"],
            category=updated_task["category"],
            due_date=updated_task.get("due_date"),
            estimated_hours=updated_task.get("estimated_hours"),
            extracted_from_ai=updated_task.get("extracted_from_ai", False),
            confidence_score=updated_task.get("confidence_score", 0.0),
            created_at=updated_task["created_at"],
            updated_at=updated_task["updated_at"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error updating task"
        )

@router.patch("/{task_id}/status")
async def update_task_status(
    task_id: str,
    status: str,
    current_user: dict = Depends(require_auth)
):
    """Update task status (mark as complete, etc.)"""
    try:
        db = get_database()
        
        # Validate status
        valid_statuses = ["pending", "in_progress", "completed", "cancelled"]
        if status not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
            )
        
        # Check if task exists and belongs to user
        existing_task = await get_task_by_id(db, task_id, str(current_user["_id"]))
        if not existing_task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        
        # Update task status
        task_update = TaskUpdate(status=status)
        updated_task = await update_task(db, task_id, task_update)
        
        if not updated_task:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update task status"
            )
        
        return {
            "message": f"Task status updated to {status}",
            "task_id": task_id,
            "new_status": status
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating task status {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error updating task status"
        )

@router.patch("/{task_id}/assign")
async def assign_task(
    task_id: str,
    assignment: TaskAssignment,
    current_user: dict = Depends(require_auth)
):
    """Assign task to a person"""
    try:
        db = get_database()
        
        # Check if task exists and belongs to user
        existing_task = await get_task_by_id(db, task_id, str(current_user["_id"]))
        if not existing_task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        
        # Update task assignee
        task_update = TaskUpdate(assignee=assignment.assignee)
        updated_task = await update_task(db, task_id, task_update)
        
        if not updated_task:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to assign task"
            )
        
        return {
            "message": f"Task assigned to {assignment.assignee}",
            "task_id": task_id,
            "assignee": assignment.assignee
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error assigning task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error assigning task"
        )

@router.delete("/{task_id}")
async def delete_task_endpoint(
    task_id: str,
    current_user: dict = Depends(require_auth)
):
    """Delete a task"""
    try:
        db = get_database()
        
        # Check if task exists and belongs to user
        existing_task = await get_task_by_id(db, task_id, str(current_user["_id"]))
        if not existing_task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        
        # Delete task
        success = await delete_task(db, task_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete task"
            )
        
        return {"message": "Task deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error deleting task"
        )

@router.post("/bulk-update")
async def bulk_update_tasks_endpoint(
    bulk_update: BulkTaskUpdate,
    current_user: dict = Depends(require_auth)
):
    """Bulk update multiple tasks"""
    try:
        db = get_database()
        
        # Verify all tasks belong to user
        for task_id in bulk_update.task_ids:
            task = await get_task_by_id(db, task_id, str(current_user["_id"]))
            if not task:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Task {task_id} not found"
                )
        
        # Perform bulk update
        updated_count = await bulk_update_tasks(db, bulk_update.task_ids, bulk_update.updates)
        
        return {
            "message": f"Successfully updated {updated_count} tasks",
            "updated_count": updated_count,
            "task_ids": bulk_update.task_ids
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in bulk update: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error performing bulk update"
        )

@router.get("/stats/overview", response_model=TaskStats)
async def get_task_statistics(
    current_user: dict = Depends(require_auth)
):
    """Get task statistics for current user"""
    try:
        db = get_database()
        
        stats = await get_task_stats(db, str(current_user["_id"]))
        
        return stats
        
    except Exception as e:
        logger.error(f"Error getting task stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving task statistics"
        )