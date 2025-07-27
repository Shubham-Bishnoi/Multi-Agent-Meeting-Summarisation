import openai
import base64
import io
from typing import Optional, Dict, Any
from datetime import datetime
import asyncio
from ..config import settings

class TranscriptionService:
    def __init__(self):
        self.client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    
    async def transcribe_audio_chunk(self, audio_data: str) -> Optional[Dict[str, Any]]:
        """Transcribe audio chunk using OpenAI Whisper API"""
        try:
            # Decode base64 audio data
            audio_bytes = base64.b64decode(audio_data)
            audio_file = io.BytesIO(audio_bytes)
            audio_file.name = "audio_chunk.wav"
            
            # Use OpenAI Whisper for transcription
            response = await self.client.audio.transcriptions.create(
                model="whisper-1",
                file=audio_file,
                response_format="verbose_json",
                timestamp_granularities=["segment"]
            )
            
            # Extract relevant information
            if response.segments:
                segment = response.segments[0]  # Get first segment
                return {
                    "speaker": "Unknown",  # Speaker identification would need additional service
                    "text": segment.text.strip(),
                    "confidence": getattr(segment, 'avg_logprob', 0.8),
                    "start_time": str(segment.start),
                    "end_time": str(segment.end)
                }
            else:
                return {
                    "speaker": "Unknown",
                    "text": response.text.strip(),
                    "confidence": 0.8,
                    "start_time": "0.0",
                    "end_time": "1.0"
                }
                
        except Exception as e:
            print(f"Transcription error: {e}")
            return None
    
    async def transcribe_full_audio(self, audio_file_path: str) -> Optional[Dict[str, Any]]:
        """Transcribe full audio file"""
        try:
            with open(audio_file_path, "rb") as audio_file:
                response = await self.client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    response_format="verbose_json",
                    timestamp_granularities=["segment"]
                )
            
            segments = []
            for segment in response.segments:
                segments.append({
                    "text": segment.text.strip(),
                    "start_time": segment.start,
                    "end_time": segment.end,
                    "speaker": "Unknown"  # Would need speaker diarization
                })
            
            return {
                "full_text": response.text,
                "segments": segments,
                "language": getattr(response, 'language', 'en'),
                "duration": segments[-1]["end_time"] if segments else 0
            }
            
        except Exception as e:
            print(f"Full transcription error: {e}")
            return None
    
    async def identify_speakers(self, audio_segments: list) -> list:
        """Basic speaker identification (placeholder for advanced speaker diarization)"""
        # This is a simplified version - in production you'd use
        # services like Azure Cognitive Services, AWS Transcribe, or pyannote.audio
        
        speakers = ["Speaker A", "Speaker B", "Speaker C"]
        
        for i, segment in enumerate(audio_segments):
            # Simple round-robin assignment (replace with actual speaker identification)
            segment["speaker"] = speakers[i % len(speakers)]
        
        return audio_segments