import whisper
import openai
from typing import Optional, Dict, Any, Tuple
import os
import tempfile
from pydub import AudioSegment
from app.config import settings
import logging
import asyncio
from concurrent.futures import ThreadPoolExecutor
import time

logger = logging.getLogger(__name__)

class WhisperTranscriber:
    def __init__(self):
        self.model = None
        self.openai_client = None
        self.executor = ThreadPoolExecutor(max_workers=2)
        
        # Initialize OpenAI client
        if settings.OPENAI_API_KEY:
            openai.api_key = settings.OPENAI_API_KEY
            self.openai_client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
    
    def _load_local_model(self):
        """Load local Whisper model"""
        if self.model is None:
            try:
                logger.info(f"Loading Whisper model: {settings.WHISPER_MODEL}")
                self.model = whisper.load_model(settings.WHISPER_MODEL)
                logger.info("Whisper model loaded successfully")
            except Exception as e:
                logger.error(f"Failed to load Whisper model: {e}")
                raise
    
    def _preprocess_audio(self, audio_path: str) -> str:
        """Preprocess audio file for better transcription"""
        try:
            # Load audio file
            audio = AudioSegment.from_file(audio_path)
            
            # Convert to mono if stereo
            if audio.channels > 1:
                audio = audio.set_channels(1)
            
            # Set sample rate to 16kHz (optimal for Whisper)
            audio = audio.set_frame_rate(16000)
            
            # Normalize audio levels
            audio = audio.normalize()
            
            # Create temporary file for processed audio
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temp_file:
                audio.export(temp_file.name, format="wav")
                return temp_file.name
                
        except Exception as e:
            logger.error(f"Error preprocessing audio: {e}")
            return audio_path  # Return original if preprocessing fails
    
    def _transcribe_with_local_model(self, audio_path: str) -> Dict[str, Any]:
        """Transcribe audio using local Whisper model"""
        try:
            self._load_local_model()
            
            # Preprocess audio
            processed_audio_path = self._preprocess_audio(audio_path)
            
            start_time = time.time()
            
            # Transcribe with timestamps and language detection
            result = self.model.transcribe(
                processed_audio_path,
                task="transcribe",
                language=None,  # Auto-detect language
                verbose=False,
                word_timestamps=True
            )
            
            processing_time = time.time() - start_time
            
            # Clean up processed audio file if it's different from original
            if processed_audio_path != audio_path:
                try:
                    os.unlink(processed_audio_path)
                except:
                    pass
            
            # Extract segments with timestamps
            segments = []
            for segment in result.get("segments", []):
                segments.append({
                    "start": segment["start"],
                    "end": segment["end"],
                    "text": segment["text"].strip(),
                    "confidence": segment.get("avg_logprob", 0.0)
                })
            
            return {
                "text": result["text"].strip(),
                "language": result.get("language", "unknown"),
                "segments": segments,
                "processing_time": processing_time,
                "model_used": f"whisper-{settings.WHISPER_MODEL}",
                "confidence_score": sum(s.get("confidence", 0) for s in segments) / len(segments) if segments else 0.0
            }
            
        except Exception as e:
            logger.error(f"Error transcribing with local model: {e}")
            raise
    
    def _transcribe_with_openai_api(self, audio_path: str) -> Dict[str, Any]:
        """Transcribe audio using OpenAI Whisper API"""
        try:
            if not self.openai_client:
                raise ValueError("OpenAI API key not configured")
            
            start_time = time.time()
            
            with open(audio_path, "rb") as audio_file:
                # Use OpenAI Whisper API
                transcript = self.openai_client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    response_format="verbose_json",
                    timestamp_granularities=["segment"]
                )
            
            processing_time = time.time() - start_time
            
            # Extract segments with timestamps
            segments = []
            if hasattr(transcript, 'segments') and transcript.segments:
                for segment in transcript.segments:
                    segments.append({
                        "start": segment.start,
                        "end": segment.end,
                        "text": segment.text.strip(),
                        "confidence": 0.9  # OpenAI API doesn't provide confidence scores
                    })
            
            return {
                "text": transcript.text.strip(),
                "language": getattr(transcript, 'language', 'unknown'),
                "segments": segments,
                "processing_time": processing_time,
                "model_used": "openai-whisper-1",
                "confidence_score": 0.9  # Default confidence for OpenAI API
            }
            
        except Exception as e:
            logger.error(f"Error transcribing with OpenAI API: {e}")
            raise
    
    async def transcribe_audio(
        self,
        audio_path: str,
        use_openai_api: bool = True,
        language: Optional[str] = None
    ) -> Dict[str, Any]:
        """Transcribe audio file to text"""
        try:
            # Validate audio file exists
            if not os.path.exists(audio_path):
                raise FileNotFoundError(f"Audio file not found: {audio_path}")
            
            # Check file size (OpenAI API has 25MB limit)
            file_size_mb = os.path.getsize(audio_path) / (1024 * 1024)
            
            if use_openai_api and file_size_mb > 25:
                logger.warning(f"File size ({file_size_mb:.1f}MB) exceeds OpenAI API limit, using local model")
                use_openai_api = False
            
            # Choose transcription method
            if use_openai_api and self.openai_client:
                logger.info("Transcribing with OpenAI Whisper API")
                loop = asyncio.get_event_loop()
                result = await loop.run_in_executor(
                    self.executor,
                    self._transcribe_with_openai_api,
                    audio_path
                )
            else:
                logger.info("Transcribing with local Whisper model")
                loop = asyncio.get_event_loop()
                result = await loop.run_in_executor(
                    self.executor,
                    self._transcribe_with_local_model,
                    audio_path
                )
            
            # Add metadata
            result["file_size_mb"] = file_size_mb
            result["audio_duration"] = self._get_audio_duration(audio_path)
            
            logger.info(f"Transcription completed in {result['processing_time']:.2f}s")
            return result
            
        except Exception as e:
            logger.error(f"Transcription failed: {e}")
            raise
    
    def _get_audio_duration(self, audio_path: str) -> float:
        """Get audio file duration in seconds"""
        try:
            audio = AudioSegment.from_file(audio_path)
            return len(audio) / 1000.0  # Convert milliseconds to seconds
        except Exception as e:
            logger.error(f"Error getting audio duration: {e}")
            return 0.0
    
    async def transcribe_audio_chunk(
        self,
        audio_path: str,
        start_time: float,
        end_time: float,
        use_openai_api: bool = True
    ) -> Dict[str, Any]:
        """Transcribe a specific chunk of audio"""
        try:
            # Extract audio chunk
            audio = AudioSegment.from_file(audio_path)
            start_ms = int(start_time * 1000)
            end_ms = int(end_time * 1000)
            chunk = audio[start_ms:end_ms]
            
            # Save chunk to temporary file
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temp_file:
                chunk.export(temp_file.name, format="wav")
                temp_path = temp_file.name
            
            try:
                # Transcribe chunk
                result = await self.transcribe_audio(temp_path, use_openai_api)
                
                # Adjust timestamps to original audio
                for segment in result["segments"]:
                    segment["start"] += start_time
                    segment["end"] += start_time
                
                return result
                
            finally:
                # Clean up temporary file
                try:
                    os.unlink(temp_path)
                except:
                    pass
                    
        except Exception as e:
            logger.error(f"Error transcribing audio chunk: {e}")
            raise
    
    def get_supported_formats(self) -> list[str]:
        """Get list of supported audio formats"""
        return [
            ".mp3", ".wav", ".m4a", ".flac", ".ogg", 
            ".wma", ".aac", ".mp4", ".mov", ".avi"
        ]
    
    def validate_audio_file(self, file_path: str) -> Tuple[bool, str]:
        """Validate if audio file is supported and accessible"""
        try:
            if not os.path.exists(file_path):
                return False, "File does not exist"
            
            file_ext = os.path.splitext(file_path)[1].lower()
            if file_ext not in self.get_supported_formats():
                return False, f"Unsupported file format: {file_ext}"
            
            # Try to load the file
            AudioSegment.from_file(file_path)
            
            return True, "Valid audio file"
            
        except Exception as e:
            return False, f"Invalid audio file: {str(e)}"

# Create global instance
transcriber = WhisperTranscriber()
whisper_service = transcriber  # Alias for backward compatibility