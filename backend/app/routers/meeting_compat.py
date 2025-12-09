from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from typing import List, Optional, Dict, Any
from datetime import datetime
import os

from app.config import settings
from app.db.database import get_database
from app.db.crud_meetings import meeting_crud
from app.db.crud_tasks import task_crud
from app.routers.auth import require_auth
from app.services.whisper_transcriber import whisper_service

router = APIRouter(prefix="/meeting", tags=["MeetingCompat"])

@router.post("/start")
async def start_meeting(payload: Dict[str, Any], current_user: dict = Depends(require_auth)):
    try:
        db = await get_database()
        title = payload.get("title")
        if not title:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="title is required")
        description = payload.get("description")
        participants = payload.get("participants", [])
        meeting_data = {
            "title": title,
            "description": description,
            "status": "live",
            "user_id": str(current_user["_id"]),
            "participants": participants,
            "start_time": datetime.utcnow(),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "transcription_status": "pending",
            "summary_status": "pending",
            "task_extraction_status": "pending",
            "metadata": {}
        }
        result = await db.meetings.insert_one(meeting_data)
        meeting_id = str(result.inserted_id)
        return {"meeting_id": meeting_id, "status": "live"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/upload-audio")
async def upload_audio(meeting_id: str, file: UploadFile = File(...), current_user: dict = Depends(require_auth)):
    try:
        db = await get_database()
        upload_dir = settings.UPLOAD_DIR
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, f"{meeting_id}_{int(datetime.utcnow().timestamp())}_{file.filename}")
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
        result = await whisper_service.transcribe_audio(file_path, language="auto")
        await meeting_crud.update_meeting_status(
            meeting_id,
            status="transcribed",
            transcription_status="completed",
            transcript=result.get("text", "")
        )
        return {
            "meeting_id": meeting_id,
            "transcript": result.get("text", ""),
            "metadata": {
                "processing_time": result.get("processing_time"),
                "model_used": result.get("model_used"),
                "file_size_mb": result.get("file_size_mb"),
                "audio_duration": result.get("audio_duration")
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/transcript/{meeting_id}")
async def get_transcript(meeting_id: str, current_user: dict = Depends(require_auth)):
    try:
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
        return {"meeting_id": meeting_id, "transcript": meeting.transcript or ""}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/summary/{meeting_id}")
async def get_summary(meeting_id: str, current_user: dict = Depends(require_auth)):
    try:
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
        return {"meeting_id": meeting_id, "summary": (meeting.summary or {}).get("content", ""), "status": meeting.summary_status}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/tasks/{meeting_id}")
async def get_tasks(meeting_id: str, current_user: dict = Depends(require_auth)):
    try:
        tasks = await task_crud.get_tasks_by_meeting(meeting_id, str(current_user["_id"]))
        items = []
        for t in tasks:
            items.append({
                "task": t.title,
                "assigned_to": t.assignee,
                "due_date": t.due_date.isoformat() if t.due_date else None,
                "priority": t.priority,
                "status": t.status,
            })
        return {"meeting_id": meeting_id, "tasks": items}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/participants/{meeting_id}")
async def get_participants(meeting_id: str, current_user: dict = Depends(require_auth)):
    try:
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
        return {"meeting_id": meeting_id, "participants": meeting.participants}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/participants/{meeting_id}")
async def add_participants(meeting_id: str, payload: Dict[str, Any], current_user: dict = Depends(require_auth)):
    try:
        meeting = await meeting_crud.get_meeting_by_id(meeting_id, str(current_user["_id"]))
        if not meeting:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
        incoming = payload.get("participants")
        if isinstance(incoming, list):
            new_participants = incoming
        elif isinstance(incoming, str):
            new_participants = [incoming]
        else:
            new_participants = []
        merged = list({*(meeting.participants or []), *new_participants})
        updated = await meeting_crud.update_meeting(meeting_id, str(current_user["_id"]), {"participants": merged})
        if not updated:
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to update participants")
        return {"meeting_id": meeting_id, "participants": merged}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

