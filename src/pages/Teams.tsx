import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { 
  PlusIcon, 
  MoreHorizontalIcon,
  UserIcon,
  MailIcon,
  ShieldIcon,
  UsersIcon,
  CrownIcon,
  SettingsIcon,
  TrashIcon
} from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "member";
  avatar?: string;
  lastActive: string;
  joinedDate: string;
  status: "active" | "invited" | "inactive";
}

const Teams = () => {
  const [members, setMembers] = useState<TeamMember[]>([
    {
      id: "1",
      name: "Shubham Bishnoi",
      email: "shubham.bishnoi@company.com",
      role: "owner",
      lastActive: "2 minutes ago",
      joinedDate: "2023-01-15",
      status: "active"
    },
    {
      id: "2", 
      name: "Ankit Sharma",
      email: "ankit.sharma@company.com",
      role: "admin",
      lastActive: "1 hour ago",
      joinedDate: "2023-02-20",
      status: "active"
    },
    {
      id: "3",
      name: "Gayathri Nair",
      email: "gayathri.nair@company.com", 
      role: "member",
      lastActive: "3 hours ago",
      joinedDate: "2023-03-10",
      status: "active"
    },
    {
      id: "4",
      name: "Yogitha Reddy",
      email: "yogitha.reddy@company.com",
      role: "member",
      lastActive: "1 day ago",
      joinedDate: "2023-03-15",
      status: "active"
    },
    {
      id: "5",
      name: "Jehan Patel",
      email: "jehan.patel@company.com",
      role: "member",
      lastActive: "Never",
      joinedDate: "2024-01-10",
      status: "invited"
    }
  ]);

  const [newMember, setNewMember] = useState({ email: "", role: "member" });
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const handleInviteMember = () => {
    if (!newMember.email) return;

    const member: TeamMember = {
      id: Date.now().toString(),
      name: newMember.email.split('@')[0],
      email: newMember.email,
      role: newMember.role as "member" | "admin",
      lastActive: "Never",
      joinedDate: new Date().toISOString().split('T')[0],
      status: "invited"
    };

    setMembers(prev => [...prev, member]);
    setNewMember({ email: "", role: "member" });
    setIsInviteOpen(false);
    
    toast({
      title: "Invitation sent",
      description: `Invitation sent to ${member.email}`,
    });
  };

  const handleRoleChange = (memberId: string, newRole: string) => {
    setMembers(prev => prev.map(member => 
      member.id === memberId 
        ? { ...member, role: newRole as "owner" | "admin" | "member" }
        : member
    ));
    
    toast({
      title: "Role updated",
      description: "Team member role has been updated.",
    });
  };

  const handleRemoveMember = (memberId: string) => {
    setMembers(prev => prev.filter(member => member.id !== memberId));
    
    toast({
      title: "Member removed",
      description: "Team member has been removed from the team.",
    });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "owner": return <CrownIcon className="w-4 h-4 text-yellow-500" />;
      case "admin": return <ShieldIcon className="w-4 h-4 text-blue-500" />;
      default: return <UserIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "owner": return "default";
      case "admin": return "secondary";
      default: return "outline";
    }
  };

  const teamStats = [
    { label: "Total Members", value: members.length.toString(), icon: <UsersIcon className="w-5 h-5" /> },
    { label: "Active This Week", value: members.filter(m => m.status === "active").length.toString(), icon: <UserIcon className="w-5 h-5" /> },
    { label: "Pending Invites", value: members.filter(m => m.status === "invited").length.toString(), icon: <MailIcon className="w-5 h-5" /> },
    { label: "Admins", value: members.filter(m => m.role === "admin" || m.role === "owner").length.toString(), icon: <ShieldIcon className="w-5 h-5" /> }
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Team Management</h1>
          <p className="text-muted-foreground">Manage your team members and their permissions</p>
        </div>
        
        <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusIcon className="w-4 h-4 mr-2" />
              Invite Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite Team Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="colleague@company.com"
                  value={newMember.email}
                  onChange={(e) => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select value={newMember.role} onValueChange={(value) => setNewMember(prev => ({ ...prev, role: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">Member</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex space-x-2">
                <Button onClick={handleInviteMember} className="flex-1">
                  Send Invitation
                </Button>
                <Button variant="outline" onClick={() => setIsInviteOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Team Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {teamStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="text-primary">{stat.icon}</div>
                <div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Team Members */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UsersIcon className="w-5 h-5" />
            <span>Team Members</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium">{member.name}</h3>
                      {getRoleIcon(member.role)}
                    </div>
                    <div className="text-sm text-muted-foreground">{member.email}</div>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <span>Joined {member.joinedDate}</span>
                      <span>•</span>
                      <span>Last active {member.lastActive}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Badge variant={member.status === "active" ? "default" : member.status === "invited" ? "secondary" : "outline"}>
                    {member.status}
                  </Badge>
                  
                  <Badge variant={getRoleBadgeVariant(member.role)}>
                    {member.role}
                  </Badge>

                  {member.role !== "owner" && (
                    <div className="flex items-center space-x-2">
                      <Select 
                        value={member.role} 
                        onValueChange={(value) => handleRoleChange(member.id, value)}
                      >
                        <SelectTrigger className="w-24 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="member">Member</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemoveMember(member.id)}
                        className="h-8 w-8 p-0"
                      >
                        <TrashIcon className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Settings */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <SettingsIcon className="w-5 h-5" />
            <span>Team Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Team Name</h3>
              <p className="text-sm text-muted-foreground">Acme Corporation Team</p>
            </div>
            <Button variant="outline">Edit</Button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Default Role for New Members</h3>
              <p className="text-sm text-muted-foreground">New invites will have this role by default</p>
            </div>
            <Select defaultValue="member">
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Team Domain</h3>
              <p className="text-sm text-muted-foreground">company.com</p>
            </div>
            <Button variant="outline">Manage</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Teams;