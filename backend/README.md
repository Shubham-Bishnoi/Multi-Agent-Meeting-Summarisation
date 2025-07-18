# InsightCopilot Backend

AI-powered meeting transcription, summarization, and task extraction API built with FastAPI.

## Features

- 🎙️ **Meeting Transcription**: Upload audio files and get AI-powered transcriptions using OpenAI Whisper
- 📝 **Smart Summarization**: Generate intelligent summaries using LlamaIndex with chunking and sentiment analysis
- ✅ **Task Extraction**: Automatically extract action items and tasks using LangGraph agents
- 👥 **User Management**: JWT-based authentication with Google OAuth support
- 📊 **Dashboard**: Meeting management with filtering, search, and statistics
- 🔗 **Integrations**: Ready for Slack, email, and other third-party integrations

## Tech Stack

- **FastAPI** + Uvicorn for high-performance API
- **MongoDB** for data storage
- **OpenAI Whisper** for speech-to-text transcription
- **LlamaIndex** for document chunking and summarization
- **LangGraph** for AI agent workflows
- **JWT** for authentication
- **Pydantic** for data validation

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                  # FastAPI application entry point
│   ├── config.py                # Configuration and environment variables
│   ├── routers/                 # API route handlers
│   │   ├── __init__.py
│   │   ├── auth.py              # Authentication endpoints
│   │   ├── meetings.py          # Meeting management endpoints
│   │   ├── summary.py           # Summarization endpoints
│   │   └── tasks.py             # Task management endpoints
│   ├── services/                # Business logic services
│   │   ├── __init__.py
│   │   ├── auth_service.py       # Authentication utilities
│   │   ├── summarizer.py        # LlamaIndex summarization
│   │   ├── task_agent.py        # LangGraph task extraction
│   │   └── whisper_transcriber.py # Audio transcription
│   ├── models/                  # Pydantic data models
│   │   ├── __init__.py
│   │   ├── meeting.py           # Meeting schemas
│   │   ├── summary.py           # Summary schemas
│   │   ├── task.py              # Task schemas
│   │   └── user.py              # User schemas
│   └── db/                      # Database operations
│       ├── __init__.py
│       ├── database.py          # MongoDB connection
│       ├── crud_meetings.py     # Meeting CRUD operations
│       ├── crud_tasks.py        # Task CRUD operations
│       └── crud_users.py        # User CRUD operations
├── requirements.txt             # Python dependencies
├── .env.example                 # Environment variables template
└── README.md                    # This file
```

## Installation

### Prerequisites

- Python 3.10+
- MongoDB (local or cloud)
- OpenAI API key
- FFmpeg (for audio processing)

### Setup

1. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Install FFmpeg** (required for audio processing)
   ```bash
   # macOS
   brew install ffmpeg
   
   # Ubuntu/Debian
   sudo apt update && sudo apt install ffmpeg
   
   # Windows
   # Download from https://ffmpeg.org/download.html
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   # Database
   MONGO_URI=mongodb://localhost:27017/insightcopilot
   
   # OpenAI
   OPENAI_API_KEY=your_openai_api_key_here
   
   # JWT Authentication
   JWT_SECRET_KEY=your_super_secret_jwt_key_here
   JWT_ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   REFRESH_TOKEN_EXPIRE_DAYS=7
   
   # CORS
   FRONTEND_ORIGIN=http://localhost:3000
   
   # File Upload
   MAX_FILE_SIZE_MB=100
   UPLOAD_DIR=./uploads
   
   # AI Models
   WHISPER_MODEL=base
   CHUNK_SIZE=1000
   CHUNK_OVERLAP=200
   
   # Task Agent
   MAX_TASKS_PER_MEETING=20
   TASK_CONFIDENCE_THRESHOLD=0.7
   
   # Environment
   ENVIRONMENT=development
   ```

5. **Start MongoDB** (if running locally)
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community
   
   # Ubuntu/Debian
   sudo systemctl start mongod
   
   # Windows
   net start MongoDB
   ```

## Running the Application

### Development Mode

```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Production Mode

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

The API will be available at:
- **API**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Meetings
- `POST /api/meetings/upload` - Upload meeting audio
- `POST /api/meetings/{meeting_id}/transcribe` - Start transcription
- `GET /api/meetings` - List meetings with filters
- `GET /api/meetings/{meeting_id}` - Get meeting details
- `PUT /api/meetings/{meeting_id}` - Update meeting
- `DELETE /api/meetings/{meeting_id}` - Delete meeting

### Summaries
- `POST /api/summary/generate/{meeting_id}` - Generate summary
- `GET /api/summary/{meeting_id}` - Get meeting summary
- `PUT /api/summary/{meeting_id}` - Update summary
- `DELETE /api/summary/{meeting_id}` - Delete summary

### Tasks
- `POST /api/tasks/extract/{meeting_id}` - Extract tasks from meeting
- `GET /api/tasks` - List tasks with filters
- `GET /api/tasks/{task_id}` - Get task details
- `PUT /api/tasks/{task_id}` - Update task
- `PATCH /api/tasks/{task_id}/status` - Update task status
- `PATCH /api/tasks/{task_id}/assign` - Assign task
- `DELETE /api/tasks/{task_id}` - Delete task

## Usage Examples

### 1. Upload and Process Meeting

```python
import requests
import json

# 1. Login
login_response = requests.post(
    "http://localhost:8000/api/auth/login",
    json={"email": "user@example.com", "password": "password"}
)
token = login_response.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

# 2. Upload meeting audio
with open("meeting.mp3", "rb") as f:
    files = {"file": f}
    data = {"title": "Team Standup", "participants": ["Alice", "Bob"]}
    upload_response = requests.post(
        "http://localhost:8000/api/meetings/upload",
        files=files,
        data=data,
        headers=headers
    )
meeting_id = upload_response.json()["id"]

# 3. Start transcription
transcribe_response = requests.post(
    f"http://localhost:8000/api/meetings/{meeting_id}/transcribe",
    headers=headers
)

# 4. Generate summary
summary_response = requests.post(
    f"http://localhost:8000/api/summary/generate/{meeting_id}",
    json={"summary_type": "executive"},
    headers=headers
)

# 5. Extract tasks
tasks_response = requests.post(
    f"http://localhost:8000/api/tasks/extract/{meeting_id}",
    headers=headers
)

print(f"Meeting processed: {meeting_id}")
print(f"Tasks extracted: {len(tasks_response.json())}")
```

### 2. Frontend Integration

```javascript
// React/JavaScript example
const API_BASE = 'http://localhost:8000/api';

// Upload meeting
const uploadMeeting = async (audioFile, title, participants) => {
  const formData = new FormData();
  formData.append('file', audioFile);
  formData.append('title', title);
  formData.append('participants', JSON.stringify(participants));
  
  const response = await fetch(`${API_BASE}/meetings/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  
  return response.json();
};

// Get meetings list
const getMeetings = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/meetings?${params}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  return response.json();
};
```

## Configuration

### Environment Variables

See `.env.example` for all available configuration options.

### AI Model Configuration

- **Whisper Model**: Choose from `tiny`, `base`, `small`, `medium`, `large`
- **Chunk Size**: Text chunk size for summarization (default: 1000)
- **Confidence Threshold**: Minimum confidence for extracted tasks (default: 0.7)

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check MongoDB is running
   - Verify connection string in `.env`
   - Check network connectivity

2. **OpenAI API Errors**
   - Verify API key is valid
   - Check API quota and billing
   - Monitor rate limits

3. **Audio Processing Issues**
   - Ensure FFmpeg is installed
   - Check audio file format support
   - Verify file size limits

4. **Import Errors**
   - Ensure all dependencies are installed
   - Check Python version compatibility
   - Verify virtual environment is activated

## Development

### Running Tests

```bash
pytest tests/
```

### Code Formatting

```bash
black app/
isort app/
```



## License

This project is part of KPMG AI Research initiative.