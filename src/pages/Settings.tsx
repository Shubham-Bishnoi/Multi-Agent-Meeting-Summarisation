import React from 'react';
import { Save, Key, Users, Bell, Webhook, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const teamMembers = [
  { id: 1, name: 'Shubham Bishnoi', email: 'shubham@company.com', role: 'Admin', status: 'active' },
  { id: 2, name: 'Ankit Sharma', email: 'ankit@company.com', role: 'Member', status: 'active' },
  { id: 3, name: 'Gayathri Nair', email: 'gayathri@company.com', role: 'Member', status: 'active' },
  { id: 4, name: 'Sashawat Kumar', email: 'sashawat@company.com', role: 'Member', status: 'invited' },
];

export default function Settings() {
  const [showApiKeys, setShowApiKeys] = React.useState({
    openai: false,
    whisper: false,
    langchain: false,
  });

  const [notifications, setNotifications] = React.useState({
    email: true,
    slack: false,
    desktop: true,
    meetings: true,
    summaries: true,
    tasks: false,
  });

  const [integrations, setIntegrations] = React.useState({
    zoom: true,
    googleMeet: false,
    slack: true,
    teams: false,
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account, team, and integration settings
        </p>
      </div>

      <Tabs defaultValue="api-keys" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        {/* API Keys Tab */}
        <TabsContent value="api-keys" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                API Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="openai-key">OpenAI API Key</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="openai-key"
                      type={showApiKeys.openai ? "text" : "password"}
                      placeholder="sk-..."
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowApiKeys(prev => ({ ...prev, openai: !prev.openai }))}
                    >
                      {showApiKeys.openai ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Used for meeting summaries and task extraction
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="whisper-key">Whisper API Key</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="whisper-key"
                      type={showApiKeys.whisper ? "text" : "password"}
                      placeholder="whisper_..."
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowApiKeys(prev => ({ ...prev, whisper: !prev.whisper }))}
                    >
                      {showApiKeys.whisper ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Used for audio transcription
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="langchain-key">LangChain API Key</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="langchain-key"
                      type={showApiKeys.langchain ? "text" : "password"}
                      placeholder="lc_..."
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowApiKeys(prev => ({ ...prev, langchain: !prev.langchain }))}
                    >
                      {showApiKeys.langchain ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Used for advanced AI processing workflows
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button className="gap-2">
                  <Save className="h-4 w-4" />
                  Save API Keys
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Tab */}
        <TabsContent value="team" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Management
                </CardTitle>
                <Button>Invite Member</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {teamMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarImage src="/api/placeholder/40/40" />
                        <AvatarFallback>
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge variant={member.role === 'Admin' ? 'default' : 'secondary'}>
                        {member.role}
                      </Badge>
                      <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                        {member.status}
                      </Badge>
                      <Button variant="outline" size="sm">
                        Manage
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Delivery Methods</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-notifications">Email Notifications</Label>
                      <p className="text-xs text-muted-foreground">Receive notifications via email</p>
                    </div>
                    <Switch
                      id="email-notifications"
                      checked={notifications.email}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, email: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="slack-notifications">Slack Notifications</Label>
                      <p className="text-xs text-muted-foreground">Receive notifications in Slack</p>
                    </div>
                    <Switch
                      id="slack-notifications"
                      checked={notifications.slack}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, slack: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="desktop-notifications">Desktop Notifications</Label>
                      <p className="text-xs text-muted-foreground">Show browser notifications</p>
                    </div>
                    <Switch
                      id="desktop-notifications"
                      checked={notifications.desktop}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, desktop: checked }))
                      }
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Notification Types</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="meeting-notifications">Meeting Updates</Label>
                      <p className="text-xs text-muted-foreground">When meetings start, end, or are scheduled</p>
                    </div>
                    <Switch
                      id="meeting-notifications"
                      checked={notifications.meetings}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, meetings: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="summary-notifications">Summary Completed</Label>
                      <p className="text-xs text-muted-foreground">When meeting summaries are ready</p>
                    </div>
                    <Switch
                      id="summary-notifications"
                      checked={notifications.summaries}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, summaries: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="task-notifications">Task Assignments</Label>
                      <p className="text-xs text-muted-foreground">When tasks are assigned or due</p>
                    </div>
                    <Switch
                      id="task-notifications"
                      checked={notifications.tasks}
                      onCheckedChange={(checked) => 
                        setNotifications(prev => ({ ...prev, tasks: checked }))
                      }
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Webhook className="h-5 w-5" />
                Integrations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
                        <span className="text-white text-sm font-bold">Z</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Zoom</h4>
                        <p className="text-xs text-muted-foreground">Video conferencing</p>
                      </div>
                    </div>
                    <Switch
                      checked={integrations.zoom}
                      onCheckedChange={(checked) => 
                        setIntegrations(prev => ({ ...prev, zoom: checked }))
                      }
                    />
                  </div>
                  {integrations.zoom && (
                    <Badge variant="default" className="text-xs">Connected</Badge>
                  )}
                </div>

                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
                        <span className="text-white text-sm font-bold">G</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Google Meet</h4>
                        <p className="text-xs text-muted-foreground">Video conferencing</p>
                      </div>
                    </div>
                    <Switch
                      checked={integrations.googleMeet}
                      onCheckedChange={(checked) => 
                        setIntegrations(prev => ({ ...prev, googleMeet: checked }))
                      }
                    />
                  </div>
                  {!integrations.googleMeet && (
                    <Button variant="outline" size="sm">Connect</Button>
                  )}
                </div>

                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-500 rounded flex items-center justify-center">
                        <span className="text-white text-sm font-bold">S</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Slack</h4>
                        <p className="text-xs text-muted-foreground">Team communication</p>
                      </div>
                    </div>
                    <Switch
                      checked={integrations.slack}
                      onCheckedChange={(checked) => 
                        setIntegrations(prev => ({ ...prev, slack: checked }))
                      }
                    />
                  </div>
                  {integrations.slack && (
                    <Badge variant="default" className="text-xs">Connected</Badge>
                  )}
                </div>

                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                        <span className="text-white text-sm font-bold">T</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Microsoft Teams</h4>
                        <p className="text-xs text-muted-foreground">Video conferencing</p>
                      </div>
                    </div>
                    <Switch
                      checked={integrations.teams}
                      onCheckedChange={(checked) => 
                        setIntegrations(prev => ({ ...prev, teams: checked }))
                      }
                    />
                  </div>
                  {!integrations.teams && (
                    <Button variant="outline" size="sm">Connect</Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}