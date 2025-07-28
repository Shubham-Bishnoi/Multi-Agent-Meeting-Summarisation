export const API_BASE_URL = 'http://localhost:8000/api';

// Types
export interface User {
  id: string;
  email: string;
  full_name: string;
  company?: string;
  role?: string;
  department?: string;
  timezone: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login?: string;
  avatar_url?: string;
  subscription_plan: string;
  preferences: Record<string, any>;
}

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  participants: string[];
  tags: string[];
  duration_minutes?: number;
  meeting_type: string;
  user_id: string;
  transcript?: string;
  summary?: string;
  audio_file_path?: string;
  status: string;
  created_at: string;
  updated_at: string;
  transcription_status: string;
  summary_status: string;
  task_extraction_status: string;
  metadata: Record<string, any>;
}

export interface Summary {
  id: string;
  meeting_id: string;
  content: string;
  summary_type: 'executive' | 'bullet_points' | 'action_items';
  key_points: string[];
  decisions: string[];
  action_items: string[];
  participants: string[];
  topics: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  created_at: string;
}

export interface Task {
  id: string;
  meeting_id: string;
  title: string;
  description?: string;
  assigned_to?: string;
  due_date?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  confidence_score?: number;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  user: User;
}

// Auth API
export const authAPI = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Login failed' }));
      throw new Error(errorData.detail || 'Login failed');
    }
    
    return response.json();
  },

  async signup(email: string, password: string, fullName: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        full_name: fullName,
        company: 'Default Company',
        role: 'User',
        department: 'General',
        timezone: 'UTC',
        preferences: {}
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Signup failed' }));
      throw new Error(errorData.detail || errorData.message || 'Signup failed');
    }
    
    return response.json();
  },

  async getCurrentUser(token: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to get current user');
    }
    
    return response.json();
  },

  async updateProfile(profileData: Partial<User>, token: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      throw new Error('Failed to update profile');
    }

    return response.json();
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refresh_token: refreshToken,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Token refresh failed');
    }
    
    return response.json();
  },
};

// Meetings API
export const meetingsAPI = {
  async uploadAudio(file: File, title: string, description?: string, token?: string): Promise<Meeting> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    if (description) formData.append('description', description);

    const response = await fetch(`${API_BASE_URL}/meetings/upload`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Failed to upload audio');
    }
    
    return response.json();
  },

  async getMeetings(token: string, skip = 0, limit = 10): Promise<Meeting[]> {
    const response = await fetch(`${API_BASE_URL}/meetings/?skip=${skip}&limit=${limit}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to get meetings');
    }
    
    return response.json();
  },

  async createMeeting(meetingData: {
    title: string;
    description?: string;
    participants?: string[];
    tags?: string[];
    duration_minutes?: number;
    meeting_type?: string;
  }, token: string): Promise<Meeting> {
    const response = await fetch(`${API_BASE_URL}/meetings/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(meetingData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create meeting');
    }
    
    return response.json();
  },

  async getMeeting(id: string, token: string): Promise<Meeting> {
    const response = await fetch(`${API_BASE_URL}/meetings/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to get meeting');
    }
    
    return response.json();
  },

  async transcribeMeeting(id: string, token: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/meetings/${id}/transcribe`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to start transcription');
    }
    
    return response.json();
  },
};

// Summary API
export const summaryAPI = {
  async generateSummary(
    meetingId: string, 
    summaryType: 'executive' | 'bullet_points' | 'action_items',
    token: string
  ): Promise<Summary> {
    const response = await fetch(`${API_BASE_URL}/summary/generate/${meetingId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary_type: summaryType,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to generate summary');
    }
    
    return response.json();
  },

  async getSummary(meetingId: string, token: string): Promise<Summary> {
    const response = await fetch(`${API_BASE_URL}/summary/${meetingId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to get summary');
    }
    
    return response.json();
  },
};

// Tasks API
export const tasksAPI = {
  async extractTasks(meetingId: string, token: string): Promise<{ message: string; tasks_extracted: number }> {
    const response = await fetch(`${API_BASE_URL}/tasks/extract/${meetingId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to extract tasks');
    }
    
    return response.json();
  },

  async getTasks(token: string, skip = 0, limit = 10): Promise<Task[]> {
    const response = await fetch(`${API_BASE_URL}/tasks/?skip=${skip}&limit=${limit}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to get tasks');
    }
    
    return response.json();
  },

  async updateTaskStatus(taskId: string, status: Task['status'], token: string): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/status`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update task status');
    }
    
    return response.json();
  },

  async createTask(
    meetingId: string,
    title: string,
    description: string,
    assignedTo: string,
    dueDate: string,
    priority: 'low' | 'medium' | 'high',
    token: string
  ): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/tasks/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        meeting_id: meetingId,
        title,
        description,
        assigned_to: assignedTo,
        due_date: dueDate,
        priority,
        status: 'pending'
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create task');
    }
    
    return response.json();
  },
};

// Live Meeting API
export const liveMeetingAPI = {
  async startMeeting(
    title: string,
    participants: string[] = [],
    description?: string,
    token?: string
  ): Promise<Meeting> {
    const response = await fetch(`${API_BASE_URL}/live-meeting/meetings/start`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        participants,
        description,
        scheduled_time: new Date().toISOString(),
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to start meeting');
    }
    
    return response.json();
  },

  async endMeeting(meetingId: string, token: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/live-meeting/meetings/${meetingId}/end`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to end meeting');
    }
    
    return response.json();
  },

  async getLiveMeetingStatus(meetingId: string, token: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/live-meeting/meetings/${meetingId}/live-status`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to get live meeting status');
    }
    
    return response.json();
  },

  async generateLiveSummary(
    meetingId: string,
    summaryType: 'executive' | 'bullet_points' | 'action_items',
    token: string
  ): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/live-meeting/meetings/${meetingId}/actions/summarize-now`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary_type: summaryType,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to generate live summary');
    }
    
    return response.json();
  },

  // WebSocket connection for live transcript
  connectToLiveTranscript(meetingId: string, token: string): WebSocket {
    const wsUrl = `ws://localhost:8002/api/live-meeting/meetings/${meetingId}/live-transcript`;
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      // Send authentication token
      ws.send(JSON.stringify({ type: 'auth', token }));
    };
    
    return ws;
  },
};

// Auth utilities
export const getStoredToken = () => localStorage.getItem('access_token');
export const getStoredRefreshToken = () => localStorage.getItem('refresh_token');
export const setStoredTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('access_token', accessToken);
  localStorage.setItem('refresh_token', refreshToken);
};
export const clearStoredTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};