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

const transcriptMessages = [
  { id: 1, speaker: 'John Doe', time: '14:32:12', text: 'Good afternoon everyone, let\'s start with our quarterly review.', confidence: 0.95 },
  { id: 2, speaker: 'Sarah Wilson', time: '14:32:25', text: 'Thanks John. I have the metrics ready to present.', confidence: 0.92 },
  { id: 3, speaker: 'Mike Johnson', time: '14:32:40', text: 'Before we dive in, can we review last quarter\'s action items?', confidence: 0.88 },
  { id: 4, speaker: 'John Doe', time: '14:33:05', text: 'Absolutely. Sarah, can you pull up the previous meeting summary?', confidence: 0.94 },
  { id: 5, speaker: 'Sarah Wilson', time: '14:33:18', text: 'Sure, I have it here. We completed 8 out of 10 action items.', confidence: 0.91 },
  { id: 6, speaker: 'Emma Taylor', time: '14:33:45', text: 'That\'s great progress. What were the two items we didn\'t complete?', confidence: 0.89 },
];

const actionItems = [
  { id: 1, task: 'Update API documentation', assignee: 'Mike Johnson', status: 'pending', priority: 'high' },
  { id: 2, task: 'Schedule client demo', assignee: 'Sarah Wilson', status: 'completed', priority: 'medium' },
  { id: 3, task: 'Review Q4 budget allocation', assignee: 'John Doe', status: 'pending', priority: 'high' },
  { id: 4, task: 'Prepare sprint retrospective', assignee: 'Emma Taylor', status: 'in-progress', priority: 'low' },
];

const meetingParticipants = [
  { name: 'John Doe', role: 'Product Manager', status: 'speaking', avatar: '/api/placeholder/32/32' },
  { name: 'Sarah Wilson', role: 'Designer', status: 'listening', avatar: '/api/placeholder/32/32' },
  { name: 'Mike Johnson', role: 'Developer', status: 'listening', avatar: '/api/placeholder/32/32' },
  { name: 'Emma Taylor', role: 'QA Engineer', status: 'listening', avatar: '/api/placeholder/32/32' },
];

export default function LiveMeeting() {
  const [isRecording, setIsRecording] = React.useState(true);
  const [isMicOn, setIsMicOn] = React.useState(true);
  const [isVideoOn, setIsVideoOn] = React.useState(true);
  const [newActionItem, setNewActionItem] = React.useState('');
  const [newActionAssignee, setNewActionAssignee] = React.useState('');
  const [meetingDuration, setMeetingDuration] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setMeetingDuration(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddActionItem = () => {
    if (newActionItem.trim() && newActionAssignee.trim()) {
      // Here you would typically add to your state management
      setNewActionItem('');
      setNewActionAssignee('');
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
                <CardTitle className="text-xl">Product Review Meeting</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Started at 2:30 PM • Duration: {formatTime(meetingDuration)}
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
                  >
                    {isMicOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant={isVideoOn ? "default" : "destructive"}
                    size="sm"
                    onClick={() => setIsVideoOn(!isVideoOn)}
                  >
                    {isVideoOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant={isRecording ? "destructive" : "default"}
                    size="sm"
                    onClick={() => setIsRecording(!isRecording)}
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
                {transcriptMessages.map((message) => (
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
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="flex space-x-3">
          <Button className="gap-2">
            <Play className="h-4 w-4" />
            Start Summarization
          </Button>
          <Button variant="outline" className="gap-2">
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
              <div className="bg-brand-gradient-subtle p-3 rounded-lg">
                <p className="text-sm font-medium mb-2">Key Topics Discussed:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Q4 performance review</li>
                  <li>• Action items from last quarter</li>
                  <li>• Budget allocation discussion</li>
                </ul>
              </div>
              <div className="text-xs text-muted-foreground">
                Summary updates every 2 minutes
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