import openai
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
import json
import re
from ..config import settings
from ..db.database import get_database

class TaskExtractionService:
    def __init__(self):
        self.client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    
    async def extract_tasks_from_meeting(self, meeting_id: str) -> List[Dict[str, Any]]:
        """Extract action items and tasks from meeting transcript"""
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
                return []
            
            # Combine transcript
            full_transcript = " ".join([segment["text"] for segment in transcript_segments])
            
            # Extract tasks using AI
            tasks_response = await self.client.chat.completions.create(
                model=settings.AI_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": """You are an AI assistant specialized in extracting action items and tasks from meeting transcripts.
                        
                        Extract all action items, tasks, and follow-ups mentioned in the meeting. For each task, identify:
                        1. Task description
                        2. Assignee (if mentioned)
                        3. Due date (if mentioned)
                        4. Priority level (high/medium/low)
                        5. Context or related discussion
                        
                        Return the response as a JSON array with the following structure:
                        [
                          {
                            "title": "Task title",
                            "description": "Detailed description",
                            "assignee": "person@email.com or name",
                            "due_date": "YYYY-MM-DD or relative like 'next week'",
                            "priority": "high/medium/low",
                            "context": "Related discussion context",
                            "mentioned_by": "Speaker who mentioned the task"
                          }
                        ]
                        
                        If no specific assignee is mentioned, use "unassigned".
                        If no due date is mentioned, use "not specified"."""
                    },
                    {
                        "role": "user",
                        "content": f"""Extract action items and tasks from this meeting transcript:
                        
                        Meeting: {meeting.get('title', 'Untitled Meeting')}
                        Participants: {', '.join(meeting.get('participants', []))}
                        
                        Transcript:
                        {full_transcript}"""
                    }
                ],
                max_tokens=1500,
                temperature=0.2
            )
            
            # Parse AI response
            try:
                tasks_data = json.loads(tasks_response.choices[0].message.content)
            except json.JSONDecodeError:
                # Fallback: extract tasks using regex patterns
                tasks_data = self._extract_tasks_with_regex(full_transcript)
            
            # Process and format tasks
            processed_tasks = []
            for task_data in tasks_data:
                processed_task = await self._process_task_data(
                    task_data, meeting_id, meeting.get('participants', [])
                )
                if processed_task:
                    processed_tasks.append(processed_task)
            
            return processed_tasks
            
        except Exception as e:
            print(f"Task extraction error: {e}")
            return []
    
    async def _process_task_data(self, task_data: Dict[str, Any], meeting_id: str, participants: List[str]) -> Optional[Dict[str, Any]]:
        """Process and validate extracted task data"""
        try:
            # Parse due date
            due_date = self._parse_due_date(task_data.get('due_date', 'not specified'))
            
            # Resolve assignee
            assignee = self._resolve_assignee(task_data.get('assignee', 'unassigned'), participants)
            
            # Determine priority
            priority = self._normalize_priority(task_data.get('priority', 'medium'))
            
            return {
                "title": task_data.get('title', 'Untitled Task'),
                "description": task_data.get('description', task_data.get('title', 'No description')),
                "meeting_id": meeting_id,
                "assignee": assignee,
                "priority": priority,
                "status": "pending",
                "due_date": due_date,
                "context": task_data.get('context', ''),
                "mentioned_by": task_data.get('mentioned_by', 'Unknown'),
                "created_at": datetime.utcnow(),
                "source": "ai_extraction",
                "extraction_confidence": self._calculate_confidence(task_data)
            }
            
        except Exception as e:
            print(f"Task processing error: {e}")
            return None
    
    def _extract_tasks_with_regex(self, transcript: str) -> List[Dict[str, Any]]:
        """Fallback method to extract tasks using regex patterns"""
        tasks = []
        
        # Common action item patterns
        patterns = [
            r"(?i)(\w+)\s+(?:will|should|needs to|must)\s+([^.!?]+)",
            r"(?i)action\s+item[:\s]+([^.!?]+)",
            r"(?i)todo[:\s]+([^.!?]+)",
            r"(?i)(\w+)\s+is\s+responsible\s+for\s+([^.!?]+)",
            r"(?i)follow\s+up[:\s]+([^.!?]+)"
        ]
        
        for pattern in patterns:
            matches = re.findall(pattern, transcript)
            for match in matches:
                if isinstance(match, tuple) and len(match) >= 2:
                    assignee, task_desc = match[0], match[1]
                    tasks.append({
                        "title": task_desc.strip()[:100],  # Limit title length
                        "description": task_desc.strip(),
                        "assignee": assignee.strip(),
                        "due_date": "not specified",
                        "priority": "medium",
                        "context": "",
                        "mentioned_by": "Unknown"
                    })
                elif isinstance(match, str):
                    tasks.append({
                        "title": match.strip()[:100],
                        "description": match.strip(),
                        "assignee": "unassigned",
                        "due_date": "not specified",
                        "priority": "medium",
                        "context": "",
                        "mentioned_by": "Unknown"
                    })
        
        return tasks[:10]  # Limit to 10 tasks to avoid spam
    
    def _parse_due_date(self, due_date_str: str) -> datetime:
        """Parse due date from string"""
        due_date_str = due_date_str.lower().strip()
        
        if due_date_str in ['not specified', 'unspecified', 'none', '']:
            return datetime.utcnow() + timedelta(days=7)  # Default to 1 week
        
        # Handle relative dates
        if 'today' in due_date_str:
            return datetime.utcnow().replace(hour=17, minute=0, second=0, microsecond=0)
        elif 'tomorrow' in due_date_str:
            return datetime.utcnow() + timedelta(days=1)
        elif 'next week' in due_date_str:
            return datetime.utcnow() + timedelta(days=7)
        elif 'end of week' in due_date_str:
            days_until_friday = (4 - datetime.utcnow().weekday()) % 7
            return datetime.utcnow() + timedelta(days=days_until_friday)
        elif 'next month' in due_date_str:
            return datetime.utcnow() + timedelta(days=30)
        
        # Try to parse specific dates
        try:
            # Try YYYY-MM-DD format
            if re.match(r'\d{4}-\d{2}-\d{2}', due_date_str):
                return datetime.strptime(due_date_str[:10], '%Y-%m-%d')
            
            # Try MM/DD/YYYY format
            if re.match(r'\d{1,2}/\d{1,2}/\d{4}', due_date_str):
                return datetime.strptime(due_date_str, '%m/%d/%Y')
                
        except ValueError:
            pass
        
        # Default fallback
        return datetime.utcnow() + timedelta(days=7)
    
    def _resolve_assignee(self, assignee_str: str, participants: List[str]) -> str:
        """Resolve assignee name to email if possible"""
        assignee_str = assignee_str.strip().lower()
        
        if assignee_str in ['unassigned', 'not specified', 'none', '']:
            return 'unassigned'
        
        # Check if it's already an email
        if '@' in assignee_str:
            return assignee_str
        
        # Try to match with participants
        for participant in participants:
            if assignee_str in participant.lower() or participant.lower().startswith(assignee_str):
                return participant
        
        # Return as-is if no match found
        return assignee_str
    
    def _normalize_priority(self, priority_str: str) -> str:
        """Normalize priority to standard values"""
        priority_str = priority_str.lower().strip()
        
        if priority_str in ['high', 'urgent', 'critical', 'important']:
            return 'high'
        elif priority_str in ['low', 'minor', 'optional']:
            return 'low'
        else:
            return 'medium'
    
    def _calculate_confidence(self, task_data: Dict[str, Any]) -> float:
        """Calculate confidence score for extracted task"""
        confidence = 0.5  # Base confidence
        
        # Increase confidence based on available data
        if task_data.get('assignee') and task_data['assignee'] != 'unassigned':
            confidence += 0.2
        
        if task_data.get('due_date') and task_data['due_date'] != 'not specified':
            confidence += 0.2
        
        if task_data.get('context'):
            confidence += 0.1
        
        # Check for action words in title/description
        action_words = ['will', 'should', 'must', 'need', 'responsible', 'action', 'todo', 'follow up']
        text = (task_data.get('title', '') + ' ' + task_data.get('description', '')).lower()
        
        if any(word in text for word in action_words):
            confidence += 0.1
        
        return min(confidence, 1.0)
    
    async def assign_task_to_user(self, task_id: str, assignee_email: str, assigned_by: str) -> bool:
        """Assign a task to a specific user"""
        try:
            db = await get_database()
            
            result = await db.tasks.update_one(
                {"_id": task_id},
                {
                    "$set": {
                        "assignee": assignee_email,
                        "assigned_by": assigned_by,
                        "assigned_at": datetime.utcnow(),
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            
            return result.modified_count > 0
            
        except Exception as e:
            print(f"Task assignment error: {e}")
            return False
    
    async def update_task_status(self, task_id: str, status: str, updated_by: str) -> bool:
        """Update task status"""
        try:
            db = await get_database()
            
            valid_statuses = ['pending', 'in_progress', 'completed', 'cancelled']
            if status not in valid_statuses:
                return False
            
            update_data = {
                "status": status,
                "updated_by": updated_by,
                "updated_at": datetime.utcnow()
            }
            
            if status == 'completed':
                update_data["completed_at"] = datetime.utcnow()
            elif status == 'in_progress':
                update_data["started_at"] = datetime.utcnow()
            
            result = await db.tasks.update_one(
                {"_id": task_id},
                {"$set": update_data}
            )
            
            return result.modified_count > 0
            
        except Exception as e:
            print(f"Task status update error: {e}")
            return False