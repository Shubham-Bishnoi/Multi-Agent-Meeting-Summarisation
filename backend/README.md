# Backend - Summarize. Assign. Track.

FastAPI backend for the Meeting Management Platform.

## Features

- **Meeting Management**: Create, read, update, and delete meetings
- **Task Management**: Assign and track tasks from meetings
- **User Management**: Handle user profiles and team members
- **RESTful API**: Clean and documented API endpoints
- **CORS Support**: Configured for frontend integration

## Tech Stack

- **FastAPI**: Modern, fast web framework for building APIs
- **Uvicorn**: ASGI server for running the application
- **Pydantic**: Data validation using Python type annotations
- **SQLAlchemy**: SQL toolkit and ORM (ready for database integration)
- **PostgreSQL**: Database support (via psycopg2-binary)
- **Python-JOSE**: JWT token handling for authentication
- **Passlib**: Password hashing utilities

## Getting Started

### Prerequisites

- Python 3.8+
- Virtual environment (venv)

### Installation

1. **Activate the virtual environment**:
   ```bash
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the development server**:
   ```bash
   python main.py
   ```
   
   Or using uvicorn directly:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

4. **Access the API**:
   - API: http://localhost:8000
   - Interactive API docs: http://localhost:8000/docs
   - Alternative docs: http://localhost:8000/redoc

## API Endpoints

### Health Check
- `GET /` - Welcome message
- `GET /health` - Health check endpoint

### Meetings
- `GET /api/meetings` - Get all meetings
- `POST /api/meetings` - Create a new meeting
- `GET /api/meetings/{meeting_id}` - Get a specific meeting
- `PUT /api/meetings/{meeting_id}` - Update a meeting
- `DELETE /api/meetings/{meeting_id}` - Delete a meeting

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `GET /api/tasks/{task_id}` - Get a specific task
- `PUT /api/tasks/{task_id}` - Update a task
- `DELETE /api/tasks/{task_id}` - Delete a task

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user

## Data Models

### Meeting
```json
{
  "id": 1,
  "title": "Weekly Standup",
  "description": "Team sync meeting",
  "date": "2024-01-15",
  "time": "10:00",
  "participants": ["Shubham Bishnoi", "Ankit Sharma"],
  "status": "scheduled"
}
```

### Task
```json
{
  "id": 1,
  "title": "Update documentation",
  "description": "Update API documentation",
  "assignee": "Shubham Bishnoi",
  "due_date": "2024-01-20",
  "status": "pending",
  "meeting_id": 1
}
```

### User
```json
{
  "id": 1,
  "name": "Shubham Bishnoi",
  "email": "shubham@kpmg.com",
  "role": "AI Research Engineer",
  "company": "KPMG"
}
```

## Development

### Project Structure
```
backend/
├── main.py              # Main FastAPI application
├── requirements.txt     # Python dependencies
├── venv/               # Virtual environment
└── README.md           # This file
```

### Next Steps

1. **Database Integration**: Replace in-memory storage with PostgreSQL
2. **Authentication**: Implement JWT-based authentication
3. **File Upload**: Add support for meeting recordings and documents
4. **Real-time Features**: WebSocket support for live meetings
5. **AI Integration**: Add meeting summarization and task extraction
6. **Testing**: Add unit and integration tests
7. **Deployment**: Docker containerization and cloud deployment

## Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost/dbname

# Security
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

## Contributing

1. Follow PEP 8 style guidelines
2. Add type hints to all functions
3. Write docstrings for complex functions
4. Test your changes before committing

## Team

- **Shubham Bishnoi** - AI Research Engineer
- **Ankit Sharma** - Team Member
- **Gayathri Nair** - Team Member
- **Sashawat Kumar** - Team Member
- **Yogitha Reddy** - Team Member

## License

This project is part of KPMG AI Research initiative.