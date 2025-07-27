import openai
from typing import Dict, Any, List, Optional
from datetime import datetime
import asyncio
from ..config import settings
from ..db.database import get_database

class SummarizationService:
    def __init__(self):
        self.client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    
    async def generate_live_summary(self, transcript_text: str, summary_type: str = "brief") -> Dict[str, Any]:
        """Generate live summary during ongoing meeting"""
        try:
            # Define prompts based on summary type
            prompts = {
                "brief": "Provide a brief summary of the key points discussed so far in this meeting:",
                "detailed": "Provide a detailed summary including main topics, decisions made, and action items discussed so far:",
                "executive": "Provide an executive summary focusing on key decisions, outcomes, and strategic points:"
            }
            
            prompt = prompts.get(summary_type, prompts["brief"])
            
            response = await self.client.chat.completions.create(
                model=settings.AI_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": "You are an AI assistant specialized in creating meeting summaries. Focus on key points, decisions, and action items. Keep summaries concise and actionable."
                    },
                    {
                        "role": "user",
                        "content": f"{prompt}\n\nTranscript:\n{transcript_text}"
                    }
                ],
                max_tokens=500,
                temperature=0.3
            )
            
            return {
                "summary": response.choices[0].message.content,
                "type": summary_type,
                "timestamp": datetime.utcnow(),
                "word_count": len(response.choices[0].message.content.split())
            }
            
        except Exception as e:
            print(f"Live summarization error: {e}")
            return {
                "summary": "Unable to generate summary at this time.",
                "type": summary_type,
                "timestamp": datetime.utcnow(),
                "error": str(e)
            }
    
    async def generate_meeting_summary(self, meeting_id: str) -> Optional[Dict[str, Any]]:
        """Generate comprehensive final meeting summary"""
        try:
            db = await get_database()
            
            # Get meeting details
            meeting = await db.meetings.find_one({"_id": meeting_id})
            if not meeting:
                raise Exception("Meeting not found")
            
            # Get transcript
            transcript_segments = await db.live_transcripts.find({
                "meeting_id": meeting_id
            }).sort("timestamp", 1).to_list(length=None)
            
            if not transcript_segments:
                raise Exception("No transcript found")
            
            # Combine transcript
            full_transcript = " ".join([segment["text"] for segment in transcript_segments])
            
            # Generate comprehensive summary
            summary_response = await self.client.chat.completions.create(
                model=settings.AI_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": """You are an AI assistant specialized in creating comprehensive meeting summaries. 
                        Create a structured summary with the following sections:
                        1. Meeting Overview
                        2. Key Discussion Points
                        3. Decisions Made
                        4. Action Items
                        5. Next Steps
                        
                        Format the response as a structured document that is professional and actionable."""
                    },
                    {
                        "role": "user",
                        "content": f"""Please create a comprehensive summary for this meeting:
                        
                        Meeting Title: {meeting.get('title', 'Untitled Meeting')}
                        Date: {meeting.get('start_time', datetime.utcnow()).strftime('%Y-%m-%d %H:%M')}
                        Participants: {', '.join(meeting.get('participants', []))}
                        
                        Transcript:
                        {full_transcript}"""
                    }
                ],
                max_tokens=1500,
                temperature=0.3
            )
            
            # Extract key insights
            insights_response = await self.client.chat.completions.create(
                model=settings.AI_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": "Extract key insights, themes, and important quotes from this meeting transcript. Focus on strategic insights and notable statements."
                    },
                    {
                        "role": "user",
                        "content": full_transcript
                    }
                ],
                max_tokens=800,
                temperature=0.3
            )
            
            # Generate sentiment analysis
            sentiment_response = await self.client.chat.completions.create(
                model=settings.AI_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": "Analyze the overall sentiment and tone of this meeting. Provide a brief assessment of the meeting's atmosphere, participant engagement, and any concerns or positive outcomes."
                    },
                    {
                        "role": "user",
                        "content": full_transcript
                    }
                ],
                max_tokens=300,
                temperature=0.3
            )
            
            return {
                "meeting_id": meeting_id,
                "title": meeting.get('title', 'Untitled Meeting'),
                "date": meeting.get('start_time', datetime.utcnow()),
                "participants": meeting.get('participants', []),
                "duration_minutes": self._calculate_duration(meeting),
                "summary": summary_response.choices[0].message.content,
                "key_insights": insights_response.choices[0].message.content,
                "sentiment_analysis": sentiment_response.choices[0].message.content,
                "transcript_word_count": len(full_transcript.split()),
                "created_at": datetime.utcnow(),
                "summary_type": "comprehensive"
            }
            
        except Exception as e:
            print(f"Meeting summary generation error: {e}")
            return None
    
    async def generate_summary_chunks(self, transcript_text: str, chunk_size: int = 2000) -> List[Dict[str, Any]]:
        """Split long transcript into chunks and summarize each"""
        try:
            # Split transcript into chunks
            words = transcript_text.split()
            chunks = []
            
            for i in range(0, len(words), chunk_size):
                chunk = " ".join(words[i:i + chunk_size])
                chunks.append(chunk)
            
            # Summarize each chunk
            chunk_summaries = []
            for i, chunk in enumerate(chunks):
                response = await self.client.chat.completions.create(
                    model=settings.AI_MODEL,
                    messages=[
                        {
                            "role": "system",
                            "content": "Summarize this portion of a meeting transcript, focusing on key points and decisions."
                        },
                        {
                            "role": "user",
                            "content": f"Transcript chunk {i+1}:\n{chunk}"
                        }
                    ],
                    max_tokens=300,
                    temperature=0.3
                )
                
                chunk_summaries.append({
                    "chunk_index": i + 1,
                    "summary": response.choices[0].message.content,
                    "word_count": len(chunk.split()),
                    "timestamp": datetime.utcnow()
                })
            
            return chunk_summaries
            
        except Exception as e:
            print(f"Chunk summarization error: {e}")
            return []
    
    async def combine_chunk_summaries(self, chunk_summaries: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Combine multiple chunk summaries into final summary"""
        try:
            combined_text = "\n\n".join([chunk["summary"] for chunk in chunk_summaries])
            
            response = await self.client.chat.completions.create(
                model=settings.AI_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": "Combine these meeting summary chunks into a cohesive final summary. Ensure all key points are captured and remove redundancy."
                    },
                    {
                        "role": "user",
                        "content": f"Summary chunks to combine:\n{combined_text}"
                    }
                ],
                max_tokens=1000,
                temperature=0.3
            )
            
            return {
                "final_summary": response.choices[0].message.content,
                "chunk_count": len(chunk_summaries),
                "combined_at": datetime.utcnow()
            }
            
        except Exception as e:
            print(f"Summary combination error: {e}")
            return {
                "final_summary": "Unable to combine summaries.",
                "error": str(e)
            }
    
    def _calculate_duration(self, meeting: Dict[str, Any]) -> int:
        """Calculate meeting duration in minutes"""
        start_time = meeting.get('start_time')
        end_time = meeting.get('end_time', datetime.utcnow())
        
        if start_time:
            duration = end_time - start_time
            return int(duration.total_seconds() / 60)
        
        return 0