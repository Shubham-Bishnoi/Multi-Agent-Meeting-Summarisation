from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from fastapi import status
from typing import Optional, List
from datetime import datetime, date
import os
import uuid
import logging

from app.models.meeting import (
    MeetingCreate, MeetingUpdate, MeetingResponse, 
    MeetingListResponse, Meeting
)
from app.models.user import UserResponse
from app.services.whisper_transcriber import whisper_service
from app.db.crud_meetings import meeting_crud
from app.db.database import get_database
from app.routers.auth import require_auth, get_current_user
from app.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/meetings", tags=["Meetings"])

# Ensure upload directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=MeetingResponse)
async def upload_meeting(
    file: UploadFile = File(...),
    title: str = Form(...),
    description: Optional[str] = Form(None),
    participants: Optional[str] = Form(None),  # JSON string of participant list
    current_user: dict = Depends(require_auth)
):
    """Upload meeting audio file and create meeting record"""
    try:
        # Validate file
        if not file.filename:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No file provided"
            )
        
        # Check file size
        file_size = 0
        content = await file.read()
        file_size = len(content)
        
        if file_size > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File size exceeds maximum allowed size of {settings.MAX_FILE_SIZE_MB}MB"
            )
        
        # Validate file type
        allowed_extensions = ['.mp3', '.wav', '.m4a', '.flac', '.ogg', '.webm', '.mp4']
        file_extension = os.path.splitext(file.filename)[1].lower()
        
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File type {file_extension} not supported. Allowed types: {', '.join(allowed_extensions)}"
            )
        
        # Generate unique filename
        file_id = str(uuid.uuid4())
        filename = f"{file_id}{file_extension}"
        file_path = os.path.join(settings.UPLOAD_DIR, filename)
        
        # Save file
        with open(file_path, "wb") as buffer:
            buffer.write(content)
        
        logger.info(f"Saved audio file: {file_path} ({file_size} bytes)")
        
        # Parse participants
        participant_list = []
        if participants:
            try:
                import json
                participant_list = json.loads(participants)
                if not isinstance(participant_list, list):
                    participant_list = []
            except json.JSONDecodeError:
                # If not JSON, treat as comma-separated string
                participant_list = [p.strip() for p in participants.split(',') if p.strip()]
        
        # Create meeting record
        db = get_database()
        meeting_data = MeetingCreate(
            title=title,
            description=description or "",
            participants=participant_list,
            audio_file_path=file_path,
            audio_file_size=file_size,
            audio_duration=0.0  # Will be updated after transcription
        )
        
        meeting = await meeting_crud.create_meeting(meeting_data, str(current_user["_id"]))
        if not meeting:
            # Clean up file if meeting creation failed
            try:
                os.remove(file_path)
            except:
                pass
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create meeting record"
            )
        
        # Start transcription in background (update status to processing)
        await meeting_crud.update_meeting_status(str(meeting.id), "processing")
        
        # Trigger automatic transcription
        try:
            # Start transcription process
            transcription_result = await whisper_service.transcribe_audio(
                file_path,
                language="auto"
            )
            
            if transcription_result and transcription_result.get("text"):
                # Update meeting with transcript
                transcript_update = {
                    "transcript": transcription_result["text"],
                    "audio_duration": transcription_result.get("duration", 0.0),
                    "transcription_status": "completed",
                    "status": "transcribed",
                    "summary_status": "processing"
                }
                
                await meeting_crud.update_meeting(str(meeting.id), str(current_user["_id"]), transcript_update)
                
                # Generate summary automatically
                try:
                    from app.services.openai_service import openai_service
                    
                    summary_result = await openai_service.generate_summary(
                        transcription_result["text"],
                        summary_type="comprehensive",
                        focus_areas=["key_decisions", "action_items", "esg_considerations"]
                    )
                    
                    if summary_result:
                        summary_update = {
                            "summary": {
                                "content": summary_result.get("summary", ""),
                                "chunks": summary_result.get("chunks", []),
                                "summary_type": "comprehensive",
                                "processing_time_seconds": summary_result.get("processing_time", 0.0),
                                "model_used": summary_result.get("model_used", "gpt-3.5-turbo"),
                                "created_at": datetime.utcnow().isoformat(),
                                "updated_at": datetime.utcnow().isoformat()
                            },
                            "summary_status": "completed",
                            "status": "summarized"
                        }
                        
                        await meeting_crud.update_meeting(str(meeting.id), str(current_user["_id"]), summary_update)
                        logger.info(f"Auto-generated summary for meeting {meeting.id}")
                    else:
                        await meeting_crud.update_meeting(str(meeting.id), str(current_user["_id"]), {
                            "summary_status": "failed"
                        })
                        
                except Exception as summary_error:
                    logger.error(f"Auto-summary generation failed for meeting {meeting.id}: {summary_error}")
                    await meeting_crud.update_meeting(str(meeting.id), str(current_user["_id"]), {
                        "summary_status": "failed"
                    })
                    
            else:
                # Transcription failed
                await meeting_crud.update_meeting(str(meeting.id), str(current_user["_id"]), {
                    "transcription_status": "failed",
                    "status": "failed"
                })
                logger.warning(f"Auto-transcription failed for meeting {meeting.id}")
                
        except Exception as transcription_error:
            logger.error(f"Auto-transcription error for meeting {meeting.id}: {transcription_error}")
            await meeting_crud.update_meeting(str(meeting.id), str(current_user["_id"]), {
                "transcription_status": "failed",
                "status": "failed"
            })
        
        # Return meeting response
        return MeetingResponse(
            id=str(meeting.id),
            title=meeting.title,
            description=meeting.description,
            participants=meeting.participants,
            tags=meeting.tags,
            duration_minutes=meeting.duration_minutes,
            meeting_type=meeting.meeting_type,
            user_id=meeting.user_id,
            transcript=meeting.transcript or "",
            summary=meeting.summary,
            status=meeting.status,
            transcription_status=meeting.transcription_status,
            summary_status=meeting.summary_status,
            task_extraction_status=meeting.task_extraction_status,
            metadata=meeting.metadata,
            created_at=meeting.created_at,
            updated_at=meeting.updated_at
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error uploading meeting: {e}")
        # Clean up file if it was saved
        try:
            if 'file_path' in locals():
                os.remove(file_path)
        except:
            pass
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error uploading meeting file"
        )

@router.post("/create", response_model=MeetingResponse)
async def create_meeting(
    meeting_data: MeetingCreate,
    current_user: dict = Depends(require_auth)
):
    """Create a new meeting without file upload (for scheduling or manual entry)"""
    try:
        db = get_database()
        
        # Create meeting record
        meeting = await meeting_crud.create_meeting(meeting_data, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create meeting record"
            )
        
        # Return meeting response
        return MeetingResponse(
            id=str(meeting.id),
            title=meeting.title,
            description=meeting.description,
            participants=meeting.participants,
            tags=meeting.tags,
            duration_minutes=meeting.duration_minutes,
            meeting_type=meeting.meeting_type,
            user_id=str(meeting.user_id),
            transcript=meeting.transcript or "",
            summary=meeting.summary or "",
            status=meeting.status,
            transcription_status=meeting.transcription_status,
            summary_status=meeting.summary_status,
            task_extraction_status=meeting.task_extraction_status,
            metadata=meeting.metadata,
            created_at=meeting.created_at,
            updated_at=meeting.updated_at
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating meeting: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error creating meeting"
        )

@router.post("/{meeting_id}/transcribe")
async def transcribe_meeting(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Transcribe meeting audio to text"""
    try:
        db = get_database()
        
        # Get meeting
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Check if already transcribed
        if meeting.get("transcription_status") == "completed":
            return {
                "message": "Meeting already transcribed",
                "transcript": meeting.get("transcript", "")
            }
        
        # Check if audio file exists
        audio_file_path = meeting.get("audio_file_path")
        if not audio_file_path or not os.path.exists(audio_file_path):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Audio file not found"
            )
        
        # Update status to processing
        await meeting_crud.update_meeting_status(meeting_id, "processing")
        
        # Transcribe audio
        try:
            transcription_result = await whisper_service.transcribe_audio(
                audio_file_path,
                language="auto"
            )
            
            if not transcription_result or not transcription_result.get("text"):
                raise Exception("Transcription failed or returned empty result")
            
            # Update meeting with transcript
            update_data = {
                "transcript": transcription_result["text"],
                "audio_duration": transcription_result.get("duration", 0.0),
                "transcription_status": "completed",
                "status": "transcribed",
                "summary_status": "processing"  # Start summary generation
            }
            
            updated_meeting = await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), update_data)
            if not updated_meeting:
                raise Exception("Failed to update meeting with transcript")
            
            # Trigger automatic summary generation
            try:
                from app.services.openai_service import openai_service
                
                # Generate summary in background
                summary_result = await openai_service.generate_summary(
                    transcription_result["text"],
                    summary_type="comprehensive",
                    focus_areas=["key_decisions", "action_items", "esg_considerations"]
                )
                
                if summary_result:
                    # Update meeting with summary
                    summary_update = {
                        "summary": {
                            "content": summary_result.get("summary", ""),
                            "chunks": summary_result.get("chunks", []),
                            "summary_type": "comprehensive",
                            "processing_time_seconds": summary_result.get("processing_time", 0.0),
                            "model_used": summary_result.get("model_used", "gpt-3.5-turbo"),
                            "created_at": datetime.utcnow().isoformat(),
                            "updated_at": datetime.utcnow().isoformat()
                        },
                        "summary_status": "completed",
                        "status": "summarized"
                    }
                    
                    await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), summary_update)
                    logger.info(f"Summary generated successfully for meeting {meeting_id}")
                else:
                    # Summary generation failed
                    await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), {
                        "summary_status": "failed"
                    })
                    logger.warning(f"Summary generation failed for meeting {meeting_id}")
                    
            except Exception as summary_error:
                logger.error(f"Error generating summary for meeting {meeting_id}: {summary_error}")
                await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), {
                    "summary_status": "failed"
                })
            
            return {
                "message": "Transcription completed successfully. Summary generation in progress.",
                "transcript": transcription_result["text"],
                "duration": transcription_result.get("duration", 0.0),
                "language": transcription_result.get("language", "unknown")
            }
            
        except Exception as e:
            logger.error(f"Transcription error for meeting {meeting_id}: {e}")
            
            # Update status to failed
            await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), {
                "transcription_status": "failed",
                "status": "failed"
            })
            
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Transcription failed: {str(e)}"
            )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in transcribe_meeting: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing transcription request"
        )

@router.get("/", response_model=MeetingListResponse)
async def list_meetings(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    current_user: dict = Depends(require_auth)
):
    """Get list of meetings for current user"""
    try:
        db = get_database()
        
        # Build filters
        filters = {}
        if status:
            filters["status"] = status
        if search:
            filters["search"] = search
        if start_date:
            filters["start_date"] = start_date
        if end_date:
            filters["end_date"] = end_date
        
        # Get meetings
        meetings, total = await meeting_crud.get_meetings_by_user(
            str(current_user["_id"]), 
            skip=skip, 
            limit=limit, 
            status=filters.get("status"),
            search=filters.get("search"),
            start_date=filters.get("start_date"),
            end_date=filters.get("end_date")
        )
        
        # Convert to response format
        meeting_responses = []
        for meeting in meetings:
            meeting_response = MeetingResponse(
                id=str(meeting.id),
                title=meeting.title,
                description=meeting.description,
                participants=meeting.participants,
                tags=meeting.tags,
                duration_minutes=meeting.duration_minutes,
                meeting_type=meeting.meeting_type,
                user_id=meeting.user_id,
                transcript=meeting.transcript or "",
                summary=meeting.summary,
                status=meeting.status,
                transcription_status=meeting.transcription_status,
                summary_status=meeting.summary_status,
                task_extraction_status=meeting.task_extraction_status,
                metadata=meeting.metadata,
                created_at=meeting.created_at,
                updated_at=meeting.updated_at
            )
            meeting_responses.append(meeting_response)
        
        return MeetingListResponse(
            meetings=meeting_responses,
            total=total,
            skip=skip,
            limit=limit
        )
        
    except Exception as e:
        logger.error(f"Error listing meetings: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving meetings"
        )

@router.get("/{meeting_id}", response_model=MeetingResponse)
async def get_meeting(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Get specific meeting by ID"""
    try:
        db = get_database()
        
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        return MeetingResponse(
            id=str(meeting.id),
            title=meeting.title,
            description=meeting.description,
            participants=meeting.participants,
            tags=meeting.tags,
            duration_minutes=meeting.duration_minutes,
            meeting_type=meeting.meeting_type,
            user_id=meeting.user_id,
            transcript=meeting.transcript or "",
            summary=meeting.summary,
            status=meeting.status,
            transcription_status=meeting.transcription_status,
            summary_status=meeting.summary_status,
            task_extraction_status=meeting.task_extraction_status,
            metadata=meeting.metadata,
            created_at=meeting.created_at,
            updated_at=meeting.updated_at
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting meeting {meeting_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving meeting"
        )

@router.put("/{meeting_id}", response_model=MeetingResponse)
async def update_meeting_info(
    meeting_id: str,
    meeting_update: MeetingUpdate,
    current_user: dict = Depends(require_auth)
):
    """Update meeting information"""
    try:
        db = get_database()
        
        # Check if meeting exists and belongs to user
        existing_meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not existing_meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Update meeting
        update_data = meeting_update.dict(exclude_unset=True)
        updated_meeting = await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), update_data)
        
        if not updated_meeting:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update meeting"
            )
        
        return MeetingResponse(
            id=str(updated_meeting.id),
            title=updated_meeting.title,
            description=updated_meeting.description,
            participants=updated_meeting.participants,
            tags=updated_meeting.tags,
            duration_minutes=updated_meeting.duration_minutes,
            meeting_type=updated_meeting.meeting_type,
            user_id=updated_meeting.user_id,
            transcript=updated_meeting.transcript or "",
            summary=updated_meeting.summary,
            status=updated_meeting.status,
            transcription_status=updated_meeting.transcription_status,
            summary_status=updated_meeting.summary_status,
            task_extraction_status=updated_meeting.task_extraction_status,
            metadata=updated_meeting.metadata,
            created_at=updated_meeting.created_at,
            updated_at=updated_meeting.updated_at
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating meeting {meeting_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error updating meeting"
        )

@router.delete("/{meeting_id}")
async def delete_meeting_endpoint(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Delete a meeting"""
    try:
        db = get_database()
        
        # Check if meeting exists and belongs to user
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Delete audio file if it exists
        audio_file_path = meeting.audio_file_path
        if audio_file_path and os.path.exists(audio_file_path):
            try:
                os.remove(audio_file_path)
                logger.info(f"Deleted audio file: {audio_file_path}")
            except Exception as e:
                logger.warning(f"Failed to delete audio file {audio_file_path}: {e}")
        
        # Delete meeting from database
        success = await meeting_crud.delete_meeting(meeting_id, str(current_user["_id"]))
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete meeting"
            )
        
        return {"message": "Meeting deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting meeting {meeting_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error deleting meeting"
        )

@router.get("/{meeting_id}/transcript")
async def get_meeting_transcript(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Get meeting transcript"""
    try:
        db = get_database()
        
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        transcript = meeting.transcript or ""
        if not transcript:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transcript not available. Please transcribe the meeting first."
            )
        
        return {
            "meeting_id": meeting_id,
            "transcript": transcript,
            "transcription_status": meeting.transcription_status or "pending",
            "duration_minutes": meeting.duration_minutes or 0
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting transcript for meeting {meeting_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving transcript"
        )

@router.get("/stats/overview")
async def get_meeting_statistics(
    current_user: dict = Depends(require_auth)
):
    """Get meeting statistics for current user"""
    try:
        db = get_database()
        
        stats = await meeting_crud.get_meeting_stats(str(current_user["_id"]))
        
        return stats
        
    except Exception as e:
        logger.error(f"Error getting meeting stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving meeting statistics"
        )

@router.get("/dashboard/analytics")
async def get_dashboard_analytics(
    current_user: dict = Depends(require_auth)
):
    """Get comprehensive dashboard analytics"""
    try:
        db = get_database()
        user_id = str(current_user["_id"])
        
        # Get today's date
        today = datetime.now().date()
        
        # Meeting statistics
        total_meetings = await db.meetings.count_documents({"user_id": user_id})
        
        meetings_today = await db.meetings.count_documents({
            "user_id": user_id,
            "created_at": {
                "$gte": datetime.combine(today, datetime.min.time()),
                "$lt": datetime.combine(today, datetime.max.time())
            }
        })
        
        completed_meetings = await db.meetings.count_documents({
            "user_id": user_id,
            "status": "completed"
        })
        
        processing_meetings = await db.meetings.count_documents({
            "user_id": user_id,
            "status": "processing"
        })
        
        # Task statistics
        total_tasks = await db.tasks.count_documents({"created_by": current_user.get("email", "")})
        
        pending_tasks = await db.tasks.count_documents({
            "created_by": current_user.get("email", ""),
            "status": "pending"
        })
        
        in_progress_tasks = await db.tasks.count_documents({
            "created_by": current_user.get("email", ""),
            "status": "in_progress"
        })
        
        completed_tasks = await db.tasks.count_documents({
            "created_by": current_user.get("email", ""),
            "status": "completed"
        })
        
        # Recent meetings (last 5)
        recent_meetings_cursor = db.meetings.find(
            {"user_id": user_id}
        ).sort("created_at", -1).limit(5)
        
        recent_meetings = []
        async for meeting in recent_meetings_cursor:
            # Check if summary exists
            summary_exists = await db.summaries.count_documents({"meeting_id": str(meeting["_id"])}) > 0
            
            recent_meetings.append({
                "id": str(meeting["_id"]),
                "title": meeting.get("title", "Untitled Meeting"),
                "date": meeting.get("created_at"),
                "duration": meeting.get("audio_duration", 0),
                "participants": len(meeting.get("participants", [])),
                "status": meeting.get("status", "pending"),
                "hasTranscript": bool(meeting.get("transcript")),
                "hasSummary": summary_exists
            })
        
        # Today's schedule (meetings scheduled for today)
        todays_meetings_cursor = db.meetings.find({
            "user_id": user_id,
            "$or": [
                {
                    "scheduled_time": {
                        "$gte": datetime.combine(today, datetime.min.time()),
                        "$lt": datetime.combine(today, datetime.max.time())
                    }
                },
                {
                    "created_at": {
                        "$gte": datetime.combine(today, datetime.min.time()),
                        "$lt": datetime.combine(today, datetime.max.time())
                    }
                }
            ]
        }).sort("scheduled_time", 1).limit(5)
        
        todays_schedule = []
        async for meeting in todays_meetings_cursor:
            meeting_time = meeting.get("scheduled_time") or meeting.get("created_at")
            todays_schedule.append({
                "id": str(meeting["_id"]),
                "title": meeting.get("title", "Untitled Meeting"),
                "time": meeting_time.strftime("%H:%M") if meeting_time else "TBD",
                "status": meeting.get("status", "pending")
            })
        
        return {
            "meeting_stats": {
                "total_meetings": total_meetings,
                "meetings_today": meetings_today,
                "completed_meetings": completed_meetings,
                "processing_meetings": processing_meetings
            },
            "task_stats": {
                "total_tasks": total_tasks,
                "pending_tasks": pending_tasks,
                "in_progress_tasks": in_progress_tasks,
                "completed_tasks": completed_tasks
            },
            "recent_meetings": recent_meetings,
            "todays_schedule": todays_schedule,
            "analytics": {
                "meeting_completion_rate": (completed_meetings / total_meetings * 100) if total_meetings > 0 else 0,
                "task_completion_rate": (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0,
                "avg_meeting_duration": await _get_avg_meeting_duration(db, user_id)
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting dashboard analytics: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving dashboard analytics"
        )

@router.post("/actions/download-notes/{meeting_id}")
async def download_meeting_notes(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Generate and return downloadable meeting notes"""
    try:
        db = get_database()
        
        # Get meeting
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Get summary if available
        summary = await db.summaries.find_one({"meeting_id": meeting_id})
        
        # Get tasks if available
        tasks_cursor = db.tasks.find({"meeting_id": meeting_id})
        tasks = await tasks_cursor.to_list(length=None)
        
        # Generate notes content
        notes_content = f"""# Meeting Notes: {meeting.title}

**Date:** {meeting.created_at.strftime('%Y-%m-%d %H:%M')}
**Duration:** {meeting.audio_duration or 0:.1f} minutes
**Participants:** {', '.join(meeting.participants or [])}

## Summary
{summary.get('summary', 'No summary available') if summary else 'No summary available'}

## Transcript
{meeting.transcript or 'No transcript available'}

## Action Items
"""
        
        if tasks:
            for i, task in enumerate(tasks, 1):
                notes_content += f"""
{i}. **{task.get('title', 'Untitled Task')}**
   - Assignee: {task.get('assignee', 'Unassigned')}
   - Priority: {task.get('priority', 'Medium')}
   - Status: {task.get('status', 'Pending')}
   - Due Date: {task.get('due_date', 'Not specified')}
"""
        else:
            notes_content += "\nNo action items identified."
        
        return {
            "meeting_id": meeting_id,
            "filename": f"meeting_notes_{meeting_id}_{datetime.now().strftime('%Y%m%d')}.md",
            "content": notes_content,
            "content_type": "text/markdown"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating meeting notes: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error generating meeting notes"
        )

async def _get_avg_meeting_duration(db, user_id: str) -> float:
    """Calculate average meeting duration for user"""
    try:
        pipeline = [
            {"$match": {"user_id": user_id, "audio_duration": {"$exists": True, "$gt": 0}}},
            {"$group": {"_id": None, "avg_duration": {"$avg": "$audio_duration"}}}
        ]
        
        result = await db.meetings.aggregate(pipeline).to_list(length=1)
        return result[0]["avg_duration"] if result else 0.0
        
    except Exception:
        return 0.0