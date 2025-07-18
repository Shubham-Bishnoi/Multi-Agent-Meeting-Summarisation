from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import ConnectionFailure
from app.config import settings
import logging

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    database = None

database = Database()

async def connect_to_mongo():
    """Create database connection"""
    try:
        database.client = AsyncIOMotorClient(settings.mongo_uri)
        database.database = database.client.insightcopilot
        
        # Test the connection
        await database.client.admin.command('ping')
        logger.info("Successfully connected to MongoDB")
        
        # Create indexes for better performance
        await create_indexes()
        
    except ConnectionFailure as e:
        logger.error(f"Failed to connect to MongoDB: {e}")
        raise

async def close_mongo_connection():
    """Close database connection"""
    if database.client:
        database.client.close()
        logger.info("Disconnected from MongoDB")

async def create_indexes():
    """Create database indexes for better performance"""
    try:
        # Meetings collection indexes
        await database.database.meetings.create_index("created_at")
        await database.database.meetings.create_index("user_id")
        await database.database.meetings.create_index("title")
        
        # Tasks collection indexes
        await database.database.tasks.create_index("meeting_id")
        await database.database.tasks.create_index("assignee")
        await database.database.tasks.create_index("status")
        await database.database.tasks.create_index("due_date")
        
        # Users collection indexes
        await database.database.users.create_index("email", unique=True)
        
        logger.info("Database indexes created successfully")
    except Exception as e:
        logger.error(f"Error creating indexes: {e}")

def get_database():
    """Get database instance"""
    return database.database