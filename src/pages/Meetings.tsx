import React from 'react';
import { Search, Filter, Calendar, Plus, MoreVertical, Users, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const meetings = [
  {
    id: 1,
    title: 'Team Standup',
    description: 'Daily team synchronization and progress updates',
    date: '2024-01-15',
    time: '09:00 AM',
    duration: '30 minutes',
    status: 'completed',
    participants: [
      { name: 'Shubham Bishnoi', avatar: '/api/placeholder/32/32' },
      { name: 'Ankit Sharma', avatar: '/api/placeholder/32/32' },
      { name: 'Gayathri Nair', avatar: '/api/placeholder/32/32' },
    ],
    tags: ['standup', 'engineering'],
    summary: 'Available',
    actions: 12,
  },
  {
    id: 2,
    title: 'Product Review Meeting',
    description: 'Quarterly product review and roadmap planning',
    date: '2024-01-15',
    time: '02:00 PM',
    duration: '45 minutes',
    status: 'live',
    participants: [
      { name: 'Sashawat Kumar', avatar: '/api/placeholder/32/32' },
      { name: 'Yogitha Reddy', avatar: '/api/placeholder/32/32' },
      { name: 'Lavanaya Singh', avatar: '/api/placeholder/32/32' },
      { name: 'Jehan Patel', avatar: '/api/placeholder/32/32' },
    ],
    tags: ['product', 'planning'],
    summary: 'In Progress',
    actions: 8,
  },
  {
    id: 3,
    title: 'Client Presentation',
    description: 'Q4 results presentation to key stakeholders',
    date: '2024-01-14',
    time: '11:00 AM',
    duration: '60 minutes',
    status: 'completed',
    participants: [
      { name: 'Gauri Mehta', avatar: '/api/placeholder/32/32' },
      { name: 'Pragya Jain', avatar: '/api/placeholder/32/32' },
    ],
    tags: ['client', 'presentation'],
    summary: 'Available',
    actions: 5,
  },
  {
    id: 4,
    title: 'Sprint Planning',
    description: 'Sprint 23 planning and task allocation',
    date: '2024-01-14',
    time: '03:30 PM',
    duration: '90 minutes',
    status: 'completed',
    participants: [
      { name: 'Rashmi Gupta', avatar: '/api/placeholder/32/32' },
      { name: 'Ankit Sharma', avatar: '/api/placeholder/32/32' },
      { name: 'Gayathri Nair', avatar: '/api/placeholder/32/32' },
      { name: 'Sashawat Kumar', avatar: '/api/placeholder/32/32' },
      { name: 'Yogitha Reddy', avatar: '/api/placeholder/32/32' },
    ],
    tags: ['sprint', 'planning', 'engineering'],
    summary: 'Available',
    actions: 15,
  },
  {
    id: 5,
    title: 'Design System Review',
    description: 'Monthly design system updates and new components',
    date: '2024-01-13',
    time: '10:00 AM',
    duration: '45 minutes',
    status: 'scheduled',
    participants: [
      { name: 'Lavanaya Singh', avatar: '/api/placeholder/32/32' },
      { name: 'Gauri Mehta', avatar: '/api/placeholder/32/32' },
    ],
    tags: ['design', 'ui/ux'],
    summary: 'Pending',
    actions: 0,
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

export default function Meetings() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filterStatus, setFilterStatus] = React.useState('all');
  const [filterTeam, setFilterTeam] = React.useState('all');

  const filteredMeetings = meetings.filter(meeting => {
    const matchesSearch = meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         meeting.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || meeting.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Meetings</h1>
          <p className="text-muted-foreground mt-1">
            Manage and review all your meetings
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Schedule Meeting
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search meetings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterTeam} onValueChange={setFilterTeam}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by team" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Teams</SelectItem>
                <SelectItem value="engineering">Engineering</SelectItem>
                <SelectItem value="product">Product</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Meetings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredMeetings.map((meeting, index) => (
          <Card 
            key={meeting.id} 
            className="hover:shadow-medium transition-all duration-200 cursor-pointer animate-slide-in-left"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{meeting.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{meeting.description}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem>View Summary</DropdownMenuItem>
                    <DropdownMenuItem>Export</DropdownMenuItem>
                    <DropdownMenuItem>Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Meeting Info */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{new Date(meeting.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{meeting.time}</span>
                  </div>
                </div>
                {getStatusBadge(meeting.status)}
              </div>

              {/* Participants */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div className="flex -space-x-2">
                    {meeting.participants.slice(0, 4).map((participant, i) => (
                      <Avatar key={i} className="h-6 w-6 border-2 border-background">
                        <AvatarImage src={participant.avatar} />
                        <AvatarFallback className="text-xs">
                          {participant.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {meeting.participants.length > 4 && (
                      <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center">
                        <span className="text-xs text-muted-foreground">
                          +{meeting.participants.length - 4}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {meeting.duration}
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {meeting.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Summary & Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="text-sm">
                  <span className="text-muted-foreground">Summary: </span>
                  <span className="font-medium">{meeting.summary}</span>
                </div>
                {meeting.actions > 0 && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Actions: </span>
                    <span className="font-medium text-primary">{meeting.actions}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMeetings.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No meetings found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or filter criteria
            </p>
            <Button>Schedule Your First Meeting</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}