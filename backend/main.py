from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging
import uvicorn

from app.config import settings
from app.db.database import connect_to_mongo, close_mongo_connection, create_indexes
from app.routers import auth, meetings, summary, tasks, chat, live_meeting
from app.routers import meeting_compat

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    logger.info("Starting KPMG AI API...")
    try:
        await connect_to_mongo()
        await create_indexes()
        logger.info("Database connected and indexes created")
    except Exception as e:
        logger.error(f"Failed to connect to database: {e}")
        raise
    
    yield
    
    # Shutdown
    logger.info("Shutting down KPMG AI API...")
    await close_mongo_connection()
    logger.info("Database connection closed")

app = FastAPI(
    title="KPMG AI API",
    description="AI-powered meeting transcription, summarization, and task extraction",
    version="1.0.0",
    lifespan=lifespan
)

# Security middleware
if settings.ENVIRONMENT == "production":
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=[settings.FRONTEND_ORIGIN.replace("http://", "").replace("https://", "")]
    )

# CORS middleware
allowed_origins = [
    "http://localhost:3000",  # Default React dev server
    "http://localhost:8081",  # Current frontend port
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8081"
]
if settings.FRONTEND_ORIGIN:
    allowed_origins.append(settings.FRONTEND_ORIGIN)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Global exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(meetings.router, prefix="/api")
app.include_router(summary.router, prefix="/api")
app.include_router(tasks.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(live_meeting.router, prefix="/api/live-meeting")
app.include_router(meeting_compat.router, prefix="/api")

# Root endpoints
@app.get("/")
async def root():
    return {
        "message": "KPMG AI API is running",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "KPMG AI API",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True if settings.ENVIRONMENT == "development" else False,
        log_level="info"
    )
