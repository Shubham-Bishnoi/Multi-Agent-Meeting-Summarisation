from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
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
from app.db.crud_meetings import (
    create_meeting, get_meeting_by_id, get_meetings_by_user,
    update_meeting, delete_meeting, update_meeting_status,
    get_meeting_stats
)
from app.db.database import get_database
from app.routers.auth import require_auth
from app.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/meetings", tags=["Meetings"])

# Ensure upload directory exists
os.makedirs(settings.upload_dir, exist_ok=True)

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
        
        if file_size > settings.max_file_size:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File size exceeds maximum allowed size of {settings.max_file_size / (1024*1024):.1f}MB"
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
        file_path = os.path.join(settings.upload_dir, filename)
        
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
        
        meeting = await create_meeting(db, meeting_data, str(current_user["_id"]))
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
        await update_meeting_status(db, str(meeting["_id"]), "processing")
        
        # Return meeting response
        return MeetingResponse(
            id=str(meeting["_id"]),
            title=meeting["title"],
            description=meeting["description"],
            participants=meeting["participants"],
            status=meeting["status"],
            transcript=meeting.get("transcript", ""),
            audio_duration=meeting.get("audio_duration", 0.0),
            audio_file_size=meeting.get("audio_file_size", 0),
            transcription_status=meeting.get("transcription_status", "pending"),
            summary_status=meeting.get("summary_status", "pending"),
            task_extraction_status=meeting.get("task_extraction_status", "pending"),
            created_at=meeting["created_at"],
            updated_at=meeting["updated_at"]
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

@router.post("/{meeting_id}/transcribe")
async def transcribe_meeting(
    meeting_id: str,
    current_user: dict = Depends(require_auth)
):
    """Transcribe meeting audio to text"""
    try:
        db = get_database()
        
        # Get meeting
        meeting = await get_meeting_by_id(db, meeting_id, str(current_user["_id"]))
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
        await update_meeting_status(db, meeting_id, "processing")
        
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
                "status": "transcribed"
            }
            
            updated_meeting = await update_meeting(db, meeting_id, update_data)
            if not updated_meeting:
                raise Exception("Failed to update meeting with transcript")
            
            return {
                "message": "Transcription completed successfully",
                "transcript": transcription_result["text"],
                "duration": transcription_result.get("duration", 0.0),
                "language": transcription_result.get("language", "unknown")
            }
            
        except Exception as e:
            logger.error(f"Transcription error for meeting {meeting_id}: {e}")
            
            # Update status to failed
            await update_meeting(db, meeting_id, {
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
        meetings, total = await get_meetings_by_user(
            db, 
            str(current_user["_id"]), 
            skip=skip, 
            limit=limit, 
            filters=filters
        )
        
        # Convert to response format
        meeting_responses = []
        for meeting in meetings:
            meeting_response = MeetingResponse(
                id=str(meeting["_id"]),
                title=meeting["title"],
                description=meeting["description"],
                participants=meeting["participants"],
                status=meeting["status"],
                transcript=meeting.get("transcript", ""),
                audio_duration=meeting.get("audio_duration", 0.0),
                audio_file_size=meeting.get("audio_file_size", 0),
                transcription_status=meeting.get("transcription_status", "pending"),
                summary_status=meeting.get("summary_status", "pending"),
                task_extraction_status=meeting.get("task_extraction_status", "pending"),
                created_at=meeting["created_at"],
                updated_at=meeting["updated_at"]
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
        
        meeting = await get_meeting_by_id(db, meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        return MeetingResponse(
            id=str(meeting["_id"]),
            title=meeting["title"],
            description=meeting["description"],
            participants=meeting["participants"],
            status=meeting["status"],
            transcript=meeting.get("transcript", ""),
            audio_duration=meeting.get("audio_duration", 0.0),
            audio_file_size=meeting.get("audio_file_size", 0),
            transcription_status=meeting.get("transcription_status", "pending"),
            summary_status=meeting.get("summary_status", "pending"),
            task_extraction_status=meeting.get("task_extraction_status", "pending"),
            created_at=meeting["created_at"],
            updated_at=meeting["updated_at"]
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
        existing_meeting = await get_meeting_by_id(db, meeting_id, str(current_user["_id"]))
        if not existing_meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Update meeting
        update_data = meeting_update.dict(exclude_unset=True)
        updated_meeting = await update_meeting(db, meeting_id, update_data)
        
        if not updated_meeting:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update meeting"
            )
        
        return MeetingResponse(
            id=str(updated_meeting["_id"]),
            title=updated_meeting["title"],
            description=updated_meeting["description"],
            participants=updated_meeting["participants"],
            status=updated_meeting["status"],
            transcript=updated_meeting.get("transcript", ""),
            audio_duration=updated_meeting.get("audio_duration", 0.0),
            audio_file_size=updated_meeting.get("audio_file_size", 0),
            transcription_status=updated_meeting.get("transcription_status", "pending"),
            summary_status=updated_meeting.get("summary_status", "pending"),
            task_extraction_status=updated_meeting.get("task_extraction_status", "pending"),
            created_at=updated_meeting["created_at"],
            updated_at=updated_meeting["updated_at"]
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
        meeting = await get_meeting_by_id(db, meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        # Delete audio file if it exists
        audio_file_path = meeting.get("audio_file_path")
        if audio_file_path and os.path.exists(audio_file_path):
            try:
                os.remove(audio_file_path)
                logger.info(f"Deleted audio file: {audio_file_path}")
            except Exception as e:
                logger.warning(f"Failed to delete audio file {audio_file_path}: {e}")
        
        # Delete meeting from database
        success = await delete_meeting(db, meeting_id)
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
        
        meeting = await get_meeting_by_id(db, meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Meeting not found"
            )
        
        transcript = meeting.get("transcript", "")
        if not transcript:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transcript not available. Please transcribe the meeting first."
            )
        
        return {
            "meeting_id": meeting_id,
            "transcript": transcript,
            "transcription_status": meeting.get("transcription_status", "pending"),
            "audio_duration": meeting.get("audio_duration", 0.0)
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
        
        stats = await get_meeting_stats(db, str(current_user["_id"]))
        
        return stats
        
    except Exception as e:
        logger.error(f"Error getting meeting stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving meeting statistics"
        )