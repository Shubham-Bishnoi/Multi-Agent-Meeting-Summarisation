from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn

app = FastAPI(
    title="Summarize. Assign. Track. API",
    description="Backend API for Meeting Management Platform",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class Meeting(BaseModel):
    id: Optional[int] = None
    title: str
    description: Optional[str] = None
    date: str
    time: str
    participants: List[str]
    status: str = "scheduled"

class Task(BaseModel):
    id: Optional[int] = None
    title: str
    description: Optional[str] = None
    assignee: str
    due_date: str
    status: str = "pending"
    meeting_id: Optional[int] = None

class User(BaseModel):
    id: Optional[int] = None
    name: str
    email: str
    role: str
    company: str

# In-memory storage (replace with database later)
meetings_db = []
tasks_db = []
users_db = []

@app.get("/")
async def root():
    return {"message": "Welcome to Summarize. Assign. Track. API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Meeting endpoints
@app.get("/api/meetings", response_model=List[Meeting])
async def get_meetings():
    return meetings_db

@app.post("/api/meetings", response_model=Meeting)
async def create_meeting(meeting: Meeting):
    meeting.id = len(meetings_db) + 1
    meetings_db.append(meeting)
    return meeting

@app.get("/api/meetings/{meeting_id}", response_model=Meeting)
async def get_meeting(meeting_id: int):
    for meeting in meetings_db:
        if meeting.id == meeting_id:
            return meeting
    raise HTTPException(status_code=404, detail="Meeting not found")

@app.put("/api/meetings/{meeting_id}", response_model=Meeting)
async def update_meeting(meeting_id: int, meeting_update: Meeting):
    for i, meeting in enumerate(meetings_db):
        if meeting.id == meeting_id:
            meeting_update.id = meeting_id
            meetings_db[i] = meeting_update
            return meeting_update
    raise HTTPException(status_code=404, detail="Meeting not found")

@app.delete("/api/meetings/{meeting_id}")
async def delete_meeting(meeting_id: int):
    for i, meeting in enumerate(meetings_db):
        if meeting.id == meeting_id:
            del meetings_db[i]
            return {"message": "Meeting deleted successfully"}
    raise HTTPException(status_code=404, detail="Meeting not found")

# Task endpoints
@app.get("/api/tasks", response_model=List[Task])
async def get_tasks():
    return tasks_db

@app.post("/api/tasks", response_model=Task)
async def create_task(task: Task):
    task.id = len(tasks_db) + 1
    tasks_db.append(task)
    return task

@app.get("/api/tasks/{task_id}", response_model=Task)
async def get_task(task_id: int):
    for task in tasks_db:
        if task.id == task_id:
            return task
    raise HTTPException(status_code=404, detail="Task not found")

@app.put("/api/tasks/{task_id}", response_model=Task)
async def update_task(task_id: int, task_update: Task):
    for i, task in enumerate(tasks_db):
        if task.id == task_id:
            task_update.id = task_id
            tasks_db[i] = task_update
            return task_update
    raise HTTPException(status_code=404, detail="Task not found")

@app.delete("/api/tasks/{task_id}")
async def delete_task(task_id: int):
    for i, task in enumerate(tasks_db):
        if task.id == task_id:
            del tasks_db[i]
            return {"message": "Task deleted successfully"}
    raise HTTPException(status_code=404, detail="Task not found")

# User endpoints
@app.get("/api/users", response_model=List[User])
async def get_users():
    return users_db

@app.post("/api/users", response_model=User)
async def create_user(user: User):
    user.id = len(users_db) + 1
    users_db.append(user)
    return user

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)