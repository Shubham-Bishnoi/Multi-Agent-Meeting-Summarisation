from typing import List, Dict, Any, Optional
from llama_index.core import Document, Settings
from llama_index.core.node_parser import SentenceSplitter
from llama_index.llms.openai import OpenAI
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.core.llms import ChatMessage, MessageRole
import openai
from app.config import settings
from app.models.summary import SummaryChunk
import logging
import asyncio
from concurrent.futures import ThreadPoolExecutor
import time
import re

logger = logging.getLogger(__name__)

class MeetingSummarizer:
    def __init__(self):
        self.executor = ThreadPoolExecutor(max_workers=2)
        
        # Configure LlamaIndex settings
        if settings.OPENAI_API_KEY:
            Settings.llm = OpenAI(
                model="gpt-3.5-turbo",
                api_key=settings.OPENAI_API_KEY,
                temperature=0.1
            )
            Settings.embed_model = OpenAIEmbedding(
                model="text-embedding-ada-002",
                api_key=settings.OPENAI_API_KEY
            )
        
        # Initialize node parser for chunking
        self.node_parser = SentenceSplitter(
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP
        )
    
    def _extract_speakers_from_transcript(self, transcript: str) -> List[str]:
        """Extract speaker names from transcript"""
        # Look for patterns like "Speaker:", "John:", "Jane Doe:"
        speaker_pattern = r'^([A-Za-z][A-Za-z\s]+?):\s'
        speakers = set()
        
        for line in transcript.split('\n'):
            match = re.match(speaker_pattern, line.strip())
            if match:
                speaker = match.group(1).strip()
                if len(speaker) <= 50:  # Reasonable speaker name length
                    speakers.add(speaker)
        
        return list(speakers)
    
    def _extract_topics_from_text(self, text: str) -> List[str]:
        """Extract key topics from text using simple keyword extraction"""
        # Common business/meeting keywords
        topic_keywords = [
            'project', 'budget', 'timeline', 'deadline', 'milestone',
            'strategy', 'planning', 'development', 'marketing', 'sales',
            'customer', 'client', 'product', 'feature', 'requirement',
            'issue', 'problem', 'solution', 'decision', 'action',
            'team', 'resource', 'priority', 'goal', 'objective'
        ]
        
        text_lower = text.lower()
        found_topics = []
        
        for keyword in topic_keywords:
            if keyword in text_lower:
                found_topics.append(keyword)
        
        return found_topics[:10]  # Limit to top 10 topics
    
    def _analyze_sentiment(self, text: str) -> str:
        """Simple sentiment analysis"""
        positive_words = ['good', 'great', 'excellent', 'positive', 'success', 'agree', 'happy', 'satisfied']
        negative_words = ['bad', 'terrible', 'negative', 'problem', 'issue', 'concern', 'disagree', 'unhappy']
        
        text_lower = text.lower()
        positive_count = sum(1 for word in positive_words if word in text_lower)
        negative_count = sum(1 for word in negative_words if word in text_lower)
        
        if positive_count > negative_count:
            return 'positive'
        elif negative_count > positive_count:
            return 'negative'
        else:
            return 'neutral'
    
    async def _summarize_chunk_with_llm(self, chunk_text: str, context: str = "") -> Dict[str, Any]:
        """Summarize a text chunk using LLM"""
        try:
            prompt = f"""
            You are an AI assistant that summarizes meeting transcripts. 
            
            Context: {context}
            
            Please summarize the following meeting transcript chunk:
            
            {chunk_text}
            
            Provide:
            1. A concise summary (2-3 sentences)
            2. Key points discussed (bullet points)
            3. Any decisions made
            4. Action items mentioned
            
            Format your response as:
            SUMMARY: [your summary]
            KEY_POINTS: [bullet points]
            DECISIONS: [any decisions]
            ACTIONS: [any action items]
            """
            
            messages = [
                ChatMessage(role=MessageRole.USER, content=prompt)
            ]
            
            response = await Settings.llm.achat(messages)
            response_text = response.message.content
            
            # Parse the response
            summary_match = re.search(r'SUMMARY:\s*(.+?)(?=KEY_POINTS:|$)', response_text, re.DOTALL)
            key_points_match = re.search(r'KEY_POINTS:\s*(.+?)(?=DECISIONS:|$)', response_text, re.DOTALL)
            decisions_match = re.search(r'DECISIONS:\s*(.+?)(?=ACTIONS:|$)', response_text, re.DOTALL)
            actions_match = re.search(r'ACTIONS:\s*(.+?)$', response_text, re.DOTALL)
            
            summary = summary_match.group(1).strip() if summary_match else chunk_text[:200] + "..."
            key_points = [point.strip() for point in key_points_match.group(1).split('\n') if point.strip()] if key_points_match else []
            decisions = [decision.strip() for decision in decisions_match.group(1).split('\n') if decision.strip()] if decisions_match else []
            actions = [action.strip() for action in actions_match.group(1).split('\n') if action.strip()] if actions_match else []
            
            return {
                'summary': summary,
                'key_points': key_points,
                'decisions': decisions,
                'actions': actions
            }
            
        except Exception as e:
            logger.error(f"Error summarizing chunk with LLM: {e}")
            # Fallback to simple truncation
            return {
                'summary': chunk_text[:200] + "..." if len(chunk_text) > 200 else chunk_text,
                'key_points': [],
                'decisions': [],
                'actions': []
            }
    
    async def create_chunks_and_summaries(
        self,
        transcript: str,
        meeting_context: str = ""
    ) -> List[SummaryChunk]:
        """Create chunks from transcript and generate summaries for each"""
        try:
            start_time = time.time()
            
            # Create document from transcript
            document = Document(text=transcript)
            
            # Parse into chunks
            nodes = self.node_parser.get_nodes_from_documents([document])
            
            logger.info(f"Created {len(nodes)} chunks from transcript")
            
            # Process chunks in parallel
            chunk_tasks = []
            for i, node in enumerate(nodes):
                task = self._process_chunk(node, i, meeting_context)
                chunk_tasks.append(task)
            
            # Wait for all chunks to be processed
            summary_chunks = await asyncio.gather(*chunk_tasks)
            
            processing_time = time.time() - start_time
            logger.info(f"Processed {len(summary_chunks)} chunks in {processing_time:.2f}s")
            
            return summary_chunks
            
        except Exception as e:
            logger.error(f"Error creating chunks and summaries: {e}")
            raise
    
    async def _process_chunk(self, node, chunk_index: int, meeting_context: str) -> SummaryChunk:
        """Process a single chunk"""
        try:
            chunk_text = node.text
            
            # Get LLM summary
            llm_result = await self._summarize_chunk_with_llm(chunk_text, meeting_context)
            
            # Extract additional metadata
            speakers = self._extract_speakers_from_transcript(chunk_text)
            topics = self._extract_topics_from_text(chunk_text)
            sentiment = self._analyze_sentiment(chunk_text)
            
            # Calculate importance score based on various factors
            importance_score = self._calculate_importance_score(
                chunk_text, 
                llm_result['key_points'], 
                llm_result['decisions'], 
                llm_result['actions']
            )
            
            return SummaryChunk(
                chunk_id=f"chunk_{chunk_index}",
                start_time=None,  # TODO: Extract from transcript timestamps
                end_time=None,
                text=chunk_text,
                summary=llm_result['summary'],
                key_points=llm_result['key_points'],
                speakers=speakers,
                topics=topics,
                sentiment=sentiment,
                importance_score=importance_score
            )
            
        except Exception as e:
            logger.error(f"Error processing chunk {chunk_index}: {e}")
            # Return basic chunk without AI processing
            return SummaryChunk(
                chunk_id=f"chunk_{chunk_index}",
                text=node.text,
                summary=node.text[:200] + "..." if len(node.text) > 200 else node.text,
                key_points=[],
                speakers=[],
                topics=[],
                sentiment="neutral",
                importance_score=0.5
            )
    
    def _calculate_importance_score(self, text: str, key_points: List[str], decisions: List[str], actions: List[str]) -> float:
        """Calculate importance score for a chunk"""
        score = 0.0
        
        # Base score from text length (longer chunks might be more important)
        score += min(len(text) / 1000, 0.2)
        
        # Score from key points
        score += len(key_points) * 0.1
        
        # Score from decisions (high importance)
        score += len(decisions) * 0.3
        
        # Score from actions (high importance)
        score += len(actions) * 0.25
        
        # Score from important keywords
        important_keywords = ['decision', 'action', 'deadline', 'budget', 'priority', 'critical', 'urgent']
        text_lower = text.lower()
        for keyword in important_keywords:
            if keyword in text_lower:
                score += 0.1
        
        return min(score, 1.0)  # Cap at 1.0
    
    async def generate_full_summary(
        self,
        chunks: List[SummaryChunk],
        meeting_title: str = "",
        summary_type: str = "full"
    ) -> Dict[str, Any]:
        """Generate a full meeting summary from chunks"""
        try:
            # Combine all chunk summaries
            all_summaries = [chunk.summary for chunk in chunks]
            combined_text = "\n\n".join(all_summaries)
            
            # Collect all key points, decisions, and actions
            all_key_points = []
            all_decisions = []
            all_actions = []
            all_topics = set()
            all_speakers = set()
            
            for chunk in chunks:
                all_key_points.extend(chunk.key_points)
                if hasattr(chunk, 'decisions'):
                    all_decisions.extend(getattr(chunk, 'decisions', []))
                if hasattr(chunk, 'actions'):
                    all_actions.extend(getattr(chunk, 'actions', []))
                all_topics.update(chunk.topics)
                all_speakers.update(chunk.speakers)
            
            # Generate final summary using LLM
            final_summary = await self._generate_final_summary(
                combined_text, 
                meeting_title, 
                summary_type,
                list(all_speakers)
            )
            
            # Analyze overall sentiment
            sentiments = [chunk.sentiment for chunk in chunks if chunk.sentiment]
            overall_sentiment = self._get_overall_sentiment(sentiments)
            
            # Calculate confidence score
            confidence_scores = [chunk.importance_score for chunk in chunks if chunk.importance_score]
            avg_confidence = sum(confidence_scores) / len(confidence_scores) if confidence_scores else 0.5
            
            return {
                'content': final_summary,
                'key_points': list(set(all_key_points))[:10],  # Deduplicate and limit
                'decisions_made': list(set(all_decisions))[:10],
                'next_steps': list(set(all_actions))[:10],
                'participants_summary': {speaker: f"Active participant in discussion" for speaker in all_speakers},
                'topics_discussed': list(all_topics)[:15],
                'sentiment_analysis': {
                    'overall_sentiment': overall_sentiment,
                    'sentiment_distribution': self._get_sentiment_distribution(sentiments)
                },
                'confidence_score': avg_confidence
            }
            
        except Exception as e:
            logger.error(f"Error generating full summary: {e}")
            raise
    
    async def _generate_final_summary(
        self, 
        combined_text: str, 
        meeting_title: str, 
        summary_type: str,
        speakers: List[str]
    ) -> str:
        """Generate final summary using LLM"""
        try:
            if summary_type == "executive":
                prompt_style = "Create a brief executive summary focusing on key decisions and outcomes."
            elif summary_type == "bullet_points":
                prompt_style = "Create a bullet-point summary of the main discussion points."
            elif summary_type == "action_items":
                prompt_style = "Focus primarily on action items and next steps."
            else:
                prompt_style = "Create a comprehensive summary of the entire meeting."
            
            prompt = f"""
            You are summarizing a meeting titled: "{meeting_title}"
            Participants: {', '.join(speakers) if speakers else 'Multiple participants'}
            
            {prompt_style}
            
            Meeting content:
            {combined_text}
            
            Provide a well-structured summary that captures the essence of the meeting.
            """
            
            messages = [
                ChatMessage(role=MessageRole.USER, content=prompt)
            ]
            
            response = await Settings.llm.achat(messages)
            return response.message.content.strip()
            
        except Exception as e:
            logger.error(f"Error generating final summary: {e}")
            # Fallback to simple truncation
            return combined_text[:1000] + "..." if len(combined_text) > 1000 else combined_text
    
    def _get_overall_sentiment(self, sentiments: List[str]) -> str:
        """Calculate overall sentiment from chunk sentiments"""
        if not sentiments:
            return 'neutral'
        
        sentiment_counts = {'positive': 0, 'negative': 0, 'neutral': 0}
        for sentiment in sentiments:
            sentiment_counts[sentiment] = sentiment_counts.get(sentiment, 0) + 1
        
        return max(sentiment_counts, key=sentiment_counts.get)
    
    def _get_sentiment_distribution(self, sentiments: List[str]) -> Dict[str, float]:
        """Get sentiment distribution percentages"""
        if not sentiments:
            return {'positive': 0.0, 'negative': 0.0, 'neutral': 1.0}
        
        total = len(sentiments)
        sentiment_counts = {'positive': 0, 'negative': 0, 'neutral': 0}
        
        for sentiment in sentiments:
            sentiment_counts[sentiment] = sentiment_counts.get(sentiment, 0) + 1
        
        return {
            'positive': sentiment_counts['positive'] / total,
            'negative': sentiment_counts['negative'] / total,
            'neutral': sentiment_counts['neutral'] / total
        }
    
    async def generate_summary(
        self,
        transcript: str,
        meeting_title: str = "",
        participants: List[str] = None,
        summary_type: str = "comprehensive",
        chunk_size: int = 1000,
        chunk_overlap: int = 200
    ) -> Dict[str, Any]:
        """Main method to generate summary from transcript"""
        try:
            start_time = time.time()
            
            # Create chunks and summaries
            chunks = await self.create_chunks_and_summaries(
                transcript=transcript,
                meeting_context=f"Meeting: {meeting_title}"
            )
            
            # Generate full summary
            summary_result = await self.generate_full_summary(
                chunks=chunks,
                meeting_title=meeting_title,
                summary_type=summary_type
            )
            
            processing_time = time.time() - start_time
            
            # Format response to match expected structure
            return {
                'summary': summary_result['content'],
                'chunks': [{
                    'id': chunk.chunk_id,
                    'text': chunk.text,
                    'summary': chunk.summary,
                    'key_points': chunk.key_points,
                    'speakers': chunk.speakers,
                    'topics': chunk.topics,
                    'sentiment': chunk.sentiment,
                    'importance_score': chunk.importance_score
                } for chunk in chunks],
                'key_points': summary_result['key_points'],
                'decisions_made': summary_result['decisions_made'],
                'next_steps': summary_result['next_steps'],
                'participants_summary': summary_result['participants_summary'],
                'topics_discussed': summary_result['topics_discussed'],
                'sentiment_analysis': summary_result['sentiment_analysis'],
                'processing_time': processing_time,
                'model_used': 'gpt-3.5-turbo'
            }
            
        except Exception as e:
            logger.error(f"Error in generate_summary: {e}")
            raise

# Create global instance
summarizer = MeetingSummarizer()