from fastapi import APIRouter, HTTPException, Depends, WebSocket, WebSocketDisconnect, status
from fastapi.responses import StreamingResponse
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import json
import asyncio
from pydantic import BaseModel, EmailStr

from app.routers.auth import get_current_user, require_auth
from app.db.database import get_database
from ..models.meeting import Meeting
from ..services.transcription_service import TranscriptionService
from ..services.summarization_service import SummarizationService
from ..services.task_extraction_service import TaskExtractionService

router = APIRouter(tags=["live-meeting"])

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket, meeting_id: str):
        await websocket.accept()
        if meeting_id not in self.active_connections:
            self.active_connections[meeting_id] = []
        self.active_connections[meeting_id].append(websocket)
    
    def disconnect(self, websocket: WebSocket, meeting_id: str):
        if meeting_id in self.active_connections:
            self.active_connections[meeting_id].remove(websocket)
            if not self.active_connections[meeting_id]:
                del self.active_connections[meeting_id]
    
    async def send_to_meeting(self, message: dict, meeting_id: str):
        if meeting_id in self.active_connections:
            for connection in self.active_connections[meeting_id]:
                try:
                    await connection.send_text(json.dumps(message))
                except:
                    # Remove dead connections
                    self.active_connections[meeting_id].remove(connection)

manager = ConnectionManager()

# Request/Response Models
class StartMeetingRequest(BaseModel):
    title: str
    participants: List[EmailStr] = []
    scheduled_time: Optional[datetime] = None
    description: Optional[str] = None

class LiveTranscriptChunk(BaseModel):
    speaker: str
    text: str
    timestamp: datetime
    confidence: float
    start_time: str
    end_time: str

class LiveSummarizationRequest(BaseModel):
    meeting_id: str
    summary_type: str = "brief"  # brief, detailed, executive

class AssignTaskRequest(BaseModel):
    task_description: str
    assignee: EmailStr
    priority: str = "medium"  # low, medium, high
    due_date: Optional[datetime] = None

# Live Meeting Endpoints
@router.post("/meetings/start")
async def start_live_meeting(
    request: StartMeetingRequest,
    current_user = Depends(require_auth),
    db = Depends(get_database)
):
    """Start a new live meeting session"""
    try:
        # Create new meeting record
        meeting_data = {
            "title": request.title,
            "description": request.description,
            "status": "live",
            "user_id": str(current_user["_id"]),
            "participants": request.participants,
            "start_time": datetime.utcnow(),
            "scheduled_time": request.scheduled_time,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = await db.meetings.insert_one(meeting_data)
        meeting_id = str(result.inserted_id)
        
        # Initialize live transcript collection
        await db.live_transcripts.create_index([("meeting_id", 1), ("timestamp", 1)])
        
        return {
            "id": meeting_id,
            "title": request.title,
            "status": "live",
            "start_time": meeting_data["start_time"],
            "participants": request.participants,
            "live_transcript_url": f"/api/meetings/{meeting_id}/live-transcript",
            "websocket_url": f"ws://localhost:8000/api/live-meeting/meetings/{meeting_id}/live-transcript"
        }
        
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to start meeting: {str(e)}")

@router.websocket("/meetings/{meeting_id}/live-transcript")
async def live_transcript_websocket(
    websocket: WebSocket,
    meeting_id: str,
    db = Depends(get_database)
):
    """WebSocket endpoint for live transcript streaming"""
    await manager.connect(websocket, meeting_id)
    
    try:
        # Verify meeting exists and is live
        meeting = await db.meetings.find_one({"_id": meeting_id})
        if not meeting or meeting.get("status") != "live":
            await websocket.close(code=4004, reason="Meeting not found or not live")
            return
        
        while True:
            # Receive audio chunks or transcript data from client
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("type") == "audio_chunk":
                # Process audio chunk for transcription
                # This would integrate with your speech-to-text service
                transcript_chunk = await process_audio_chunk(
                    message.get("audio_data"),
                    meeting_id
                )
                
                if transcript_chunk:
                    # Store in database
                    await db.live_transcripts.insert_one({
                        "meeting_id": meeting_id,
                        "speaker": transcript_chunk["speaker"],
                        "text": transcript_chunk["text"],
                        "timestamp": datetime.utcnow(),
                        "confidence": transcript_chunk["confidence"],
                        "start_time": transcript_chunk["start_time"],
                        "end_time": transcript_chunk["end_time"]
                    })
                    
                    # Broadcast to all connected clients
                    await manager.send_to_meeting({
                        "type": "transcript_chunk",
                        "data": transcript_chunk
                    }, meeting_id)
            
            elif message.get("type") == "manual_transcript":
                # Handle manually entered transcript
                transcript_data = message.get("data")
                
                await db.live_transcripts.insert_one({
                    "meeting_id": meeting_id,
                    "speaker": transcript_data.get("speaker", "Unknown"),
                    "text": transcript_data.get("text"),
                    "timestamp": datetime.utcnow(),
                    "confidence": 1.0,
                    "manual_entry": True
                })
                
                # Broadcast to all connected clients
                await manager.send_to_meeting({
                    "type": "transcript_chunk",
                    "data": transcript_data
                }, meeting_id)
                
    except WebSocketDisconnect:
        manager.disconnect(websocket, meeting_id)
    except Exception as e:
        print(f"WebSocket error: {e}")
        await websocket.close(code=1011, reason="Internal error")

@router.post("/meetings/{meeting_id}/actions/summarize-now")
async def live_summarization(
    meeting_id: str,
    request: LiveSummarizationRequest,
    current_user = Depends(require_auth),
    db = Depends(get_database)
):
    """Generate live summary of ongoing meeting"""
    try:
        # Get current transcript segments
        transcript_segments = await db.live_transcripts.find({
            "meeting_id": meeting_id
        }).sort("timestamp", 1).to_list(length=None)
        
        if not transcript_segments:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No transcript data found")
        
        # Combine transcript segments
        full_transcript = " ".join([segment["text"] for segment in transcript_segments])
        
        # Generate live summary
        summarization_service = SummarizationService()
        partial_summary = await summarization_service.generate_live_summary(
            full_transcript,
            summary_type=request.summary_type
        )
        
        # Broadcast summary to connected clients
        await manager.send_to_meeting({
            "type": "live_summary",
            "data": {
                "summary": partial_summary,
                "timestamp": datetime.utcnow().isoformat(),
                "type": request.summary_type
            }
        }, meeting_id)
        
        return {
            "action_id": f"summary_{meeting_id}_{int(datetime.utcnow().timestamp())}",
            "type": "live_summarization",
            "status": "completed",
            "partial_summary": partial_summary
        }
        
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to generate live summary: {str(e)}")

@router.post("/meetings/{meeting_id}/actions/assign-task")
async def assign_task_during_meeting(
    meeting_id: str,
    request: AssignTaskRequest,
    current_user = Depends(require_auth),
    db = Depends(get_database)
):
    """Assign a task during live meeting"""
    try:
        # Create task record
        task_data = {
            "title": request.task_description,
            "description": request.task_description,
            "meeting_id": meeting_id,
            "assignee": request.assignee,
            "priority": request.priority,
            "status": "pending",
            "due_date": request.due_date or (datetime.utcnow() + timedelta(days=7)),
            "created_by": current_user["email"],
            "created_at": datetime.utcnow(),
            "source": "live_assignment"
        }
        
        result = await db.tasks.insert_one(task_data)
        task_id = str(result.inserted_id)
        
        # Broadcast task assignment to connected clients
        await manager.send_to_meeting({
            "type": "task_assigned",
            "data": {
                "task_id": task_id,
                "title": request.task_description,
                "assignee": request.assignee,
                "priority": request.priority,
                "due_date": task_data["due_date"].isoformat()
            }
        }, meeting_id)
        
        return {
            "task_id": task_id,
            "status": "assigned",
            "notification_sent": True
        }
        
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to assign task: {str(e)}")

@router.post("/meetings/{meeting_id}/end")
async def end_live_meeting(
    meeting_id: str,
    current_user = Depends(require_auth),
    db = Depends(get_database)
):
    """End live meeting and trigger final processing"""
    try:
        # Update meeting status
        await db.meetings.update_one(
            {"_id": meeting_id},
            {
                "$set": {
                    "status": "processing",
                    "end_time": datetime.utcnow(),
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        # Get all transcript segments
        transcript_segments = await db.live_transcripts.find({
            "meeting_id": meeting_id
        }).sort("timestamp", 1).to_list(length=None)
        
        # Create final transcript
        if transcript_segments:
            full_transcript = {
                "meeting_id": meeting_id,
                "segments": transcript_segments,
                "full_text": " ".join([segment["text"] for segment in transcript_segments]),
                "created_at": datetime.utcnow()
            }
            
            transcript_result = await db.transcripts.insert_one(full_transcript)
            transcript_id = str(transcript_result.inserted_id)
            
            # Update meeting with transcript ID
            await db.meetings.update_one(
                {"_id": meeting_id},
                {"$set": {"transcript_id": transcript_id}}
            )
        
        # Trigger background processing for summary and task extraction
        asyncio.create_task(process_meeting_completion(meeting_id, db))
        
        # Notify all connected clients
        await manager.send_to_meeting({
            "type": "meeting_ended",
            "data": {
                "meeting_id": meeting_id,
                "end_time": datetime.utcnow().isoformat(),
                "status": "processing"
            }
        }, meeting_id)
        
        return {
            "meeting_id": meeting_id,
            "status": "ended",
            "processing_started": True,
            "estimated_completion": (datetime.utcnow() + timedelta(minutes=5)).isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to end meeting: {str(e)}")

# Helper Functions
async def process_audio_chunk(audio_data: str, meeting_id: str) -> Optional[dict]:
    """Process audio chunk and return transcript data"""
    try:
        # This would integrate with your speech-to-text service
        # For now, return mock data
        transcription_service = TranscriptionService()
        result = await transcription_service.transcribe_audio_chunk(audio_data)
        return result
    except Exception as e:
        print(f"Audio processing error: {e}")
        return None

async def process_meeting_completion(meeting_id: str, db):
    """Background task to process meeting completion"""
    try:
        # Generate final summary
        summarization_service = SummarizationService()
        summary = await summarization_service.generate_meeting_summary(meeting_id)
        
        if summary:
            summary_result = await db.summaries.insert_one(summary)
            summary_id = str(summary_result.inserted_id)
            
            await db.meetings.update_one(
                {"_id": meeting_id},
                {"$set": {"summary_id": summary_id}}
            )
        
        # Extract tasks
        task_service = TaskExtractionService()
        tasks = await task_service.extract_tasks_from_meeting(meeting_id)
        
        if tasks:
            await db.tasks.insert_many(tasks)
        
        # Update meeting status to completed
        await db.meetings.update_one(
            {"_id": meeting_id},
            {
                "$set": {
                    "status": "completed",
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
    except Exception as e:
        print(f"Meeting completion processing error: {e}")
        # Update meeting status to error
        await db.meetings.update_one(
            {"_id": meeting_id},
            {
                "$set": {
                    "status": "error",
                    "error_message": str(e),
                    "updated_at": datetime.utcnow()
                }
            }
        )

@router.get("/meetings/{meeting_id}/live-status")
async def get_live_meeting_status(
    meeting_id: str,
    current_user = Depends(require_auth),
    db = Depends(get_database)
):
    """Get current status of live meeting"""
    try:
        meeting = await db.meetings.find_one({"_id": meeting_id})
        if not meeting:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")
        
        # Get transcript count
        transcript_count = await db.live_transcripts.count_documents({"meeting_id": meeting_id})
        
        # Get connected participants
        connected_count = len(manager.active_connections.get(meeting_id, []))
        
        return {
            "meeting_id": meeting_id,
            "status": meeting.get("status"),
            "start_time": meeting.get("start_time"),
            "duration_minutes": int((datetime.utcnow() - meeting.get("start_time", datetime.utcnow())).total_seconds() / 60),
            "transcript_segments": transcript_count,
            "connected_participants": connected_count,
            "participants": meeting.get("participants", [])
        }
        
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to get meeting status: {str(e)}")