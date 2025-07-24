import React from 'react';
import { Calendar, Clock, FileText, TrendingUp, Plus, Filter, Upload } from 'lucide-react';
import { StatsCard } from '@/components/ui/stats-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { api } from '@/lib/api';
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
  
  // Fetch meetings data
  const { data: meetings = [], isLoading: meetingsLoading } = useQuery({
    queryKey: ['meetings'],
    queryFn: api.meetings.getAll,
  });
  
  // Fetch tasks data
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: api.tasks.getAll,
  });
  
  // Calculate stats from real data
  const todayMeetings = meetings.filter(meeting => {
    const today = new Date().toDateString();
    return new Date(meeting.created_at).toDateString() === today;
  }).length;
  
  const pendingTasks = tasks.filter(task => task.status === 'pending').length;
  const completedMeetings = meetings.filter(meeting => meeting.status === 'completed').length;
  
  const statsData = [
    {
      title: 'Meetings Today',
      value: todayMeetings,
      change: { value: 12, trend: 'up' as const },
      icon: Calendar,
    },
    {
      title: 'Pending Tasks',
      value: pendingTasks,
      change: { value: 8, trend: 'down' as const },
      icon: Clock,
    },
    {
      title: 'Total Meetings',
      value: meetings.length,
      change: { value: 15, trend: 'up' as const },
      icon: FileText,
    },
    {
      title: 'Completed',
      value: completedMeetings,
      change: { value: 5, trend: 'up' as const },
      icon: TrendingUp,
    },
  ];
  
  const recentMeetings = meetings.slice(0, 4).map(meeting => ({
    id: meeting.id,
    title: meeting.title,
    date: new Date(meeting.created_at).toLocaleDateString(),
    duration: '30m', // Default duration
    status: meeting.status,
    participants: 1, // Default participants
    summary: meeting.summary_id ? 'Available' : 'Pending',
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
        {/* Chart placeholder */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Meeting Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 bg-brand-gradient-subtle rounded-lg flex items-center justify-center">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 text-primary mx-auto mb-2" />
                <p className="text-lg font-medium text-foreground">Chart Coming Soon</p>
                <p className="text-sm text-muted-foreground">
                  Meeting trends and analytics will be displayed here
                </p>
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
            <Button onClick={() => navigate('/meetings')} className="w-full justify-start gap-3" variant="outline">
              <Upload className="h-4 w-4" />
              Upload Meeting
            </Button>
            <Button onClick={() => navigate('/live')} className="w-full justify-start gap-3" variant="outline">
              <Calendar className="h-4 w-4" />
              Start Live Meeting
            </Button>
            <Button onClick={() => navigate('/tasks')} className="w-full justify-start gap-3" variant="outline">
              <Clock className="h-4 w-4" />
              View All Tasks
            </Button>
            <div className="pt-3 border-t border-border">
              <p className="text-sm font-medium text-foreground mb-2">Today's Schedule</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">10:00 AM</span>
                  <span>Team Sync</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">2:00 PM</span>
                  <span>Client Call</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">4:30 PM</span>
                  <span>Review Meeting</span>
                </div>
              </div>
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
                <TableHead>Date</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentMeetings.map((meeting) => (
                <TableRow key={meeting.id} className="hover:bg-muted/50">
                  <TableCell className="font-medium">{meeting.title}</TableCell>
                  <TableCell>{new Date(meeting.date).toLocaleDateString()}</TableCell>
                  <TableCell>{meeting.duration}</TableCell>
                  <TableCell>{meeting.participants} people</TableCell>
                  <TableCell>{getStatusBadge(meeting.status)}</TableCell>
                  <TableCell>{meeting.summary}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}