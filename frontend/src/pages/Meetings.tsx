import React from 'react';
import { Search, Filter, Calendar, Plus, MoreVertical, Users, Clock } from 'lucide-react';
import { meetingsAPI, getStoredToken, Meeting } from '@/lib/api';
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

interface ExtendedMeeting extends Meeting {
  participants?: { name: string; avatar: string }[];
  actions?: number;
}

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
  const [meetings, setMeetings] = React.useState<ExtendedMeeting[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchMeetings = async () => {
      try {
        setLoading(true);
        const token = getStoredToken() || 'mock-token';
        const response = await meetingsAPI.getMeetings(token);
        // Transform API meetings to include UI-specific properties
        const extendedMeetings: ExtendedMeeting[] = response.map(meeting => ({
          ...meeting,
          participants: meeting.participants?.map((email, index) => ({
            name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            avatar: `/api/placeholder/32/32?seed=${email}`
          })),
          actions: 0, // Will be populated from actual task data
        }));
        setMeetings(extendedMeetings);
      } catch (err) {
        console.error('Error fetching meetings:', err);
        setError('Failed to load meetings');
        // Fallback to mock data
        setMeetings([
          {
            id: '1',
            title: 'Team Standup',
            description: 'Daily team synchronization and progress updates',
            status: 'completed',
            duration_minutes: 30,
            meeting_type: 'standup',
            participants: [
              { name: 'John Doe', avatar: '/api/placeholder/32/32' },
              { name: 'Jane Smith', avatar: '/api/placeholder/32/32' },
            ],
            tags: ['standup', 'engineering'],
            transcription_status: 'completed',
            summary_status: 'completed',
            task_extraction_status: 'completed',
            metadata: {},
            created_at: '2024-01-15T09:00:00Z',
            updated_at: '2024-01-15T09:30:00Z',
            user_id: 'user-1',
            actions: 12,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchMeetings();
  }, []);

  const filteredMeetings = meetings.filter(meeting => {
    const matchesSearch = meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (meeting.description && meeting.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || meeting.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading meetings...</p>
          </div>
        </div>
      </div>
    );
  }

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
                      <span>{new Date(meeting.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(meeting.created_at).toLocaleTimeString()}</span>
                    </div>
                  </div>
                {getStatusBadge(meeting.status)}
              </div>

              {/* Participants */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div className="flex -space-x-2">
                    {meeting.participants && meeting.participants.length > 0 ? (
                      meeting.participants.slice(0, 4).map((participant, i) => (
                        <Avatar key={i} className="h-6 w-6 border-2 border-background">
                          <AvatarImage src={participant.avatar} />
                          <AvatarFallback className="text-xs">
                            {participant.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">No participants</span>
                    )}
                    {meeting.participants && meeting.participants.length > 4 && (
                      <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center">
                        <span className="text-xs text-muted-foreground">
                          +{meeting.participants.length - 4}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {meeting.duration_minutes ? `${meeting.duration_minutes} minutes` : 'Duration not set'}
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {meeting.tags && meeting.tags.length > 0 ? (
                  meeting.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <Badge variant="secondary" className="text-xs">
                    No tags
                  </Badge>
                )}
              </div>

              {/* Summary & Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="text-sm">
                  <span className="text-muted-foreground">Summary: </span>
                  <span className="font-medium">{meeting.summary || 'No summary available'}</span>
                </div>
                {meeting.actions && meeting.actions > 0 && (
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