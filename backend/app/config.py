from pydantic_settings import BaseSettings
from pydantic import Field
import os
from pathlib import Path

class Settings(BaseSettings):
    # Database
    MONGO_URI: str = Field(default="mongodb://localhost:27017/insightcopilot")
    
    # OpenAI
    OPENAI_API_KEY: str = Field(..., description="OpenAI API key")
    
    # JWT Authentication
    JWT_SECRET_KEY: str = Field(default="your-secret-key-change-in-production")
    JWT_ALGORITHM: str = Field(default="HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=30)
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(default=7)
    
    # CORS
    FRONTEND_ORIGIN: str = Field(default="http://localhost:3000")
    
    # File Upload
    MAX_FILE_SIZE_MB: int = Field(default=100)
    UPLOAD_DIR: str = Field(default="./uploads")
    
    # AI Models
    WHISPER_MODEL: str = Field(default="base")
    CHUNK_SIZE: int = Field(default=1000)
    CHUNK_OVERLAP: int = Field(default=200)
    
    # Task Agent
    MAX_TASKS_PER_MEETING: int = Field(default=20)
    TASK_CONFIDENCE_THRESHOLD: float = Field(default=0.7)
    
    # Environment
    ENVIRONMENT: str = Field(default="development")
    
    # Optional Integrations
    SLACK_BOT_TOKEN: str = Field(default="")
    SLACK_SIGNING_SECRET: str = Field(default="")
    EMAIL_HOST: str = Field(default="")
    EMAIL_PORT: int = Field(default=587)
    EMAIL_USERNAME: str = Field(default="")
    EMAIL_PASSWORD: str = Field(default="")
    EMAIL_FROM: str = Field(default="")
    
    # Google OAuth
    GOOGLE_CLIENT_ID: str = Field(default="")
    GOOGLE_CLIENT_SECRET: str = Field(default="")
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "allow"

# Create settings instance
settings = Settings()

# Ensure upload directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)