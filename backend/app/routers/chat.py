from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import List, Dict, Any
from datetime import datetime
from openai import OpenAI
from app.config import settings
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["chat"])

# Initialize OpenAI client
client = OpenAI(api_key=settings.OPENAI_API_KEY)

class ChatMessage(BaseModel):
    message: str
    context: str = "KPMG Meeting Summary support"

class ChatResponse(BaseModel):
    response: str
    timestamp: str

@router.post("/support", response_model=ChatResponse)
async def chat_support(chat_message: ChatMessage):
    """Handle live support chat using OpenAI API"""
    try:
        # System prompt for KPMG Meeting Summary support
        system_prompt = """
You are a helpful AI support assistant for KPMG Meeting Summary, an AI-powered meeting summarization and task management platform. 

Your role is to:
- Help users understand how to use the platform
- Assist with technical issues
- Explain features and capabilities
- Provide guidance on meeting summarization, task extraction, and AI insights
- Be professional, friendly, and concise
- Always stay in character as a KPMG AI support representative

Key platform features to mention when relevant:
- AI-powered meeting transcription and summarization
- Automatic task extraction from meetings
- Integration with popular meeting platforms (Zoom, Teams, Google Meet)
- Real-time insights and analytics
- Secure, enterprise-grade platform

If asked about technical issues you cannot resolve, direct users to contact the technical support team.
"""

        # Create chat completion using OpenAI
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": chat_message.message}
            ],
            max_tokens=300,
            temperature=0.7,
            top_p=1.0,
            frequency_penalty=0.0,
            presence_penalty=0.0
        )
        
        ai_response = response.choices[0].message.content.strip()
        
        return ChatResponse(
            response=ai_response,
            timestamp=str(datetime.utcnow())
        )
        
    except Exception as openai_error:
        if "rate_limit" in str(openai_error).lower():
            logger.error("OpenAI rate limit exceeded")
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="I'm currently experiencing high demand. Please try again in a moment."
            )
        elif "invalid" in str(openai_error).lower():
            logger.error(f"OpenAI invalid request: {openai_error}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="I'm sorry, I couldn't process your request. Please try rephrasing your question."
            )
        elif "authentication" in str(openai_error).lower() or "api_key" in str(openai_error).lower():
            logger.error("OpenAI authentication failed")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="I'm temporarily unavailable. Please contact our support team directly."
            )
        else:
            logger.error(f"OpenAI error: {openai_error}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="I'm sorry, I'm having technical difficulties. Please try again later."
            )
    except Exception as e:
        logger.error(f"Error in chat support: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="I'm sorry, I'm having technical difficulties. Please try again later."
        )

@router.get("/health")
async def chat_health():
    """Health check for chat service"""
    return {"status": "healthy", "service": "chat_support"}