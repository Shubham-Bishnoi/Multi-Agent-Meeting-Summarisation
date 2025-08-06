# AI Meeting Summarization Platform

## Overview

The AI Meeting Summarization Platform is an enterprise-grade solution developed by KPMG's AI Research team for automated meeting transcription, intelligent summarization, and task extraction. This platform leverages advanced artificial intelligence technologies to transform meeting workflows, enhance productivity, and ensure comprehensive documentation of business communications.

Built with modern web technologies and AI services, the platform provides real-time transcription, automated summary generation, task extraction, and team collaboration features designed for corporate environments requiring accurate meeting documentation and actionable insights.

## Problem Statement

Modern organizations face significant challenges in meeting management and documentation:

### Information Loss and Inefficiency
- Critical decisions and action items are frequently lost or forgotten after meetings
- Manual note-taking is inconsistent, incomplete, and resource-intensive
- Meeting participants spend valuable time on documentation instead of active participation
- Follow-up actions are poorly tracked, leading to missed deadlines and accountability gaps

### Compliance and Audit Requirements
- Regulatory environments demand accurate, searchable meeting records
- Audit trails for decision-making processes are difficult to maintain manually
- Inconsistent documentation standards across teams and departments
- Difficulty in retrieving historical meeting information for compliance reviews

### Collaboration and Knowledge Management
- Remote and hybrid work models require better meeting accessibility
- Knowledge silos prevent effective information sharing across teams
- Lack of centralized meeting intelligence and analytics
- Inefficient task assignment and progress tracking workflows

## Solution Architecture

The platform implements a microservices architecture with clear separation of concerns:

### System Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   AI Services   │
│   (React)       │◄──►│   (FastAPI)     │◄──►│  (OpenAI/LLM)   │
│                 │    │                 │    │                 │
│ • Dashboard     │    │ • REST API      │    │ • Whisper STT   │
│ • Live Meeting  │    │ • WebSocket     │    │ • GPT Summary   │
│ • Task Mgmt     │    │ • Auth System   │    │ • LlamaIndex    │
│ • User Mgmt     │    │ • File Upload   │    │ • LangGraph     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
           │                       │                       │
           └───────────────────────┼───────────────────────┘
                                   │
                          ┌─────────────────┐
                          │    Database     │
                          │   (MongoDB)     │
                          │                 │
                          │ • Users         │
                          │ • Meetings      │
                          │ • Transcripts   │
                          │ • Summaries     │
                          │ • Tasks         │
                          └─────────────────┘
```

### Core Components

#### Frontend Application (React + TypeScript)
- **Modern Dashboard**: Analytics-driven interface with meeting insights and team performance metrics
- **Real-time Meeting Interface**: Live transcription with speaker identification and confidence scoring
- **Task Management System**: Automated task extraction with assignment workflows and progress tracking
- **Team Collaboration Tools**: User management, role-based access control, and communication features
- **Search and Analytics**: AI-powered search across meeting content with advanced filtering capabilities

#### Backend API (FastAPI + Python)
- **RESTful API Design**: Comprehensive endpoints for all platform functionality with OpenAPI documentation
- **WebSocket Integration**: Real-time communication for live meeting features and notifications
- **Authentication System**: JWT-based security with role-based access control and session management
- **File Processing Pipeline**: Audio/video upload handling with format conversion and storage optimization
- **AI Service Orchestration**: Coordination of transcription, summarization, and task extraction workflows

#### AI Processing Layer
- **Speech-to-Text**: OpenAI Whisper integration for high-accuracy transcription with speaker diarization
- **Natural Language Processing**: GPT-based summarization with customizable output formats and detail levels
- **Task Extraction**: LangGraph-powered agent system for intelligent action item identification
- **Content Analysis**: LlamaIndex framework for semantic search and content understanding

## Technology Stack

### Frontend Technologies
- **React 18** with TypeScript for type-safe component development
- **Vite** for optimized build processes and development experience
- **Tailwind CSS** with Shadcn/ui components for consistent design system
- **TanStack React Query** for efficient data fetching and state management
- **React Router DOM** for client-side routing and navigation
- **React Hook Form** with Zod validation for robust form handling
- **Recharts** for data visualization and analytics dashboards

### Backend Technologies
- **FastAPI** framework for high-performance API development
- **Uvicorn** ASGI server for production-ready deployment
- **MongoDB** with Motor async driver for scalable data storage
- **Pydantic** for data validation and serialization
- **JWT Authentication** with python-jose for secure token management
- **OpenAI API** integration for AI-powered features
- **PyDub** and SpeechRecognition for audio processing capabilities

### Infrastructure and DevOps
- **CORS Middleware** for secure cross-origin resource sharing
- **Trusted Host Middleware** for production security
- **Comprehensive Logging** with structured log formats
- **Environment Configuration** with pydantic-settings
- **Database Indexing** for optimized query performance

## File and Folder Structure

### Project Root Structure
```
Summarize. Assign. Track./
├── backend/                     # FastAPI backend application
│   ├── app/                     # Core application modules
│   │   ├── config.py           # Environment and application settings
│   │   ├── db/                 # Database layer
│   │   │   ├── database.py     # MongoDB connection and configuration
│   │   │   ├── crud_users.py   # User data operations
│   │   │   ├── crud_meetings.py # Meeting data operations
│   │   │   └── crud_tasks.py   # Task data operations
│   │   ├── models/             # Pydantic data models
│   │   │   ├── user.py         # User schemas and validation
│   │   │   ├── meeting.py      # Meeting data structures
│   │   │   ├── task.py         # Task management models
│   │   │   └── summary.py      # Summary and AI response models
│   │   ├── routers/            # API endpoint definitions
│   │   │   ├── auth.py         # Authentication endpoints
│   │   │   ├── meetings.py     # Meeting management API
│   │   │   ├── live_meeting.py # Real-time meeting features
│   │   │   ├── summary.py      # Summarization endpoints
│   │   │   ├── tasks.py        # Task management API
│   │   │   └── chat.py         # Team communication features
│   │   └── services/           # Business logic and AI integration
│   │       ├── summarizer.py   # LlamaIndex summarization service
│   │       ├── task_agent.py   # LangGraph task extraction
│   │       ├── whisper_transcriber.py # Speech-to-text processing
│   │       └── auth_service.py # Authentication utilities
│   ├── main.py                 # FastAPI application entry point
│   ├── requirements.txt        # Python dependencies
│   └── uploads/                # File storage directory
├── frontend/                   # React frontend application
│   ├── src/                    # Source code directory
│   │   ├── components/         # Reusable UI components
│   │   │   ├── layout/         # Layout components (Header, Sidebar)
│   │   │   ├── auth/           # Authentication components
│   │   │   └── ui/             # Shadcn/ui component library
│   │   ├── pages/              # Application pages and routes
│   │   │   ├── Dashboard.tsx   # Main dashboard interface
│   │   │   ├── Meetings.tsx    # Meeting management interface
│   │   │   ├── LiveMeeting.tsx # Real-time meeting interface
│   │   │   ├── Tasks.tsx       # Task management interface
│   │   │   ├── Teams.tsx       # Team management interface
│   │   │   └── Auth/           # Authentication pages
│   │   ├── hooks/              # Custom React hooks
│   │   ├── lib/                # Utility functions and helpers
│   │   └── types/              # TypeScript type definitions
│   ├── public/                 # Static assets and resources
│   ├── package.json            # Node.js dependencies and scripts
│   └── vite.config.ts          # Vite build configuration
├── RESORCES/                   # Project documentation and assets
├── apiSpec.md                  # Comprehensive API documentation
├── COMPLETE_PROJECT_DOCUMENTATION.md # Detailed technical documentation
└── README.md                   # This file
```

### Key Configuration Files
- **backend/.env.example**: Environment variable template for backend configuration
- **frontend/components.json**: Shadcn/ui component configuration
- **frontend/tailwind.config.ts**: Tailwind CSS customization and theme settings
- **frontend/tsconfig.json**: TypeScript compiler configuration

## Integration Capabilities

### AI Service Integration
- **OpenAI Whisper**: Advanced speech recognition with support for multiple languages and accents
- **GPT Models**: Intelligent summarization with customizable output formats (brief, detailed, executive)
- **LlamaIndex**: Semantic search and content analysis for meeting archives
- **LangGraph**: Multi-agent task extraction with context-aware assignment suggestions

### Database Integration
- **MongoDB**: Document-based storage optimized for meeting data and user management
- **Async Operations**: Motor driver for high-performance database operations
- **Indexing Strategy**: Optimized indexes for search, filtering, and analytics queries
- **Data Validation**: Pydantic models ensuring data integrity and type safety

### Authentication and Security
- **JWT Token Management**: Secure authentication with refresh token support
- **Role-Based Access Control**: Granular permissions for different user types
- **Password Security**: Bcrypt hashing with configurable complexity
- **CORS Configuration**: Secure cross-origin requests for frontend integration

### File Processing Pipeline
- **Multi-format Support**: Audio and video file processing with automatic format detection
- **Async Upload Handling**: Non-blocking file processing with progress tracking
- **Storage Optimization**: Efficient file storage with compression and cleanup routines
- **Metadata Extraction**: Automatic extraction of duration, format, and quality information

## How to Run the Application

### Prerequisites
- Node.js 18+ with npm or yarn package manager
- Python 3.8+ with pip package manager
- MongoDB instance (local or cloud-based)
- OpenAI API key for AI features
- Git for version control

### Backend Setup and Configuration

1. **Navigate to Backend Directory**
   ```bash
   cd "Summarize. Assign. Track./backend"
   ```

2. **Create and Activate Virtual Environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Python Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Edit .env file with your configuration:
   # MONGODB_URL=mongodb://localhost:27017/kpmg_ai
   # OPENAI_API_KEY=your_openai_api_key
   # JWT_SECRET_KEY=your_jwt_secret
   # ENVIRONMENT=development
   ```

5. **Start Backend Server**
   ```bash
   python main.py
   ```
   Backend will be available at: http://localhost:8000
   API Documentation: http://localhost:8000/docs

### Frontend Setup and Configuration

1. **Navigate to Frontend Directory**
   ```bash
   cd "Summarize. Assign. Track./frontend"
   ```

2. **Install Node.js Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   Frontend will be available at: http://localhost:5173

### Production Deployment

1. **Build Frontend for Production**
   ```bash
   cd frontend
   npm run build
   ```

2. **Configure Production Environment**
   ```bash
   # Update backend .env for production
   ENVIRONMENT=production
   FRONTEND_ORIGIN=https://your-domain.com
   ```

3. **Start Production Backend**
   ```bash
   cd backend
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```

## API Documentation and Endpoints

### Authentication Endpoints
- `POST /api/auth/login` - User authentication with JWT token generation
- `POST /api/auth/signup` - User registration with validation
- `GET /api/auth/profile` - Retrieve authenticated user profile
- `PUT /api/auth/profile` - Update user profile information

### Meeting Management
- `GET /api/meetings` - List meetings with filtering and pagination
- `POST /api/meetings` - Create new meeting with participant management
- `GET /api/meetings/{id}` - Retrieve specific meeting details
- `PUT /api/meetings/{id}` - Update meeting information
- `DELETE /api/meetings/{id}` - Delete meeting and associated data
- `POST /api/meetings/upload-audio` - Upload audio files for processing

### Live Meeting Features
- `POST /api/live-meeting/start` - Initialize live meeting session
- `POST /api/live-meeting/stop` - End live meeting and process recordings
- `WS /api/live-meeting/{id}/transcript` - WebSocket for real-time transcription

### Summarization Services
- `POST /api/meetings/{id}/summarize` - Generate AI-powered meeting summaries
- `GET /api/meetings/{id}/summary` - Retrieve generated summaries
- `PUT /api/summaries/{id}` - Update or customize summary content

### Task Management
- `GET /api/tasks` - List tasks with assignment and status filtering
- `POST /api/tasks` - Create manual tasks or extract from meetings
- `PUT /api/tasks/{id}` - Update task status, assignment, or details
- `DELETE /api/tasks/{id}` - Remove tasks from system
- `POST /api/meetings/{id}/extract-tasks` - AI-powered task extraction

## Performance and Scalability

### Backend Performance Optimizations
- **Async Processing**: Non-blocking operations for file uploads and AI processing
- **Database Indexing**: Optimized queries for meeting search and user management
- **Connection Pooling**: Efficient database connection management
- **Caching Strategy**: Redis integration ready for session and data caching

### Frontend Performance Features
- **Code Splitting**: Lazy loading of components for faster initial load times
- **React Query**: Intelligent data caching and synchronization
- **Optimized Builds**: Vite-powered bundling with tree shaking and minification
- **Progressive Loading**: Incremental data loading for large meeting lists

### Scalability Considerations
- **Microservices Architecture**: Modular design supporting horizontal scaling
- **Database Sharding**: MongoDB configuration for large-scale deployments
- **Load Balancing**: Ready for multi-instance deployment
- **CDN Integration**: Static asset optimization for global distribution

## Security and Compliance

### Data Security Measures
- **Encryption at Rest**: Database encryption for sensitive meeting data
- **Secure Transmission**: HTTPS enforcement for all API communications
- **Input Validation**: Comprehensive data validation preventing injection attacks
- **File Upload Security**: Virus scanning and file type validation

### Privacy and Compliance Features
- **Data Retention Policies**: Configurable data lifecycle management
- **Audit Logging**: Comprehensive activity tracking for compliance requirements
- **User Consent Management**: GDPR-compliant data handling procedures
- **Access Control**: Role-based permissions with principle of least privilege

### Authentication Security
- **JWT Token Security**: Short-lived access tokens with refresh token rotation
- **Password Policies**: Configurable complexity requirements
- **Session Management**: Secure session handling with automatic timeout
- **Multi-factor Authentication**: Ready for MFA integration

## Development and Deployment

### Development Workflow
- **Git Integration**: Version control with branch-based development
- **Code Quality**: ESLint and TypeScript for frontend, Black and mypy for backend
- **Testing Framework**: Jest for frontend, pytest for backend testing
- **Documentation**: Automated API documentation with OpenAPI/Swagger

### Deployment Options
- **Docker Support**: Containerization for consistent deployment environments
- **Cloud Deployment**: AWS, Azure, and GCP compatibility
- **CI/CD Pipeline**: GitHub Actions and Azure DevOps integration
- **Environment Management**: Separate configurations for development, staging, and production

### Monitoring and Maintenance
- **Health Checks**: Automated system health monitoring endpoints
- **Error Tracking**: Structured logging with error aggregation
- **Performance Metrics**: Application performance monitoring integration
- **Database Maintenance**: Automated backup and maintenance procedures

## Team and Development

**Project Lead**: Shubham Bishnoi - AI Research Engineer, KPMG

**Development Team**:
- Ankit Sharma - Backend Development
- Gayathri Nair - Frontend Development
- Sashawat Kumar - AI Integration
- Yogitha Reddy - Database Design
- Lavanaya Singh - UI/UX Design
- Jehan Patel - Testing and QA
- Gauri Mehta - Documentation
- Pragya Jain - DevOps and Deployment
- Rashmi Gupta - Security and Compliance

**KPMG AI Research Team** - Strategic oversight and technical guidance

## License and Usage

This project is developed as part of KPMG's AI Research initiative. All rights reserved. The software is intended for internal use and evaluation purposes within KPMG and authorized client environments.

## Support and Documentation

- **Technical Documentation**: Complete API specification available in apiSpec.md
- **Architecture Details**: Comprehensive system documentation in COMPLETE_PROJECT_DOCUMENTATION.md
- **Issue Tracking**: Internal KPMG project management systems
- **Support Contact**: KPMG AI Research Team

---

**Built by the KPMG AI Research Team for Enterprise Meeting Intelligence**