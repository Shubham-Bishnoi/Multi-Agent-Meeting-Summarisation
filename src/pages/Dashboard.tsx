import React from 'react';
import { Calendar, Clock, FileText, TrendingUp, Plus, Filter } from 'lucide-react';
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

const statsData = [
  {
    title: 'Meetings Today',
    value: 8,
    change: { value: 12, trend: 'up' as const },
    icon: Calendar,
  },
  {
    title: 'Pending Actions',
    value: 23,
    change: { value: 8, trend: 'down' as const },
    icon: Clock,
  },
  {
    title: 'Summaries Generated',
    value: 156,
    change: { value: 15, trend: 'up' as const },
    icon: FileText,
  },
  {
    title: 'Avg Meeting Length',
    value: '34m',
    change: { value: 5, trend: 'down' as const },
    icon: TrendingUp,
  },
];

const recentMeetings = [
  {
    id: 1,
    title: 'Team Standup',
    date: '2024-01-15',
    duration: '30m',
    status: 'completed',
    participants: 8,
    summary: 'Available',
  },
  {
    id: 2,
    title: 'Product Review',
    date: '2024-01-15',
    duration: '45m',
    status: 'live',
    participants: 12,
    summary: 'In Progress',
  },
  {
    id: 3,
    title: 'Client Presentation',
    date: '2024-01-14',
    duration: '60m',
    status: 'completed',
    participants: 6,
    summary: 'Available',
  },
  {
    id: 4,
    title: 'Sprint Planning',
    date: '2024-01-14',
    duration: '90m',
    status: 'completed',
    participants: 10,
    summary: 'Available',
  },
];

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
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome back, John!</h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your meetings today.
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Schedule Meeting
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
            <Button className="w-full justify-start gap-3" variant="outline">
              <Calendar className="h-4 w-4" />
              Schedule Meeting
            </Button>
            <Button className="w-full justify-start gap-3" variant="outline">
              <FileText className="h-4 w-4" />
              Upload Audio
            </Button>
            <Button className="w-full justify-start gap-3" variant="outline">
              <Clock className="h-4 w-4" />
              View Pending Tasks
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