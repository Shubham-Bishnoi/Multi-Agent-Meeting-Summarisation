from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional, List
import logging

from app.models.summary import (
    SummaryCreate, SummaryResponse, SummaryRequest, 
    SummaryUpdate, SummaryStats
)
from app.models.meeting import MeetingResponse
from app.services.summarizer import summarizer
from app.services.task_agent import task_agent
from app.db.crud_tasks import task_crud, create_bulk_tasks
from app.db.crud_meetings import meeting_crud
from app.db.database import get_database
from app.routers.auth import require_auth

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/summary", tags=["Summary"])

@router.post("/generate/{meeting_id}", response_model=SummaryResponse)
async def generate_summary(
    meeting_id: str,
    summary_request: Optional[SummaryRequest] = None,
    current_user: dict = Depends(require_auth)
):
    """Generate summary for a meeting"""
    try:
        db = get_database()
        
        # Get meeting
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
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
        
        # Check if summary already exists and is completed
        if meeting.get("summary_status") == "completed":
            # Get existing summary from meeting or database
            existing_summary = meeting.get("summary")
            if existing_summary:
                return SummaryResponse(
                    id=meeting_id,  # Using meeting_id as summary_id for simplicity
                    meeting_id=meeting_id,
                    user_id=str(current_user["_id"]),
                    content=existing_summary.get("content", ""),
                    chunks=existing_summary.get("chunks", []),
                    summary_type=existing_summary.get("summary_type", "comprehensive"),
                    processing_time_seconds=existing_summary.get("processing_time_seconds", 0.0),
                    model_used=existing_summary.get("model_used", "gpt-3.5-turbo"),
                    status="completed",
                    created_at=existing_summary.get("created_at", meeting["updated_at"]),
                    updated_at=existing_summary.get("updated_at", meeting["updated_at"])
                )
        
        # Update meeting status to processing
        await meeting_crud.update_meeting_status(meeting_id, "processing")
        
        # Prepare summary parameters
        summary_type = "comprehensive"
        chunk_size = 1000
        chunk_overlap = 200
        
        if summary_request:
            summary_type = summary_request.summary_type or "comprehensive"
            chunk_size = summary_request.chunk_size or 1000
            chunk_overlap = summary_request.chunk_overlap or 200
        
        try:
            # Generate summary using summarizer service
            summary_result = await summarizer.generate_summary(
                transcript=transcript,
                meeting_title=meeting["title"],
                participants=meeting.get("participants", []),
                summary_type=summary_type,
                chunk_size=chunk_size,
                chunk_overlap=chunk_overlap
            )
            
            if not summary_result:
                raise Exception("Summary generation failed")
            
            # Create summary data
            summary_data = {
                "content": summary_result["summary"],
                "chunks": summary_result["chunks"],
                "summary_type": summary_type,
                "processing_time_seconds": summary_result.get("processing_time", 0.0),
                "model_used": summary_result.get("model_used", "gpt-3.5-turbo"),
                "created_at": meeting["updated_at"],
                "updated_at": meeting["updated_at"]
            }
            
            # Update meeting with summary
            update_data = {
                "summary": summary_data,
                "summary_status": "completed"
            }
            
            # If this is the first summary, update overall status
            if meeting.get("status") == "transcribed":
                update_data["status"] = "summarized"
            
            updated_meeting = await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), update_data)
            if not updated_meeting:
                raise Exception("Failed to save summary to meeting")
            
            # Return summary response
            return SummaryResponse(
                id=meeting_id,  # Using meeting_id as summary_id
                meeting_id=meeting_id,
                user_id=str(current_user["_id"]),
                content=summary_result["summary"],
                chunks=summary_result["chunks"],
                summary_type=summary_type,
                processing_time_seconds=summary_result.get("processing_time", 0.0),
                model_used=summary_result.get("model_used", "gpt-3.5-turbo"),
                status="completed",
                created_at=summary_data["created_at"],
                updated_at=summary_data["updated_at"]
            )
            
        except Exception as e:
            logger.error(f"Summary generation error for meeting {meeting_id}: {e}")
            
            # Update status to failed
            await meeting_crud.update_meeting_status(meeting_id, "failed")
            
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Summary generation failed: {str(e)}"
            )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in generate_summary: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing summary request"
        )

@router.get("/{meeting_id}", response_model=SummaryResponse)
async def get_summary(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Get summary for a meeting"""
    try:
        db = get_database()
        
        # Get meeting
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Check if summary exists
        summary = meeting.get("summary")
        if not summary:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Summary not found. Please generate summary first."
            )
        
        return SummaryResponse(
            id=meeting_id,
            meeting_id=meeting_id,
            user_id=str(current_user["_id"]),
            content=summary.get("content", ""),
            chunks=summary.get("chunks", []),
            summary_type=summary.get("summary_type", "comprehensive"),
            processing_time_seconds=summary.get("processing_time_seconds", 0.0),
            model_used=summary.get("model_used", "gpt-3.5-turbo"),
            status=meeting.get("summary_status", "pending"),
            created_at=summary.get("created_at", meeting["updated_at"]),
            updated_at=summary.get("updated_at", meeting["updated_at"])
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting summary for meeting {meeting_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving summary"
        )

@router.put("/{meeting_id}", response_model=SummaryResponse)
async def update_summary(
    meeting_id: str,
    summary_update: SummaryUpdate,
    current_user: dict = Depends(require_auth)
):
    """Update summary for a meeting"""
    try:
        db = get_database()
        
        # Get meeting
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Check if summary exists
        existing_summary = meeting.get("summary")
        if not existing_summary:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Summary not found. Please generate summary first."
            )
        
        # Update summary data
        update_data = summary_update.dict(exclude_unset=True)
        updated_summary = existing_summary.copy()
        updated_summary.update(update_data)
        updated_summary["updated_at"] = meeting["updated_at"]
        
        # Update meeting with new summary
        updated_meeting = await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), {
            "summary": updated_summary
        })
        
        if not updated_meeting:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update summary"
            )
        
        return SummaryResponse(
            id=meeting_id,
            meeting_id=meeting_id,
            user_id=str(current_user["_id"]),
            content=updated_summary.get("content", ""),
            chunks=updated_summary.get("chunks", []),
            summary_type=updated_summary.get("summary_type", "comprehensive"),
            processing_time_seconds=updated_summary.get("processing_time_seconds", 0.0),
            model_used=updated_summary.get("model_used", "gpt-3.5-turbo"),
            status=meeting.get("summary_status", "pending"),
            created_at=updated_summary.get("created_at", meeting["updated_at"]),
            updated_at=updated_summary.get("updated_at", meeting["updated_at"])
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating summary for meeting {meeting_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error updating summary"
        )

@router.delete("/{meeting_id}")
async def delete_summary(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Delete summary for a meeting"""
    try:
        db = get_database()
        
        # Get meeting
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Check if summary exists
        if not meeting.get("summary"):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Summary not found"
            )
        
        # Remove summary from meeting
        update_data = {
            "summary": None,
            "summary_status": "pending"
        }
        
        # Update overall status if needed
        if meeting.get("status") == "summarized":
            update_data["status"] = "transcribed"
        
        updated_meeting = await meeting_crud.update_meeting(meeting_id, update_data)
        if not updated_meeting:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete summary"
            )
        
        return {"message": "Summary deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting summary for meeting {meeting_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error deleting summary"
        )

@router.post("/regenerate/{meeting_id}", response_model=SummaryResponse)
async def regenerate_summary(
    meeting_id: str,
    summary_request: Optional[SummaryRequest] = None,
    current_user: dict = Depends(require_auth)
):
    """Regenerate summary for a meeting with new parameters"""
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
        
        # Clear existing summary and regenerate
        await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), {
            "summary": None,
            "summary_status": "processing"
        })
        
        # Prepare summary parameters
        summary_type = "comprehensive"
        chunk_size = 1000
        chunk_overlap = 200
        
        if summary_request:
            summary_type = summary_request.summary_type or "comprehensive"
            chunk_size = summary_request.chunk_size or 1000
            chunk_overlap = summary_request.chunk_overlap or 200
        
        try:
            # Generate new summary
            summary_result = await summarizer.generate_summary(
                transcript=transcript,
                meeting_title=meeting["title"],
                participants=meeting.get("participants", []),
                summary_type=summary_type,
                chunk_size=chunk_size,
                chunk_overlap=chunk_overlap
            )
            
            if not summary_result:
                raise Exception("Summary regeneration failed")
            
            # Create new summary data
            summary_data = {
                "content": summary_result["summary"],
                "chunks": summary_result["chunks"],
                "summary_type": summary_type,
                "processing_time_seconds": summary_result.get("processing_time", 0.0),
                "model_used": summary_result.get("model_used", "gpt-3.5-turbo"),
                "created_at": meeting["updated_at"],
                "updated_at": meeting["updated_at"]
            }
            
            # Update meeting with new summary
            update_data = {
                "summary": summary_data,
                "summary_status": "completed"
            }
            
            updated_meeting = await meeting_crud.update_meeting(meeting_id, update_data)
            if not updated_meeting:
                raise Exception("Failed to save regenerated summary")
            
            # Return new summary response
            return SummaryResponse(
                id=meeting_id,
                meeting_id=meeting_id,
                user_id=str(current_user["_id"]),
                content=summary_result["summary"],
                chunks=summary_result["chunks"],
                summary_type=summary_type,
                processing_time_seconds=summary_result.get("processing_time", 0.0),
                model_used=summary_result.get("model_used", "gpt-3.5-turbo"),
                status="completed",
                created_at=summary_data["created_at"],
                updated_at=summary_data["updated_at"]
            )
            
        except Exception as e:
            logger.error(f"Summary regeneration error for meeting {meeting_id}: {e}")
            
            # Update status to failed
            await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), {
                "summary_status": "failed"
            })
            
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Summary regeneration failed: {str(e)}"
            )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in regenerate_summary: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing summary regeneration request"
        )

@router.get("/stats/overview")
async def get_summary_statistics(
    current_user: dict = Depends(require_auth)
):
    """Get summary statistics for current user"""
    try:
        db = get_database()
        
        # Get all meetings for user
        from app.db.crud_meetings import get_meetings_by_user
        meetings, total = await get_meetings_by_user(
            db, 
            str(current_user["_id"]), 
            skip=0, 
            limit=1000  # Get all meetings for stats
        )
        
        # Calculate summary statistics
        total_summaries = 0
        completed_summaries = 0
        failed_summaries = 0
        processing_summaries = 0
        total_processing_time = 0.0
        summary_types = {}
        
        for meeting in meetings:
            summary_status = meeting.get("summary_status", "pending")
            
            if summary_status != "pending":
                total_summaries += 1
                
                if summary_status == "completed":
                    completed_summaries += 1
                    
                    # Get summary details
                    summary = meeting.get("summary", {})
                    if summary:
                        processing_time = summary.get("processing_time_seconds", 0.0)
                        total_processing_time += processing_time
                        
                        summary_type = summary.get("summary_type", "comprehensive")
                        summary_types[summary_type] = summary_types.get(summary_type, 0) + 1
                        
                elif summary_status == "failed":
                    failed_summaries += 1
                elif summary_status == "processing":
                    processing_summaries += 1
        
        avg_processing_time = total_processing_time / completed_summaries if completed_summaries > 0 else 0.0
        
        return SummaryStats(
            total_summaries=total_summaries,
            completed_summaries=completed_summaries,
            failed_summaries=failed_summaries,
            processing_summaries=processing_summaries,
            average_processing_time_seconds=avg_processing_time,
            summary_types_distribution=summary_types
        )
        
    except Exception as e:
        logger.error(f"Error getting summary stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving summary statistics"
        )

@router.post("/generate-summary-and-tasks/{meeting_id}")
async def generate_summary_and_tasks(meeting_id: str, current_user: dict = Depends(require_auth)):
    try:
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
        if not meeting.transcript:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Transcript not available")
        summary_result = await summarizer.generate_summary(
            transcript=meeting.transcript,
            meeting_title=meeting.title,
            participants=meeting.participants or [],
            summary_type="comprehensive"
        )
        summary_data = {
            "content": summary_result["summary"],
            "chunks": summary_result["chunks"],
            "summary_type": "comprehensive",
            "processing_time_seconds": summary_result.get("processing_time", 0.0),
            "model_used": summary_result.get("model_used", "gpt-3.5-turbo"),
            "created_at": meeting.updated_at,
            "updated_at": meeting.updated_at
        }
        await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), {"summary": summary_data, "summary_status": "completed"})
        extracted = await task_agent.extract_tasks(
            transcript=summary_result["summary"],
            meeting_title=meeting.title,
            participants=meeting.participants or []
        )
        for t in extracted:
            t.meeting_id = meeting_id
        created_tasks = await create_bulk_tasks(extracted, str(current_user["_id"]))
        tasks_payload = []
        for t in created_tasks:
            tasks_payload.append({
                "task": t.title,
                "assigned_to": t.assignee,
                "due_date": t.due_date.isoformat() if t.due_date else None,
                "priority": t.priority
            })
        await meeting_crud.update_meeting_status(meeting_id, task_extraction_status="completed")
        return {"summary": summary_result["summary"], "tasks": tasks_payload}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating summary and tasks: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to generate summary and tasks")
