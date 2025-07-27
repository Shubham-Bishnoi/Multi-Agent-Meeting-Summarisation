# KPMG Meeting Summary API Specification

## Overview
This document outlines the API endpoints for the KPMG Meeting Summary application, covering meeting management, transcription, summarization, and task extraction workflows.

## Base URL
```
http://localhost:8000/api
```

## Authentication
All endpoints require JWT authentication via Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Core Meeting Workflow

### 1. Meeting Management

#### Start Live Meeting
```http
POST /meetings/start
Content-Type: application/json

{
  "title": "Team Standup",
  "participants": ["user1@example.com", "user2@example.com"],
  "scheduled_time": "2024-01-15T10:00:00Z"
}

Response:
{
  "id": "meeting_123",
  "title": "Team Standup",
  "status": "live",
  "start_time": "2024-01-15T10:00:00Z",
  "participants": [...],
  "live_transcript_url": "/meetings/meeting_123/live-transcript"
}
```

#### Upload Audio for Processing
```http
POST /meetings/upload-audio
Content-Type: multipart/form-data

Form Data:
- audio_file: <audio_file>
- title: "Meeting Title"
- participants: ["email1", "email2"]

Response:
{
  "meeting_id": "meeting_123",
  "status": "processing",
  "estimated_completion": "2024-01-15T10:05:00Z"
}
```

#### Get Meeting Details
```http
GET /meetings/{meeting_id}

Response:
{
  "id": "meeting_123",
  "title": "Team Standup",
  "status": "completed",
  "duration": "30m",
  "participants": [...],
  "transcript_id": "transcript_456",
  "summary_id": "summary_789",
  "created_at": "2024-01-15T10:00:00Z"
}
```

### 2. Transcription

#### Get Live Transcript (WebSocket)
```http
WS /meetings/{meeting_id}/live-transcript

Real-time messages:
{
  "type": "transcript_chunk",
  "speaker": "John Doe",
  "text": "Let's discuss the quarterly results",
  "timestamp": "2024-01-15T10:01:30Z",
  "confidence": 0.95
}
```

#### Get Full Transcript
```http
GET /meetings/{meeting_id}/transcript

Response:
{
  "transcript_id": "transcript_456",
  "meeting_id": "meeting_123",
  "segments": [
    {
      "speaker": "John Doe",
      "text": "Let's start with the quarterly review",
      "start_time": "00:00:15",
      "end_time": "00:00:18",
      "confidence": 0.95
    }
  ],
  "full_text": "Complete transcript..."
}
```

### 3. Summarization

#### Generate Summary from Transcript
```http
POST /meetings/{meeting_id}/summarize
Content-Type: application/json

{
  "summary_type": "detailed", // "brief", "detailed", "executive"
  "include_action_items": true,
  "include_key_decisions": true
}

Response:
{
  "summary_id": "summary_789",
  "status": "processing",
  "estimated_completion": "2024-01-15T10:03:00Z"
}
```

#### Get Meeting Summary
```http
GET /meetings/{meeting_id}/summary

Response:
{
  "summary_id": "summary_789",
  "meeting_id": "meeting_123",
  "summary_type": "detailed",
  "content": {
    "executive_summary": "Brief overview of the meeting...",
    "key_points": [
      "Quarterly revenue increased by 15%",
      "New product launch scheduled for Q2"
    ],
    "decisions_made": [
      "Approved budget for marketing campaign",
      "Decided to hire 2 new developers"
    ],
    "next_steps": [
      "Schedule follow-up meeting",
      "Prepare Q2 budget proposal"
    ]
  },
  "created_at": "2024-01-15T10:03:00Z"
}
```

### 4. Task & Action Item Management

#### Extract Action Items
```http
POST /meetings/{meeting_id}/extract-tasks
Content-Type: application/json

{
  "auto_assign": true,
  "priority_detection": true,
  "due_date_detection": true
}

Response:
{
  "extraction_id": "extract_101",
  "status": "processing",
  "estimated_completion": "2024-01-15T10:02:00Z"
}
```

#### Get Meeting Tasks
```http
GET /meetings/{meeting_id}/tasks

Response:
{
  "tasks": [
    {
      "id": "task_001",
      "title": "Prepare Q2 budget proposal",
      "description": "Create detailed budget breakdown for Q2 initiatives",
      "assignee": "john.doe@company.com",
      "priority": "high",
      "status": "pending",
      "due_date": "2024-01-22T17:00:00Z",
      "source_segment": "We need John to prepare the Q2 budget by next week",
      "confidence": 0.92
    }
  ],
  "total_tasks": 5,
  "auto_assigned": 3,
  "manual_review_needed": 2
}
```

#### Update Task Status
```http
PATCH /tasks/{task_id}
Content-Type: application/json

{
  "status": "in_progress",
  "assignee": "jane.doe@company.com",
  "due_date": "2024-01-25T17:00:00Z",
  "notes": "Started working on this task"
}

Response:
{
  "id": "task_001",
  "status": "in_progress",
  "updated_at": "2024-01-15T10:05:00Z"
}
```

### 5. Dashboard & Analytics

#### Get Dashboard Stats
```http
GET /dashboard/stats

Response:
{
  "meetings_today": 3,
  "pending_tasks": 12,
  "total_meetings": 45,
  "completed_meetings": 38,
  "completion_rate": 84.4,
  "avg_meeting_duration": "32m",
  "total_participants": 156
}
```

#### Get Recent Meetings
```http
GET /meetings?limit=10&sort=recent

Response:
{
  "meetings": [...],
  "total": 45,
  "page": 1,
  "limit": 10
}
```

### 6. Real-time Actions

#### Trigger Live Summarization
```http
POST /meetings/{meeting_id}/actions/summarize-now

Response:
{
  "action_id": "action_123",
  "type": "live_summarization",
  "status": "processing",
  "partial_summary": "Current discussion focuses on..."
}
```

#### Assign Task During Meeting
```http
POST /meetings/{meeting_id}/actions/assign-task
Content-Type: application/json

{
  "task_description": "Follow up with client about contract",
  "assignee": "sales@company.com",
  "priority": "high",
  "due_date": "2024-01-18T17:00:00Z"
}

Response:
{
  "task_id": "task_002",
  "status": "assigned",
  "notification_sent": true
}
```

#### Download Meeting Notes
```http
GET /meetings/{meeting_id}/export
?format=pdf&include=transcript,summary,tasks

Response: Binary PDF file
Content-Type: application/pdf
Content-Disposition: attachment; filename="meeting_123_notes.pdf"
```

### 7. Live Support Chat

#### Send Support Message
```http
POST /chat/support
Content-Type: application/json

{
  "message": "How do I export meeting summaries?",
  "context": "KPMG Meeting Summary support"
}

Response:
{
  "response": "You can export meeting summaries by...",
  "suggestions": [
    "Export all summaries",
    "Export specific meeting",
    "Schedule automatic exports"
  ]
}
```

## Error Responses

All endpoints return consistent error responses:

```http
HTTP 400 Bad Request
{
  "error": "validation_error",
  "message": "Invalid request parameters",
  "details": {
    "field": "title",
    "issue": "Title is required"
  }
}

HTTP 401 Unauthorized
{
  "error": "authentication_required",
  "message": "Valid JWT token required"
}

HTTP 404 Not Found
{
  "error": "resource_not_found",
  "message": "Meeting not found",
  "resource_id": "meeting_123"
}

HTTP 500 Internal Server Error
{
  "error": "internal_error",
  "message": "An unexpected error occurred",
  "request_id": "req_456789"
}
```

## Rate Limits

- General API calls: 1000 requests per hour
- Audio upload: 10 files per hour
- Live transcript: No limit (WebSocket)
- AI operations (summarize/extract): 100 requests per hour

## Webhooks

The system supports webhooks for real-time notifications:

```http
POST /webhooks/configure
Content-Type: application/json

{
  "url": "https://your-app.com/webhooks/kpmg",
  "events": ["meeting.completed", "summary.generated", "task.assigned"],
  "secret": "webhook_secret_key"
}
```

Webhook payload example:
```json
{
  "event": "meeting.completed",
  "data": {
    "meeting_id": "meeting_123",
    "title": "Team Standup",
    "duration": "30m",
    "summary_available": true,
    "tasks_extracted": 5
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```