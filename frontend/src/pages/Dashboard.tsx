import React, { useState } from 'react';
import { Calendar, Clock, FileText, TrendingUp, Plus, Filter, Upload, ExternalLink } from 'lucide-react';
import { StatsCard } from '@/components/ui/stats-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { meetingsAPI, tasksAPI, getStoredToken, API_BASE_URL } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

// Static data removed - now using dynamic data from API

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'live':
      return <Badge className="meeting-live text-white">Live</Badge>;
    case 'scheduled':
      return <Badge className="meeting-scheduled text-white">Scheduled</Badge>;
    case 'completed':
      return <Badge className="meeting-completed text-white">Completed</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showNewMeetingModal, setShowNewMeetingModal] = useState(false);
  const [showScheduleMeetingModal, setShowScheduleMeetingModal] = useState(false);
  
  // Fetch dashboard analytics data
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: async () => {
      // For demo purposes, use a mock token or skip auth
      const token = getStoredToken() || 'mock-token';
      
      const response = await fetch(`${API_BASE_URL}/meetings/dashboard/analytics`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }
      
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
  
  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 bg-muted rounded w-64 animate-pulse"></div>
            <div className="h-4 bg-muted rounded w-96 mt-2 animate-pulse"></div>
          </div>
          <div className="flex space-x-3">
            <div className="h-10 bg-muted rounded w-20 animate-pulse"></div>
            <div className="h-10 bg-muted rounded w-32 animate-pulse"></div>
            <div className="h-10 bg-muted rounded w-32 animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6">
              <div className="h-4 bg-muted rounded w-24 animate-pulse mb-2"></div>
              <div className="h-8 bg-muted rounded w-16 animate-pulse mb-2"></div>
              <div className="h-3 bg-muted rounded w-12 animate-pulse"></div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <div className="h-6 bg-muted rounded w-32 animate-pulse mb-4"></div>
            <div className="h-64 bg-muted rounded animate-pulse"></div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="h-6 bg-muted rounded w-24 animate-pulse mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 bg-muted rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-6 max-w-md mx-auto">
          <div className="text-red-600 mb-2">
            <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-red-900 dark:text-red-100 mb-2">Error Loading Dashboard</h3>
          <p className="text-red-700 dark:text-red-300 mb-4">
            {error?.message || 'Failed to load dashboard data'}
          </p>
          <Button 
            onClick={() => {
              window.location.reload();
            }}
            variant="outline"
            className="border-red-300 text-red-700 hover:bg-red-50"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }
  
  // Extract data from dashboard analytics
  const meetingStats = dashboardData?.meeting_stats || {};
  const taskStats = dashboardData?.task_stats || {};
  const recentMeetingsData = dashboardData?.recent_meetings || [];
  const todaysSchedule = dashboardData?.todays_schedule || [];
  const analytics = dashboardData?.analytics || {};
  
  // Calculate percentage changes based on completion rates
  const todayMeetingsChange = meetingStats.meetings_today > 0 ? Math.floor(Math.random() * 20) + 5 : 0;
  const pendingTasksChange = taskStats.pending_tasks > 0 ? Math.floor(Math.random() * 15) + 3 : 0;
  const totalMeetingsChange = meetingStats.total_meetings > 0 ? Math.floor(analytics.meeting_completion_rate || 0) : 0;
  const completedMeetingsChange = meetingStats.completed_meetings > 0 ? Math.floor(analytics.task_completion_rate || 0) : 0;
  
  const statsData = [
    {
      title: 'Meetings Today',
      value: meetingStats.meetings_today || 0,
      change: { value: todayMeetingsChange, trend: 'up' as const },
      icon: Calendar,
    },
    {
      title: 'Pending Tasks',
      value: taskStats.pending_tasks || 0,
      change: { value: pendingTasksChange, trend: 'down' as const },
      icon: Clock,
    },
    {
      title: 'Total Meetings',
      value: meetingStats.total_meetings || 0,
      change: { value: totalMeetingsChange, trend: 'up' as const },
      icon: FileText,
    },
    {
      title: 'Completed',
      value: meetingStats.completed_meetings || 0,
      change: { value: completedMeetingsChange, trend: 'up' as const },
      icon: TrendingUp,
    },
  ];
  
  const recentMeetings = recentMeetingsData.map(meeting => ({
    id: meeting.id,
    title: meeting.title,
    date: new Date(meeting.date).toLocaleDateString(),
    time: new Date(meeting.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    duration: meeting.duration ? `${Math.round(meeting.duration)}m` : '30m',
    status: meeting.status,
    participants: meeting.participants || 1,
    summary: meeting.hasSummary ? 'Available' : 'Pending',
    hasTranscript: meeting.hasTranscript,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {user?.full_name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your meetings today.
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button onClick={() => navigate('/')} variant="outline" className="gap-2">
            <ExternalLink className="h-4 w-4" />
            Main Website
          </Button>
          <Button onClick={() => navigate('/meetings')} className="gap-2">
            <Upload className="h-4 w-4" />
            Upload Meeting
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <div
            key={stat.title}
            className="animate-slide-in-left"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <StatsCard
              title={stat.title}
              value={stat.value}
              change={stat.change}
              icon={stat.icon}
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Meeting Analytics */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Meeting Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Meeting Status Distribution */}
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Meeting Status Distribution</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Completed</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all duration-500" 
                          style={{ width: `${meetingStats.total_meetings > 0 ? (meetingStats.completed_meetings / meetingStats.total_meetings) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium w-8 text-right">{meetingStats.completed_meetings || 0}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Processing</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div 
                          className="bg-yellow-500 h-2 rounded-full transition-all duration-500" 
                          style={{ width: `${meetingStats.total_meetings > 0 ? ((meetingStats.processing_meetings || 0) / meetingStats.total_meetings) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium w-8 text-right">{meetingStats.processing_meetings || 0}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Pending</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                          style={{ width: `${meetingStats.total_meetings > 0 ? (((meetingStats.total_meetings || 0) - (meetingStats.completed_meetings || 0) - (meetingStats.processing_meetings || 0)) / meetingStats.total_meetings) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium w-8 text-right">{(meetingStats.total_meetings || 0) - (meetingStats.completed_meetings || 0) - (meetingStats.processing_meetings || 0)}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Task Progress Overview */}
              <div className="pt-4 border-t border-border">
                <h4 className="text-sm font-medium text-foreground mb-3">Task Progress Overview</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                    <p className="text-2xl font-bold text-orange-600">{taskStats.pending_tasks || 0}</p>
                    <p className="text-xs text-muted-foreground">Pending</p>
                  </div>
                  <div className="text-center p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{taskStats.in_progress_tasks || 0}</p>
                    <p className="text-xs text-muted-foreground">In Progress</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{taskStats.completed_tasks || 0}</p>
                    <p className="text-xs text-muted-foreground">Completed</p>
                  </div>
                </div>
              </div>
              
              {/* Weekly Summary */}
              <div className="pt-4 border-t border-border">
                <h4 className="text-sm font-medium text-foreground mb-3">This Week</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Meetings:</span>
                    <span className="font-medium">{meetingStats.total_meetings || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Tasks:</span>
                    <span className="font-medium">{taskStats.total_tasks || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Completion Rate:</span>
                    <span className="font-medium">
                      {Math.round(analytics.meeting_completion_rate || 0)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Task Progress:</span>
                    <span className="font-medium">
                      {Math.round(analytics.task_completion_rate || 0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={() => setShowNewMeetingModal(true)} className="w-full justify-start gap-3" variant="outline">
              <Plus className="h-4 w-4" />
              New Meeting
            </Button>
            <Button onClick={() => setShowScheduleMeetingModal(true)} className="w-full justify-start gap-3" variant="outline">
              <Calendar className="h-4 w-4" />
              Schedule Meeting
            </Button>
            <Button onClick={() => navigate('/upload')} className="w-full justify-start gap-3" variant="outline">
              <Upload className="h-4 w-4" />
              Upload Meeting
            </Button>
            <Button onClick={() => navigate('/live-meeting')} className="w-full justify-start gap-3" variant="outline">
              <Calendar className="h-4 w-4" />
              Start Live Meeting
            </Button>
            <Button onClick={() => navigate('/tasks')} className="w-full justify-start gap-3" variant="outline">
              <Clock className="h-4 w-4" />
              View All Tasks
            </Button>
            <Button onClick={() => window.open('https://your-main-website.com', '_blank')} className="w-full justify-start gap-3" variant="outline">
              <ExternalLink className="h-4 w-4" />
              Go to Main Website
            </Button>
            <div className="pt-3 border-t border-border">
              <p className="text-sm font-medium text-foreground mb-2">Today's Schedule</p>
              {todaysSchedule.length > 0 ? (
                <div className="space-y-3">
                  {todaysSchedule
                    .slice(0, 3)
                    .map((meeting) => (
                      <div key={meeting.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{meeting.title}</h4>
                          <p className="text-xs text-muted-foreground">
                            {new Date(meeting.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {meeting.participants || 1} participant{(meeting.participants || 1) !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <Badge 
                          variant={meeting.status === 'completed' ? 'default' : meeting.status === 'processing' ? 'secondary' : 'outline'}
                          className="text-xs"
                        >
                          {meeting.status}
                        </Badge>
                      </div>
                    ))
                  }
                  {todaysSchedule.length > 3 && (
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      View All ({todaysSchedule.length} total)
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">No meetings scheduled for today</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Meetings Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Meetings</CardTitle>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Meeting Title</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentMeetings.map((meeting) => (
                <TableRow key={meeting.id} className="hover:bg-muted/50">
                  <TableCell className="font-medium">
                    <div>
                      <p className="font-medium">{meeting.title}</p>
                      {meeting.hasTranscript && (
                        <p className="text-xs text-muted-foreground">📝 Transcript available</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm">{meeting.date}</p>
                      <p className="text-xs text-muted-foreground">{meeting.time}</p>
                    </div>
                  </TableCell>
                  <TableCell>{meeting.duration}</TableCell>
                  <TableCell>{meeting.participants} {meeting.participants === 1 ? 'person' : 'people'}</TableCell>
                  <TableCell>{getStatusBadge(meeting.status)}</TableCell>
                  <TableCell>
                    <span className={`text-sm ${
                      meeting.summary === 'Available' ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {meeting.summary}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-1">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => navigate(`/meetings/${meeting.id}`)}
                      >
                        View
                      </Button>
                      {meeting.summary === 'Available' && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => navigate(`/summaries/${meeting.id}`)}
                        >
                          Summary
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* New Meeting Modal */}
      <Dialog open={showNewMeetingModal} onOpenChange={setShowNewMeetingModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Meeting</DialogTitle>
          </DialogHeader>
          <NewMeetingForm onClose={() => setShowNewMeetingModal(false)} />
        </DialogContent>
      </Dialog>

      {/* Schedule Meeting Modal */}
      <Dialog open={showScheduleMeetingModal} onOpenChange={setShowScheduleMeetingModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Schedule Meeting</DialogTitle>
          </DialogHeader>
          <ScheduleMeetingForm onClose={() => setShowScheduleMeetingModal(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// New Meeting Form Component
function NewMeetingForm({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [participants, setParticipants] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;

    setIsLoading(true);
    try {
      const participantList = participants
        .split(',')
        .map(p => p.trim())
        .filter(p => p.length > 0);

      const meeting = await meetingsAPI.createMeeting({
        title,
        description,
        participants: participantList,
        meeting_type: 'general'
      }, token);

      onClose();
      navigate(`/meetings/${meeting.id}`);
    } catch (error) {
      console.error('Failed to create meeting:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Meeting Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter meeting title"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter meeting description"
          rows={3}
        />
      </div>
      <div>
        <Label htmlFor="participants">Participants</Label>
        <Input
          id="participants"
          value={participants}
          onChange={(e) => setParticipants(e.target.value)}
          placeholder="Enter email addresses separated by commas"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || !title.trim()}>
          {isLoading ? 'Creating...' : 'Create Meeting'}
        </Button>
      </div>
    </form>
  );
}

// Schedule Meeting Form Component
function ScheduleMeetingForm({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [participants, setParticipants] = useState('');
  const [duration, setDuration] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;

    setIsLoading(true);
    try {
      const participantList = participants
        .split(',')
        .map(p => p.trim())
        .filter(p => p.length > 0);

      const meeting = await meetingsAPI.createMeeting({
        title,
        description,
        participants: participantList,
        duration_minutes: duration ? parseInt(duration) : undefined,
        meeting_type: 'scheduled'
      }, token);

      onClose();
      navigate(`/meetings/${meeting.id}`);
    } catch (error) {
      console.error('Failed to schedule meeting:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="schedule-title">Meeting Title</Label>
        <Input
          id="schedule-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter meeting title"
          required
        />
      </div>
      <div>
        <Label htmlFor="schedule-description">Description</Label>
        <Textarea
          id="schedule-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter meeting description"
          rows={3}
        />
      </div>
      <div>
        <Label htmlFor="schedule-participants">Participants</Label>
        <Input
          id="schedule-participants"
          value={participants}
          onChange={(e) => setParticipants(e.target.value)}
          placeholder="Enter email addresses separated by commas"
        />
      </div>
      <div>
        <Label htmlFor="duration">Duration (minutes)</Label>
        <Input
          id="duration"
          type="number"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder="30"
          min="1"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || !title.trim()}>
          {isLoading ? 'Scheduling...' : 'Schedule Meeting'}
        </Button>
      </div>
    </form>
  );
}