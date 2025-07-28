import React from 'react';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Upload, 
  Play, 
  Pause, 
  Square, 
  Download,
  Plus,
  User,
  Clock,
  CheckSquare2
} from 'lucide-react';
import { tasksAPI, liveMeetingAPI, getStoredToken, Task, Meeting } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

interface TranscriptMessage {
  id: number;
  speaker: string;
  time: string;
  text: string;
  confidence: number;
}

interface ActionItem {
  id: string;
  task: string;
  assignee: string;
  status: string;
  priority: string;
}

interface Participant {
  name: string;
  role?: string;
  status: 'speaking' | 'listening';
  avatar?: string;
}

export default function LiveMeeting() {
  const [isRecording, setIsRecording] = React.useState(false);
  const [isMicOn, setIsMicOn] = React.useState(true);
  const [isVideoOn, setIsVideoOn] = React.useState(true);
  const [newActionItem, setNewActionItem] = React.useState('');
  const [newActionAssignee, setNewActionAssignee] = React.useState('');
  const [meetingDuration, setMeetingDuration] = React.useState(0);
  const [currentMeeting, setCurrentMeeting] = React.useState<Meeting | null>(null);
  const [meetingParticipants, setMeetingParticipants] = React.useState<Participant[]>([]);
  const [transcriptMessages, setTranscriptMessages] = React.useState<TranscriptMessage[]>([]);
  const [actionItems, setActionItems] = React.useState<ActionItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [liveSummary, setLiveSummary] = React.useState<string[]>([]);
  const [wsConnection, setWsConnection] = React.useState<WebSocket | null>(null);

  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRecording && currentMeeting) {
      timer = setInterval(() => {
        setMeetingDuration(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRecording, currentMeeting]);

  // Initialize meeting on component mount
  React.useEffect(() => {
    const initializeMeeting = async () => {
      const token = getStoredToken();
      if (!token) return;

      try {
        setIsLoading(true);
        // Start a new live meeting
        const meeting = await liveMeetingAPI.startMeeting(
          'Live Meeting Session',
          [],
          'Real-time meeting session',
          token
        );
        setCurrentMeeting(meeting);
        
        // Initialize participants (you can extend this to get real participants)
        setMeetingParticipants([
          { name: 'You', status: 'speaking' },
        ]);
        
        // Connect to WebSocket for live transcript
        const ws = liveMeetingAPI.connectToLiveTranscript(meeting.id, token);
        setWsConnection(ws);
        
        ws.onmessage = (event) => {
          const data = JSON.parse(event.data);
          if (data.type === 'transcript') {
            setTranscriptMessages(prev => [...prev, {
              id: Date.now(),
              speaker: data.speaker || 'Unknown',
              time: new Date().toLocaleTimeString(),
              text: data.text,
              confidence: data.confidence || 0.9
            }]);
          } else if (data.type === 'summary_update') {
            setLiveSummary(data.summary || []);
          }
        };
        
        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
        };
        
      } catch (error) {
        console.error('Failed to initialize meeting:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeMeeting();
    
    // Cleanup on unmount
    return () => {
      if (wsConnection) {
        wsConnection.close();
      }
    };
  }, []);

  const handleStartRecording = async () => {
    if (!currentMeeting) return;
    
    try {
      setIsRecording(true);
      setMeetingDuration(0);
      
      // Add a mock transcript message to show recording started
      setTranscriptMessages(prev => [...prev, {
        id: Date.now(),
        speaker: 'System',
        time: new Date().toLocaleTimeString(),
        text: 'Recording started. Meeting is now being transcribed in real-time.',
        confidence: 1.0
      }]);
      
      // Simulate live transcript updates (in real implementation, this would come from WebSocket)
      const simulateTranscript = () => {
        const sampleMessages = [
          { speaker: 'John Doe', text: 'Good morning everyone, let\'s start today\'s meeting.' },
          { speaker: 'Jane Smith', text: 'Thanks John. I\'d like to discuss the quarterly results first.' },
          { speaker: 'Mike Johnson', text: 'The numbers look promising. We\'ve exceeded our targets by 15%.' },
          { speaker: 'Sarah Wilson', text: 'That\'s excellent news. What about the action items from last week?' },
          { speaker: 'John Doe', text: 'Let me go through them one by one. First, the marketing campaign launch.' }
        ];
        
        let messageIndex = 0;
        const interval = setInterval(() => {
          if (messageIndex < sampleMessages.length && isRecording) {
            const message = sampleMessages[messageIndex];
            setTranscriptMessages(prev => [...prev, {
              id: Date.now() + messageIndex,
              speaker: message.speaker,
              time: new Date().toLocaleTimeString(),
              text: message.text,
              confidence: 0.85 + Math.random() * 0.15
            }]);
            messageIndex++;
          } else {
            clearInterval(interval);
          }
        }, 8000 + Math.random() * 4000); // Random interval between 8-12 seconds
      };
      
      // Start simulating transcript after a short delay
      setTimeout(simulateTranscript, 3000);
      
    } catch (error) {
      console.error('Failed to start recording:', error);
      setIsRecording(false);
    }
  };

  const handleStopRecording = async () => {
    const token = getStoredToken();
    if (!currentMeeting || !token) return;
    
    try {
      setIsRecording(false);
      
      // Add system message about ending recording
      setTranscriptMessages(prev => [...prev, {
        id: Date.now(),
        speaker: 'System',
        time: new Date().toLocaleTimeString(),
        text: 'Recording stopped. Generating meeting summary and creating history entry...',
        confidence: 1.0
      }]);
      
      // End the meeting via API
      await liveMeetingAPI.endMeeting(currentMeeting.id, token);
      
      // Generate summary automatically
      setTimeout(async () => {
        try {
          const summary = await liveMeetingAPI.generateLiveSummary(
            currentMeeting.id,
            'bullet_points',
            token
          );
          setLiveSummary(summary.summary || []);
          
          // Add success message
          setTranscriptMessages(prev => [...prev, {
            id: Date.now(),
            speaker: 'System',
            time: new Date().toLocaleTimeString(),
            text: 'Meeting summary generated successfully! Check the Summaries section for the complete summary.',
            confidence: 1.0
          }]);
          
        } catch (error) {
          console.error('Failed to generate summary:', error);
          setTranscriptMessages(prev => [...prev, {
            id: Date.now(),
            speaker: 'System',
            time: new Date().toLocaleTimeString(),
            text: 'Meeting ended successfully. Summary generation failed - please try again later.',
            confidence: 1.0
          }]);
        }
      }, 2000);
      
      if (wsConnection) {
        wsConnection.close();
      }
      
    } catch (error) {
      console.error('Failed to end meeting:', error);
      setTranscriptMessages(prev => [...prev, {
        id: Date.now(),
        speaker: 'System',
        time: new Date().toLocaleTimeString(),
        text: 'Error ending meeting. Please try again.',
        confidence: 1.0
      }]);
    }
  };

  const handleGenerateLiveSummary = async () => {
    const token = getStoredToken();
    if (!currentMeeting || !token) return;
    
    try {
      const summary = await liveMeetingAPI.generateLiveSummary(
        currentMeeting.id,
        'bullet_points',
        token
      );
      setLiveSummary(summary.summary || []);
    } catch (error) {
      console.error('Failed to generate live summary:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddActionItem = async () => {
    if (newActionItem.trim() && newActionAssignee.trim() && currentMeeting) {
      try {
        const token = getStoredToken();
        if (!token) return;
        
        const newTask: ActionItem = {
          id: Date.now().toString(),
          task: newActionItem,
          assignee: newActionAssignee,
          status: 'pending',
          priority: 'medium',
        };
        setActionItems(prev => [...prev, newTask]);
        setNewActionItem('');
        setNewActionAssignee('');
        
        // Create task via API using the real meeting ID
        try {
          const dueDate = new Date();
          dueDate.setDate(dueDate.getDate() + 7); // Default to 7 days from now
          
          await tasksAPI.createTask(
            currentMeeting.id,
            newActionItem,
            'Action item created during live meeting',
            newActionAssignee,
            dueDate.toISOString(),
            'medium',
            token
          );
        } catch (error) {
          console.error('Failed to create task:', error);
          // Task creation failed, but we keep the local action item
        }
      } catch (error) {
        console.error('Error adding action item:', error);
      }
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-6 animate-fade-in">
      {/* Main Content */}
      <div className="flex-1 flex flex-col space-y-6">
        {/* Meeting Header */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">
                  {currentMeeting?.title || 'Live Meeting Session'}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {isRecording ? `Recording • Duration: ${formatTime(meetingDuration)}` : 
                   currentMeeting ? 'Meeting ready to start' : 'Initializing meeting...'}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                {isRecording && (
                  <Badge className="meeting-live text-white gap-2">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse-soft" />
                    Recording
                  </Badge>
                )}
                <div className="flex space-x-2">
                  <Button
                    variant={isMicOn ? "default" : "destructive"}
                    size="sm"
                    onClick={() => setIsMicOn(!isMicOn)}
                    disabled={isLoading}
                  >
                    {isMicOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant={isVideoOn ? "default" : "destructive"}
                    size="sm"
                    onClick={() => setIsVideoOn(!isVideoOn)}
                    disabled={isLoading}
                  >
                    {isVideoOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant={isRecording ? "destructive" : "default"}
                    size="sm"
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    disabled={isLoading || !currentMeeting}
                  >
                    {isRecording ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Transcript */}
        <Card className="flex-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>Live Transcript</CardTitle>
              <div className="flex space-x-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Upload className="h-4 w-4" />
                      Upload Audio
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Upload Audio File</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                        <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Drop your audio file here or click to browse
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Supports MP3, WAV, M4A files up to 100MB
                        </p>
                      </div>
                      <Button className="w-full">Process Audio</Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-96 px-6">
              <div className="space-y-4">
                {transcriptMessages.length > 0 ? (
                  transcriptMessages.map((message) => (
                    <div key={message.id} className="flex space-x-3 py-2">
                      <div className="flex-shrink-0">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src="/api/placeholder/32/32" />
                          <AvatarFallback className="text-xs">
                            {message.speaker.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-sm">{message.speaker}</span>
                          <span className="text-xs text-muted-foreground">{message.time}</span>
                          <Badge 
                            variant="secondary" 
                            className="text-xs"
                          >
                            {Math.round(message.confidence * 100)}% confidence
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground leading-relaxed">
                          {message.text}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <Mic className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground">
                        {isRecording ? 'Listening for speech...' : 
                         currentMeeting ? 'Start recording to see live transcript' : 
                         'Initializing meeting...'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="flex space-x-3">
          <Button 
            className="gap-2" 
            onClick={handleGenerateLiveSummary}
            disabled={!currentMeeting || !isRecording}
          >
            <Play className="h-4 w-4" />
            Generate Live Summary
          </Button>
          <Button 
            variant="outline" 
            className="gap-2"
            disabled={!currentMeeting || !isRecording}
          >
            <CheckSquare2 className="h-4 w-4" />
            Extract Tasks
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-80 space-y-6">
        {/* Participants */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Participants ({meetingParticipants.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {meetingParticipants.map((participant, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="relative">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={participant.avatar} />
                    <AvatarFallback className="text-xs">
                      {participant.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div 
                    className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background ${
                      participant.status === 'speaking' ? 'status-online' : 'status-offline'
                    }`}
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{participant.name}</p>
                  <p className="text-xs text-muted-foreground">{participant.role}</p>
                </div>
                {participant.status === 'speaking' && (
                  <Badge className="status-online text-white text-xs">Speaking</Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Live Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Live Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {liveSummary.length > 0 ? (
                <div className="bg-brand-gradient-subtle p-3 rounded-lg">
                  <p className="text-sm font-medium mb-2">Key Topics Discussed:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {liveSummary.map((item, index) => (
                      <li key={index}>• {item}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="bg-muted/50 p-3 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">
                    {isRecording ? 'Summary will be generated automatically...' : 'Start recording to generate live summary'}
                  </p>
                </div>
              )}
              <div className="text-xs text-muted-foreground">
                {isRecording ? 'Summary updates automatically during recording' : 'Summary available during live recording'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Items */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Action Items</CardTitle>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="gap-2">
                    <Plus className="h-3 w-3" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Action Item</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="task">Task Description</Label>
                      <Textarea
                        id="task"
                        placeholder="Describe the action item..."
                        value={newActionItem}
                        onChange={(e) => setNewActionItem(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="assignee">Assign To</Label>
                      <Input
                        id="assignee"
                        placeholder="Participant name..."
                        value={newActionAssignee}
                        onChange={(e) => setNewActionAssignee(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleAddActionItem} className="w-full">
                      Add Action Item
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {actionItems.map((item) => (
                <div key={item.id} className="space-y-2">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium flex-1">{item.task}</p>
                    <Badge 
                      variant={item.status === 'completed' ? 'default' : 'secondary'}
                      className="text-xs ml-2"
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    <span>{item.assignee}</span>
                    <Badge 
                      variant={item.priority === 'high' ? 'destructive' : 
                              item.priority === 'medium' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {item.priority}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}