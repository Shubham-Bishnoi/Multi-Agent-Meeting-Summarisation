from typing import List, Dict, Any, Optional
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from typing_extensions import TypedDict
import json
import re
from datetime import datetime, timedelta
from app.config import settings
from app.models.task import TaskCreate
import logging
import asyncio

logger = logging.getLogger(__name__)

class TaskExtractionState(TypedDict):
    transcript: str
    meeting_title: str
    participants: List[str]
    extracted_tasks: List[Dict[str, Any]]
    processed_chunks: List[str]
    confidence_scores: List[float]
    messages: List[Any]

class TaskExtractionAgent:
    def __init__(self):
        self.llm = None
        self.graph = None
        
        if settings.OPENAI_API_KEY:
            self.llm = ChatOpenAI(
                model="gpt-3.5-turbo",
                api_key=settings.OPENAI_API_KEY,
                temperature=0.1
            )
            self._build_graph()
    
    def _build_graph(self):
        """Build the LangGraph workflow for task extraction"""
        workflow = StateGraph(TaskExtractionState)
        
        # Add nodes
        workflow.add_node("chunk_transcript", self._chunk_transcript)
        workflow.add_node("extract_tasks_from_chunks", self._extract_tasks_from_chunks)
        workflow.add_node("validate_and_enhance_tasks", self._validate_and_enhance_tasks)
        workflow.add_node("assign_tasks", self._assign_tasks)
        workflow.add_node("finalize_tasks", self._finalize_tasks)
        
        # Set entry point
        workflow.set_entry_point("chunk_transcript")
        
        # Add edges
        workflow.add_edge("chunk_transcript", "extract_tasks_from_chunks")
        workflow.add_edge("extract_tasks_from_chunks", "validate_and_enhance_tasks")
        workflow.add_edge("validate_and_enhance_tasks", "assign_tasks")
        workflow.add_edge("assign_tasks", "finalize_tasks")
        workflow.add_edge("finalize_tasks", END)
        
        self.graph = workflow.compile()
    
    def _chunk_transcript(self, state: TaskExtractionState) -> TaskExtractionState:
        """Split transcript into manageable chunks for processing"""
        transcript = state["transcript"]
        
        # Split by sentences or paragraphs
        chunks = []
        
        # First try to split by speaker changes
        speaker_pattern = r'\n([A-Za-z][A-Za-z\s]+?):\s'
        speaker_splits = re.split(speaker_pattern, transcript)
        
        if len(speaker_splits) > 3:  # If we found speaker patterns
            current_chunk = ""
            for i in range(0, len(speaker_splits), 2):
                if i + 1 < len(speaker_splits):
                    speaker = speaker_splits[i + 1] if i + 1 < len(speaker_splits) else ""
                    content = speaker_splits[i + 2] if i + 2 < len(speaker_splits) else ""
                    chunk_text = f"{speaker}: {content}" if speaker else content
                else:
                    chunk_text = speaker_splits[i]
                
                if len(current_chunk + chunk_text) > 1500:  # Max chunk size
                    if current_chunk:
                        chunks.append(current_chunk.strip())
                    current_chunk = chunk_text
                else:
                    current_chunk += "\n" + chunk_text
            
            if current_chunk:
                chunks.append(current_chunk.strip())
        else:
            # Fallback: split by sentences
            sentences = re.split(r'[.!?]+', transcript)
            current_chunk = ""
            
            for sentence in sentences:
                if len(current_chunk + sentence) > 1500:
                    if current_chunk:
                        chunks.append(current_chunk.strip())
                    current_chunk = sentence
                else:
                    current_chunk += ". " + sentence
            
            if current_chunk:
                chunks.append(current_chunk.strip())
        
        state["processed_chunks"] = chunks
        logger.info(f"Split transcript into {len(chunks)} chunks")
        
        return state
    
    async def _extract_tasks_from_chunks(self, state: TaskExtractionState) -> TaskExtractionState:
        """Extract tasks from each chunk using LLM"""
        chunks = state["processed_chunks"]
        meeting_title = state["meeting_title"]
        participants = state["participants"]
        
        all_tasks = []
        confidence_scores = []
        
        for i, chunk in enumerate(chunks):
            try:
                tasks, confidence = await self._extract_tasks_from_chunk(
                    chunk, meeting_title, participants
                )
                all_tasks.extend(tasks)
                confidence_scores.append(confidence)
                
            except Exception as e:
                logger.error(f"Error extracting tasks from chunk {i}: {e}")
                confidence_scores.append(0.0)
        
        state["extracted_tasks"] = all_tasks
        state["confidence_scores"] = confidence_scores
        
        logger.info(f"Extracted {len(all_tasks)} potential tasks from {len(chunks)} chunks")
        
        return state
    
    async def _extract_tasks_from_chunk(
        self, 
        chunk: str, 
        meeting_title: str, 
        participants: List[str]
    ) -> tuple[List[Dict[str, Any]], float]:
        """Extract tasks from a single chunk"""
        try:
            system_prompt = f"""
            You are an AI assistant that extracts action items and tasks from meeting transcripts.
            
            Meeting: {meeting_title}
            Participants: {', '.join(participants) if participants else 'Multiple participants'}
            
            Your job is to identify:
            1. Explicit action items ("John will do X", "We need to Y", "Someone should Z")
            2. Implicit tasks (decisions that require follow-up, commitments made)
            3. Deadlines and due dates mentioned
            4. Who is responsible (if mentioned)
            
            For each task, extract:
            - title: Brief description of the task
            - description: More detailed description if available
            - assignee: Person responsible (use email if mentioned, otherwise name)
            - due_date: Date mentioned or inferred (YYYY-MM-DD format, or null)
            - priority: high/medium/low based on urgency indicators
            - category: follow-up/action-item/decision/research/meeting/other
            - confidence: 0.0-1.0 how confident you are this is a real task
            
            Return ONLY a valid JSON array of tasks. If no tasks found, return [].
            
            Example:
            [
                {
                    "title": "Follow up with client about requirements",
                    "description": "Schedule call to clarify technical requirements discussed",
                    "assignee": "john@company.com",
                    "due_date": "2024-01-15",
                    "priority": "high",
                    "category": "follow-up",
                    "confidence": 0.9
                }
            ]
            """
            
            human_prompt = f"Extract tasks from this meeting transcript chunk:\n\n{chunk}"
            
            messages = [
                SystemMessage(content=system_prompt),
                HumanMessage(content=human_prompt)
            ]
            
            response = await self.llm.ainvoke(messages)
            response_text = response.content.strip()
            
            # Try to parse JSON response
            try:
                # Clean up response (remove markdown formatting if present)
                if response_text.startswith("```json"):
                    response_text = response_text[7:-3]
                elif response_text.startswith("```"):
                    response_text = response_text[3:-3]
                
                tasks = json.loads(response_text)
                
                if not isinstance(tasks, list):
                    tasks = []
                
                # Calculate average confidence
                confidences = [task.get('confidence', 0.5) for task in tasks]
                avg_confidence = sum(confidences) / len(confidences) if confidences else 0.0
                
                return tasks, avg_confidence
                
            except json.JSONDecodeError as e:
                logger.error(f"Failed to parse JSON response: {e}")
                logger.error(f"Response was: {response_text}")
                return [], 0.0
                
        except Exception as e:
            logger.error(f"Error in task extraction: {e}")
            return [], 0.0
    
    def _validate_and_enhance_tasks(self, state: TaskExtractionState) -> TaskExtractionState:
        """Validate and enhance extracted tasks"""
        tasks = state["extracted_tasks"]
        participants = state["participants"]
        
        validated_tasks = []
        
        for task in tasks:
            # Skip tasks with very low confidence
            if task.get('confidence', 0) < 0.3:
                continue
            
            # Validate required fields
            if not task.get('title') or len(task.get('title', '')) < 3:
                continue
            
            # Enhance task data
            enhanced_task = self._enhance_task(task, participants)
            validated_tasks.append(enhanced_task)
        
        # Remove duplicates
        validated_tasks = self._remove_duplicate_tasks(validated_tasks)
        
        state["extracted_tasks"] = validated_tasks
        logger.info(f"Validated {len(validated_tasks)} tasks")
        
        return state
    
    def _enhance_task(self, task: Dict[str, Any], participants: List[str]) -> Dict[str, Any]:
        """Enhance task with additional data and validation"""
        enhanced = task.copy()
        
        # Ensure all required fields exist
        enhanced.setdefault('title', 'Untitled Task')
        enhanced.setdefault('description', '')
        enhanced.setdefault('assignee', 'unassigned')
        enhanced.setdefault('priority', 'medium')
        enhanced.setdefault('category', 'action-item')
        enhanced.setdefault('confidence', 0.5)
        
        # Validate and normalize priority
        if enhanced['priority'] not in ['low', 'medium', 'high', 'urgent']:
            enhanced['priority'] = 'medium'
        
        # Validate and normalize category
        valid_categories = ['follow-up', 'action-item', 'decision', 'research', 'meeting', 'other']
        if enhanced['category'] not in valid_categories:
            enhanced['category'] = 'action-item'
        
        # Try to match assignee with participants
        assignee = enhanced['assignee'].lower()
        for participant in participants:
            if assignee in participant.lower() or participant.lower() in assignee:
                enhanced['assignee'] = participant
                break
        
        # Validate due date format
        due_date = enhanced.get('due_date')
        if due_date:
            try:
                # Try to parse the date
                if isinstance(due_date, str):
                    datetime.strptime(due_date, '%Y-%m-%d')
            except ValueError:
                # Invalid date format, remove it
                enhanced['due_date'] = None
        
        # Add estimated hours based on task complexity
        title_length = len(enhanced['title'])
        desc_length = len(enhanced.get('description', ''))
        
        if title_length + desc_length > 100:
            enhanced['estimated_hours'] = 4.0
        elif title_length + desc_length > 50:
            enhanced['estimated_hours'] = 2.0
        else:
            enhanced['estimated_hours'] = 1.0
        
        return enhanced
    
    def _remove_duplicate_tasks(self, tasks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Remove duplicate tasks based on title similarity"""
        unique_tasks = []
        
        for task in tasks:
            is_duplicate = False
            task_title = task['title'].lower().strip()
            
            for existing_task in unique_tasks:
                existing_title = existing_task['title'].lower().strip()
                
                # Check for exact match or high similarity
                if task_title == existing_title:
                    is_duplicate = True
                    break
                
                # Check for substring match (one title contains the other)
                if (task_title in existing_title or existing_title in task_title) and \
                   abs(len(task_title) - len(existing_title)) < 10:
                    is_duplicate = True
                    break
            
            if not is_duplicate:
                unique_tasks.append(task)
        
        return unique_tasks
    
    def _assign_tasks(self, state: TaskExtractionState) -> TaskExtractionState:
        """Assign tasks to participants if not already assigned"""
        tasks = state["extracted_tasks"]
        participants = state["participants"]
        
        for task in tasks:
            if task['assignee'] == 'unassigned' and participants:
                # Simple assignment logic - could be enhanced with ML
                # For now, assign to first participant or based on keywords
                
                title_lower = task['title'].lower()
                
                # Try to find assignee based on keywords
                if 'design' in title_lower or 'ui' in title_lower:
                    # Look for designer
                    for p in participants:
                        if 'design' in p.lower():
                            task['assignee'] = p
                            break
                elif 'dev' in title_lower or 'code' in title_lower or 'implement' in title_lower:
                    # Look for developer
                    for p in participants:
                        if 'dev' in p.lower() or 'engineer' in p.lower():
                            task['assignee'] = p
                            break
                elif 'market' in title_lower or 'sales' in title_lower:
                    # Look for marketing/sales person
                    for p in participants:
                        if 'market' in p.lower() or 'sales' in p.lower():
                            task['assignee'] = p
                            break
                
                # If still unassigned, assign to first participant
                if task['assignee'] == 'unassigned' and participants:
                    task['assignee'] = participants[0]
        
        state["extracted_tasks"] = tasks
        return state
    
    def _finalize_tasks(self, state: TaskExtractionState) -> TaskExtractionState:
        """Final processing and cleanup of tasks"""
        tasks = state["extracted_tasks"]
        
        # Sort tasks by priority and confidence
        priority_order = {'urgent': 4, 'high': 3, 'medium': 2, 'low': 1}
        
        tasks.sort(key=lambda x: (
            priority_order.get(x['priority'], 2),
            x.get('confidence', 0.5)
        ), reverse=True)
        
        # Limit to max tasks per meeting
        max_tasks = settings.max_tasks_per_meeting
        if len(tasks) > max_tasks:
            tasks = tasks[:max_tasks]
            logger.info(f"Limited tasks to {max_tasks} (from {len(state['extracted_tasks'])}")
        
        state["extracted_tasks"] = tasks
        return state
    
    async def extract_tasks(
        self,
        transcript: str,
        meeting_title: str = "",
        participants: List[str] = None
    ) -> List[TaskCreate]:
        """Main method to extract tasks from meeting transcript"""
        try:
            if not self.llm or not self.graph:
                logger.error("Task extraction agent not properly initialized")
                return []
            
            if not transcript or len(transcript.strip()) < 50:
                logger.warning("Transcript too short for task extraction")
                return []
            
            # Initialize state
            initial_state = TaskExtractionState(
                transcript=transcript,
                meeting_title=meeting_title or "Meeting",
                participants=participants or [],
                extracted_tasks=[],
                processed_chunks=[],
                confidence_scores=[],
                messages=[]
            )
            
            # Run the graph
            logger.info("Starting task extraction workflow")
            final_state = await self.graph.ainvoke(initial_state)
            
            # Convert to TaskCreate objects
            task_creates = []
            for task_data in final_state["extracted_tasks"]:
                try:
                    # Convert due_date string to date object if present
                    due_date = None
                    if task_data.get('due_date'):
                        try:
                            due_date = datetime.strptime(task_data['due_date'], '%Y-%m-%d').date()
                        except ValueError:
                            pass
                    
                    task_create = TaskCreate(
                        title=task_data['title'],
                        description=task_data.get('description', ''),
                        assignee=task_data['assignee'],
                        due_date=due_date,
                        priority=task_data['priority'],
                        category=task_data['category'],
                        estimated_hours=task_data.get('estimated_hours'),
                        meeting_id=""  # Will be set by the caller
                    )
                    task_creates.append(task_create)
                    
                except Exception as e:
                    logger.error(f"Error creating TaskCreate object: {e}")
                    continue
            
            logger.info(f"Successfully extracted {len(task_creates)} tasks")
            return task_creates
            
        except Exception as e:
            logger.error(f"Error in task extraction workflow: {e}")
            return []
    
    def get_extraction_stats(self, state: TaskExtractionState) -> Dict[str, Any]:
        """Get statistics about the extraction process"""
        return {
            "chunks_processed": len(state.get("processed_chunks", [])),
            "tasks_extracted": len(state.get("extracted_tasks", [])),
            "average_confidence": sum(state.get("confidence_scores", [])) / len(state.get("confidence_scores", [])) if state.get("confidence_scores") else 0.0,
            "tasks_by_priority": self._count_by_field(state.get("extracted_tasks", []), "priority"),
            "tasks_by_category": self._count_by_field(state.get("extracted_tasks", []), "category")
        }
    
    def _count_by_field(self, tasks: List[Dict[str, Any]], field: str) -> Dict[str, int]:
        """Count tasks by a specific field"""
        counts = {}
        for task in tasks:
            value = task.get(field, 'unknown')
            counts[value] = counts.get(value, 0) + 1
        return counts

# Create global instance
task_agent = TaskExtractionAgent()