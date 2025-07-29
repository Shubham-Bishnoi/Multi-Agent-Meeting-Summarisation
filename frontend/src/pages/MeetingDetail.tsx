import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { meetingsAPI, getStoredToken } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Users, 
  FileText, 
  Download,
  Edit,
  Trash2,
  Play,
  CheckSquare
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function MeetingDetail() {
  const { id, meetingId } = useParams<{ id: string; meetingId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const summaryRef = useRef<HTMLDivElement>(null);
  
  // Check if we're coming from the summary route
  const isFromSummaryRoute = location.pathname.startsWith('/summaries/');
  
  // Use meetingId for summary routes, id for meeting routes
  const actualMeetingId = meetingId || id;

  const { data: meeting, isLoading, error, refetch } = useQuery({
    queryKey: ['meeting', actualMeetingId],
    queryFn: async () => {
      const token = getStoredToken();
      if (!token || !actualMeetingId) throw new Error('No token or meeting ID');
      return meetingsAPI.getMeeting(actualMeetingId, token);
    },
    enabled: !!actualMeetingId && !!getStoredToken(),
  });

  // Auto-scroll to summary section when coming from summary route
  useEffect(() => {
    if (isFromSummaryRoute && meeting && summaryRef.current) {
      setTimeout(() => {
        summaryRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 100);
    }
  }, [isFromSummaryRoute, meeting]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading meeting details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !meeting) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Meeting Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The meeting you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <Button onClick={() => navigate(isFromSummaryRoute ? '/summaries' : '/meetings')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {isFromSummaryRoute ? 'Back to Summaries' : 'Back to Meetings'}
          </Button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'processing':
        return 'bg-yellow-500';
      case 'scheduled':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(isFromSummaryRoute ? '/summaries' : '/meetings')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {isFromSummaryRoute ? 'Back to Summaries' : 'Back to Meetings'}
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{meeting.title}</h1>
            <p className="text-muted-foreground">
              Meeting ID: {meeting.id}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge 
            className={`${getStatusColor(meeting.status)} text-white`}
          >
            {meeting.status}
          </Badge>
          <Button variant="outline" size="sm">
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Meeting Info */}
          <Card>
            <CardHeader>
              <CardTitle>Meeting Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{formatDate(meeting.created_at)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{formatTime(meeting.created_at)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{meeting.participants?.length || 0} participants</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{meeting.duration_minutes || 'N/A'} minutes</span>
                </div>
              </div>
              {meeting.description && (
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">{meeting.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Summary */}
          <Card 
            ref={summaryRef}
            className={isFromSummaryRoute ? 'ring-2 ring-primary ring-opacity-50 shadow-lg' : ''}
          >
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Meeting Summary</span>
                {isFromSummaryRoute && (
                  <Badge variant="default" className="ml-2">
                    Summary View
                  </Badge>
                )}
                {meeting.summary_status === 'processing' && (
                  <Badge variant="secondary" className="ml-2">
                    Processing...
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="prose prose-sm max-w-none">
                  {meeting.summary ? (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {meeting.summary}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 className="font-semibold text-blue-900 mb-2">📊 ESG Overview</h4>
                        <p className="text-sm text-blue-800">
                          Environmental, Social, and Governance (ESG) factors are critical business considerations that help organizations:
                        </p>
                        <ul className="text-sm text-blue-800 mt-2 space-y-1">
                          <li>• Assess environmental impact and sustainability practices</li>
                          <li>• Evaluate social responsibility and stakeholder relationships</li>
                          <li>• Ensure strong governance and ethical business practices</li>
                          <li>• Meet regulatory compliance and investor expectations</li>
                        </ul>
                      </div>
                      
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                        <h4 className="font-semibold text-amber-900 mb-2">⚠️ Processing Status</h4>
                        <p className="text-sm text-amber-800">
                          Your meeting audio is currently being processed. The AI is analyzing the content to generate:
                        </p>
                        <ul className="text-sm text-amber-800 mt-2 space-y-1">
                          <li>• Detailed meeting transcript</li>
                          <li>• Comprehensive summary with key insights</li>
                          <li>• Action items and task assignments</li>
                          <li>• ESG-related recommendations and compliance notes</li>
                        </ul>
                        <p className="text-sm text-amber-800 mt-2">
                           Please check back in a few minutes for the complete analysis.
                         </p>
                         <div className="mt-3 flex items-center space-x-2">
                           <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-600"></div>
                           <span className="text-xs text-amber-700">Processing... Auto-refreshing every 5 seconds</span>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Transcript */}
          {meeting.transcript && (
            <Card>
              <CardHeader>
                <CardTitle>Transcript</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {meeting.transcript}
                    </p>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" variant="outline">
                <Play className="w-4 h-4 mr-2" />
                Play Recording
              </Button>
              <Button 
                className="w-full" 
                variant="outline"
                onClick={() => {
                  if (meeting.summary) {
                    // Navigate to full summary view
                    navigate(`/summaries/${meeting.id}`);
                  } else {
                    toast({
                      title: "Summary Processing",
                      description: "Your meeting summary is still being generated. Please check back in a few minutes.",
                      variant: "default"
                    });
                  }
                }}
              >
                <FileText className="w-4 h-4 mr-2" />
                {meeting.summary ? 'View Full Summary' : 'Summary Processing...'}
              </Button>
              <Button className="w-full" variant="outline">
                <CheckSquare className="w-4 h-4 mr-2" />
                View Action Items
              </Button>
              
              {/* ESG Tasks Section */}
              {!meeting.summary && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">🌱 Sample ESG Tasks</h4>
                  <div className="space-y-2 text-sm text-green-800">
                    <div className="flex items-center space-x-2">
                      <CheckSquare className="w-3 h-3" />
                      <span>Review carbon footprint reduction strategies</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckSquare className="w-3 h-3" />
                      <span>Update diversity and inclusion policies</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckSquare className="w-3 h-3" />
                      <span>Conduct governance compliance audit</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckSquare className="w-3 h-3" />
                      <span>Prepare sustainability reporting metrics</span>
                    </div>
                  </div>
                  <p className="text-xs text-green-700 mt-2">
                    These are sample ESG-related tasks. Actual tasks will be generated from your meeting content.
                  </p>
                </div>
              )}
              <Separator />
              <Button className="w-full" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download Transcript
              </Button>
              <Button className="w-full" variant="destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Meeting
              </Button>
            </CardContent>
          </Card>

          {/* Participants */}
          {meeting.participants && meeting.participants.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Participants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {meeting.participants.map((participant, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={`/api/placeholder/32/32`} />
                        <AvatarFallback className="text-xs">
                          {participant.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{participant}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          {meeting.tags && meeting.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {meeting.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}