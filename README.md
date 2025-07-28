# AI Meeting Summarization Platform

![Platform Screenshots](./RESORCES/Screenshot%202025-07-18%20at%2010.50.25%20AM.png)

## 🎯 Project Overview

**Summarize. Assign. Track.** is a comprehensive AI-powered meeting management platform developed by KPMG's AI Research team. The platform leverages cutting-edge AI technologies to automatically transcribe meetings, generate intelligent summaries, extract actionable tasks, and facilitate team collaboration.

![Dashboard View](./RESORCES/Screenshot%202025-07-18%20at%2011.24.55%20AM.png)

## 🎪 Use Cases

### 1. Corporate Meeting Management
- Automatic transcription of team meetings, board meetings, and client calls
- Real-time meeting recording with live transcript generation
- Post-meeting summary distribution to stakeholders

### 2. Task & Project Management
- Automatic extraction of action items from meeting discussions
- Task assignment with due dates and priority levels
- Progress tracking and team collaboration

### 3. Knowledge Management
- Searchable meeting archives with AI-powered search
- Historical meeting data analysis and insights
- Integration with existing business tools and workflows

### 4. Compliance & Documentation
- Accurate meeting records for regulatory compliance
- Audit trails for decision-making processes
- Automated documentation generation

## 🏗️ System Architecture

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

## 🚀 Features

### Frontend (React + TypeScript)
- **Modern Dashboard**: Clean and intuitive interface
- **Meeting Management**: Schedule, view, and manage meetings
- **Task Assignment**: Create and assign tasks from meetings
- **Team Collaboration**: Manage team members and roles
- **Real-time Updates**: Live meeting status and notifications
- **Responsive Design**: Works seamlessly on all devices

### Backend (FastAPI + Python)
- **RESTful API**: Clean and documented API endpoints
- **Meeting CRUD**: Complete meeting lifecycle management
- **Task Management**: Assign and track tasks
- **User Management**: Handle profiles and team members
- **CORS Support**: Configured for frontend integration
- **Interactive Docs**: Auto-generated API documentation

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Shadcn/ui** for UI components
- **React Router** for navigation
- **Lucide React** for icons

### Backend
- **FastAPI** for high-performance API
- **Uvicorn** ASGI server
- **Pydantic** for data validation
- **SQLAlchemy** for database ORM
- **PostgreSQL** support
- **JWT Authentication** ready

## 📁 Project Structure

```
Summarize. Assign. Track./
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utilities and helpers
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
├── backend/                 # FastAPI backend application
│   ├── main.py             # Main FastAPI application
│   ├── requirements.txt    # Python dependencies
│   ├── venv/              # Python virtual environment
│   └── README.md          # Backend documentation
├── RESORCES/               # Project resources and assets
└── README.md              # This file
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.8+
- **Git**

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Access the application**:
   - Frontend: http://localhost:5173

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Activate virtual environment**:
   ```bash
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the API server**:
   ```bash
   python main.py
   ```

5. **Access the API**:
   - API: http://localhost:8000
   - Interactive docs: http://localhost:8000/docs
   - Alternative docs: http://localhost:8000/redoc

## 📋 Available Scripts

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Backend
- `python main.py` - Start FastAPI server
- `uvicorn main:app --reload` - Start with auto-reload
- `pip freeze > requirements.txt` - Update dependencies

## 🔗 API Endpoints

### Health Check
- `GET /` - Welcome message
- `GET /health` - Health check

### Meetings
- `GET /api/meetings` - Get all meetings
- `POST /api/meetings` - Create meeting
- `GET /api/meetings/{id}` - Get specific meeting
- `PUT /api/meetings/{id}` - Update meeting
- `DELETE /api/meetings/{id}` - Delete meeting

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks/{id}` - Get specific task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create user

## 🌟 Key Features in Detail

### Meeting Management
- Schedule and organize meetings
- Track participants and attendance
- Meeting status management
- Integration with calendar systems

### Task Assignment
- Create tasks from meeting discussions
- Assign tasks to team members
- Set due dates and priorities
- Track task completion status

### Team Collaboration
- Manage team member profiles
- Role-based access control
- Team performance analytics
- Communication tools

## 🔮 Roadmap

### Phase 1 (Current)
- ✅ Basic frontend interface
- ✅ FastAPI backend setup
- ✅ CRUD operations for meetings, tasks, users
- ✅ Repository structure

### Phase 2 (Next)
- 🔄 Database integration (PostgreSQL)
- 🔄 User authentication and authorization
- 🔄 Real-time updates with WebSockets
- 🔄 File upload for meeting documents

### Phase 3 (Future)
- 📋 AI-powered meeting summarization
- 📋 Automatic task extraction from transcripts
- 📋 Calendar integration
- 📋 Mobile application
- 📋 Advanced analytics and reporting

## 👥 Team

- **Shubham Bishnoi** - AI Research Engineer, KPMG
- **Ankit Sharma** - Team Member
- **Gayathri Nair** - Team Member
- **Sashawat Kumar** - Team Member
- **Yogitha Reddy** - Team Member
- **Lavanaya Singh** - Team Member
- **Jehan Patel** - Team Member
- **Gauri Mehta** - Team Member
- **Pragya Jain** - Team Member
- **Rashmi Gupta** - Team Member

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices for frontend
- Use PEP 8 style guide for Python backend
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

## 📄 License

This project is part of the KPMG AI Research initiative.

## 🔗 Links

- **Repository**: [GitHub](https://github.com/Shubham-Bishnoi/Summarize.-Assign.-Track.)
- **Frontend Demo**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

---

**Built with  by the KPMG AI Research Team**