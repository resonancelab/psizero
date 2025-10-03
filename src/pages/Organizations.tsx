import { useState, useEffect } from "react";
import { ListPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CreateOrganizationDialog } from "@/components/CreateOrganizationDialog";
import { OrganizationSwitcher } from "@/components/OrganizationSwitcher";
import { useOrganizationContext } from "@/contexts/OrganizationContext";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import psiZeroApi from "@/lib/api";
import { Building, Settings, Users, Plus, Mail, UserPlus, Trash2, Crown, Shield, Eye, Edit, User, CreditCard, Key } from "lucide-react";

interface OrganizationMember {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: 'owner' | 'admin' | 'member';
  status: 'active' | 'pending' | 'suspended';
  joined_at: string;
  last_active?: string;
}

interface PendingInvite {
  id: string;
  email: string;
  role: 'admin' | 'member';
  invited_at: string;
  invited_by: string;
  status: 'pending' | 'expired';
}

interface AccountProfile {
  first_name: string;
  last_name: string;
  company: string;
  title: string;
  bio: string;
  phone: string;
  location: string;
}

interface AccountStats {
  totalApiCalls: number;
  activeApiKeys: number;
  organizationsCount: number;
  memberSince: string;
  lastLogin: string;
}

export default function Organizations() {
  const { organizations, currentOrganization, isLoading } = useOrganizationContext();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);
  
  // Organization settings form
  const [orgSettings, setOrgSettings] = useState({
    name: '',
    description: '',
    slug: '',
    is_active: true
  });
  
  // Invite form
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'member' as 'admin' | 'member'
  });

  // Account profile form
  const [accountProfile, setAccountProfile] = useState({
    first_name: '',
    last_name: '',
    company: '',
    title: '',
    bio: '',
    phone: '',
    location: ''
  });

  // Account stats
  const [accountStats, setAccountStats] = useState({
    totalApiCalls: 0,
    activeApiKeys: 0,
    organizationsCount: 0,
    memberSince: '',
    lastLogin: ''
  });

  // Load members and invites when current organization changes, load account data on mount
  useEffect(() => {
    if (currentOrganization) {
      loadMembers();
      loadPendingInvites();
      setOrgSettings({
        name: currentOrganization.name,
        description: currentOrganization.description || '',
        slug: currentOrganization.slug,
        is_active: currentOrganization.is_active
      });
    }
    loadAccountData();
  }, [currentOrganization]);

  const loadAccountData = async () => {
    try {
      // Load account profile
      const profileResponse = await psiZeroApi.client.get('/user/profile');
      if (!profileResponse.error && profileResponse.data) {
        setAccountProfile(profileResponse.data as AccountProfile);
      } else if (profileResponse.status === 404) {
        console.log('User profile endpoint not available, using fallback data');
        // Use fallback data if endpoint doesn't exist
        setAccountProfile({
          first_name: '',
          last_name: '',
          company: '',
          title: '',
          bio: '',
          phone: '',
          location: ''
        });
      }

      // Load account stats
      const statsResponse = await psiZeroApi.client.get('/user/stats');
      if (!statsResponse.error && statsResponse.data) {
        setAccountStats(statsResponse.data as AccountStats);
      } else if (statsResponse.status === 404) {
        console.log('User stats endpoint not available, using fallback data');
        // Use fallback data if endpoint doesn't exist
        setAccountStats({
          totalApiCalls: 0,
          activeApiKeys: 0,
          organizationsCount: organizations.length,
          memberSince: user?.created_at || new Date().toISOString(),
          lastLogin: new Date().toISOString()
        });
      }
    } catch (error) {
      console.log('Account endpoints not available, using fallback data');
      // Graceful fallback for missing endpoints
      setAccountProfile({
        first_name: '',
        last_name: '',
        company: '',
        title: '',
        bio: '',
        phone: '',
        location: ''
      });
      setAccountStats({
        totalApiCalls: 0,
        activeApiKeys: 0,
        organizationsCount: organizations.length,
        memberSince: user?.created_at || new Date().toISOString(),
        lastLogin: new Date().toISOString()
      });
    }
  };

  const handleAccountProfileSave = async () => {
    try {
      const response = await psiZeroApi.client.put('/user/profile', accountProfile);

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Profile Updated",
        description: "Your account profile has been saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update account profile",
        variant: "destructive",
      });
    }
  };

  const loadMembers = async () => {
    if (!currentOrganization) return;
    
    setMembersLoading(true);
    try {
      const response = await psiZeroApi.client.get(`/organizations/${currentOrganization.id}/members`);
      if (!response.error && response.data) {
        setMembers(response.data as OrganizationMember[]);
      } else if (response.status === 404) {
        // Endpoint not implemented yet - show mock data
        console.log('Members endpoint not available, using fallback data');
        setMembers([
          {
            id: 'user-1',
            email: user?.email || 'you@example.com',
            first_name: 'You',
            last_name: '',
            role: 'owner',
            status: 'active',
            joined_at: new Date().toISOString()
          }
        ]);
      }
    } catch (error) {
      console.log('Members endpoint not available, using fallback data');
      // Fallback to show current user as owner
      setMembers([
        {
          id: 'user-1',
          email: user?.email || 'you@example.com',
          first_name: 'You',
          last_name: '',
          role: 'owner',
          status: 'active',
          joined_at: new Date().toISOString()
        }
      ]);
    } finally {
      setMembersLoading(false);
    }
  };

  const loadPendingInvites = async () => {
    if (!currentOrganization) return;
    
    try {
      const response = await psiZeroApi.client.get(`/organizations/${currentOrganization.id}/invites`);
      if (!response.error && response.data) {
        setPendingInvites(response.data as PendingInvite[]);
      } else if (response.status === 404) {
        // Endpoint not implemented yet
        console.log('Invites endpoint not available, using empty array');
        setPendingInvites([]);
      }
    } catch (error) {
      console.log('Invites endpoint not available, using empty array');
      setPendingInvites([]);
    }
  };

  const handleInviteUser = async () => {
    if (!currentOrganization || !inviteForm.email) return;

    try {
      const response = await psiZeroApi.client.post(`/organizations/${currentOrganization.id}/invites`, {
        email: inviteForm.email,
        role: inviteForm.role
      });

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${inviteForm.email}`,
      });

      setInviteForm({ email: '', role: 'member' });
      setShowInviteDialog(false);
      loadPendingInvites();
    } catch (error) {
      toast({
        title: "Feature Coming Soon",
        description: "User invitation functionality will be available soon",
        variant: "default",
      });
      setShowInviteDialog(false);
    }
  };

  const handleUpdateMemberRole = async (memberId: string, newRole: string) => {
    if (!currentOrganization) return;

    try {
      const response = await psiZeroApi.client.put(`/organizations/${currentOrganization.id}/members/${memberId}`, {
        role: newRole
      });

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Role Updated",
        description: "Member role has been updated successfully",
      });

      loadMembers();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update member role",
        variant: "destructive",
      });
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!currentOrganization) return;
    
    if (!confirm('Are you sure you want to remove this member from the organization?')) {
      return;
    }

    try {
      const response = await psiZeroApi.client.delete(`/organizations/${currentOrganization.id}/members/${memberId}`);

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Member Removed",
        description: "Member has been removed from the organization",
      });

      loadMembers();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove member",
        variant: "destructive",
      });
    }
  };

  const handleUpdateOrganization = async () => {
    if (!currentOrganization) return;

    try {
      const response = await psiZeroApi.client.put(`/organizations/${currentOrganization.id}`, orgSettings);

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Organization Updated",
        description: "Organization settings have been saved",
      });

      setShowSettingsDialog(false);
      // Refresh organization data
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update organization",
        variant: "destructive",
      });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner': return <Crown className="h-4 w-4 text-yellow-600" />;
      case 'admin': return <Shield className="h-4 w-4 text-blue-600" />;
      default: return <Eye className="h-4 w-4 text-gray-600" />;
    }
  };

  const canManageMembers = currentOrganization?.role === 'owner' || currentOrganization?.role === 'admin';

  return (
    <ListPage
      title="Account & Organizations"
      description="Manage your account, organizations, team members, and collaborate effectively"
      actions={
        <div className="flex space-x-2">
          <CreateOrganizationDialog>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Organization
            </Button>
          </CreateOrganizationDialog>
        </div>
      }
      filters={
        <div className="flex items-center space-x-4">
          <OrganizationSwitcher />
          {currentOrganization && (
            <div className="text-sm text-muted-foreground">
              Your role: <Badge variant="secondary" className="capitalize">{currentOrganization.role}</Badge>
            </div>
          )}
        </div>
      }
    >
      {currentOrganization && (
        <div className="space-y-6">
          <Tabs defaultValue="account" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="account">My Account</TabsTrigger>
              <TabsTrigger value="overview">Organization</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
              <TabsTrigger value="invites">Invites</TabsTrigger>
              <TabsTrigger value="settings" disabled={!canManageMembers}>Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="account" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Account Profile */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <User className="h-5 w-5 mr-2" />
                      Personal Information
                    </CardTitle>
                    <CardDescription>
                      Update your personal details and profile information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="first_name">First Name</Label>
                        <Input
                          id="first_name"
                          value={accountProfile.first_name}
                          onChange={(e) => setAccountProfile({...accountProfile, first_name: e.target.value})}
                          placeholder="Enter your first name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="last_name">Last Name</Label>
                        <Input
                          id="last_name"
                          value={accountProfile.last_name}
                          onChange={(e) => setAccountProfile({...accountProfile, last_name: e.target.value})}
                          placeholder="Enter your last name"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground">
                        Contact support to change your email address
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company">Company</Label>
                        <Input
                          id="company"
                          value={accountProfile.company}
                          onChange={(e) => setAccountProfile({...accountProfile, company: e.target.value})}
                          placeholder="Your company name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="title">Job Title</Label>
                        <Input
                          id="title"
                          value={accountProfile.title}
                          onChange={(e) => setAccountProfile({...accountProfile, title: e.target.value})}
                          placeholder="Your job title"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Input
                        id="bio"
                        value={accountProfile.bio}
                        onChange={(e) => setAccountProfile({...accountProfile, bio: e.target.value})}
                        placeholder="Brief description about yourself"
                      />
                    </div>

                    <Button onClick={handleAccountProfileSave} className="w-full">
                      Save Profile Changes
                    </Button>
                  </CardContent>
                </Card>

                {/* Account Statistics */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <CreditCard className="h-5 w-5 mr-2" />
                      Account Overview
                    </CardTitle>
                    <CardDescription>
                      Your account statistics and usage information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                      <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm font-medium">Total API Calls</span>
                        <Badge variant="secondary">{accountStats.totalApiCalls.toLocaleString()}</Badge>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm font-medium">Active API Keys</span>
                        <Badge variant="secondary">{accountStats.activeApiKeys}</Badge>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm font-medium">Organizations</span>
                        <Badge variant="secondary">{organizations.length}</Badge>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm font-medium">Member Since</span>
                        <span className="text-sm text-muted-foreground">
                          {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <h4 className="font-medium mb-3">Quick Actions</h4>
                      <div className="space-y-2">
                        <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                          <a href="/user-settings">
                            <Settings className="h-4 w-4 mr-2" />
                            User Settings & Preferences
                          </a>
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                          <a href="/billing">
                            <CreditCard className="h-4 w-4 mr-2" />
                            Billing & Subscription
                          </a>
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                          <a href="/api-keys">
                            <Key className="h-4 w-4 mr-2" />
                            Manage API Keys
                          </a>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="overview" className="space-y-4">
              <StandardCard
                title={currentOrganization.name}
                description={currentOrganization.description || "No description provided"}
                icon={Building}
                actions={
                  canManageMembers && (
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => setShowSettingsDialog(true)}>
                        <Settings className="h-4 w-4 mr-2" />
                        Settings
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setShowInviteDialog(true)}>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Invite Member
                      </Button>
                    </div>
                  )
                }
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">Slug</Badge>
                    <span className="font-mono text-sm">{currentOrganization.slug}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">Role</Badge>
                    <span className="capitalize flex items-center space-x-1">
                      {getRoleIcon(currentOrganization.role)}
                      <span>{currentOrganization.role}</span>
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">Status</Badge>
                    <span>{currentOrganization.is_active ? "Active" : "Inactive"}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">Members</Badge>
                    <span>{members.length}</span>
                  </div>
                </div>
              </StandardCard>
            </TabsContent>

            <TabsContent value="members" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Organization Members</h3>
                {canManageMembers && (
                  <Button onClick={() => setShowInviteDialog(true)}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Invite Member
                  </Button>
                )}
              </div>

              {membersLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="animate-pulse flex space-x-4">
                          <div className="rounded-full bg-muted h-10 w-10"></div>
                          <div className="flex-1 space-y-2 py-1">
                            <div className="h-4 bg-muted rounded w-3/4"></div>
                            <div className="h-4 bg-muted rounded w-1/2"></div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((member) => (
                    <Card key={member.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <Avatar>
                              <AvatarFallback>
                                {((member.first_name || member.email || 'U').charAt(0) +
                                  (member.last_name || member.email || 'U').charAt(1)).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">
                                {member.first_name && member.last_name 
                                  ? `${member.first_name} ${member.last_name}` 
                                  : member.email}
                              </div>
                              <div className="text-sm text-muted-foreground">{member.email}</div>
                              <div className="text-xs text-muted-foreground">
                                Joined {new Date(member.joined_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-1">
                              {getRoleIcon(member.role)}
                              <Badge variant={member.role === 'owner' ? 'default' : 'secondary'}>
                                {member.role}
                              </Badge>
                            </div>
                            <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                              {member.status}
                            </Badge>
                            {canManageMembers && member.role !== 'owner' && (
                              <div className="flex space-x-1">
                                <Select
                                  value={member.role}
                                  onValueChange={(value) => handleUpdateMemberRole(member.id, value)}
                                >
                                  <SelectTrigger className="w-20 h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="member">Member</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRemoveMember(member.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="invites" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Pending Invitations</h3>
                {canManageMembers && (
                  <Button onClick={() => setShowInviteDialog(true)}>
                    <Mail className="h-4 w-4 mr-2" />
                    Send Invite
                  </Button>
                )}
              </div>

              {pendingInvites.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Mail className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No pending invitations</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {pendingInvites.map((invite) => (
                    <Card key={invite.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{invite.email}</div>
                            <div className="text-sm text-muted-foreground">
                              Invited {new Date(invite.invited_at).toLocaleDateString()} by {invite.invited_by}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary">{invite.role}</Badge>
                            <Badge variant={invite.status === 'pending' ? 'default' : 'destructive'}>
                              {invite.status}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Organization Settings</CardTitle>
                  <CardDescription>
                    Manage your organization's basic information and settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="org-name">Organization Name</Label>
                      <Input
                        id="org-name"
                        value={orgSettings.name}
                        onChange={(e) => setOrgSettings({...orgSettings, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="org-slug">Slug</Label>
                      <Input
                        id="org-slug"
                        value={orgSettings.slug}
                        onChange={(e) => setOrgSettings({...orgSettings, slug: e.target.value})}
                        placeholder="organization-slug"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="org-description">Description</Label>
                    <Input
                      id="org-description"
                      value={orgSettings.description}
                      onChange={(e) => setOrgSettings({...orgSettings, description: e.target.value})}
                      placeholder="Brief description of your organization"
                    />
                  </div>
                  <Button onClick={handleUpdateOrganization}>
                    Save Changes
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}

      <div className="space-y-4 mt-8">
        <h2 className="text-lg font-semibold">All Organizations</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <StandardCard key={i} title="" description="" loading>
                <></>
              </StandardCard>
            ))}
          </div>
        ) : organizations.length === 0 ? (
          <StandardCard title="No organizations yet">
            <div className="text-center p-6">
              <Building className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">
                Create your first organization to get started with team collaboration.
              </p>
              <CreateOrganizationDialog>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Organization
                </Button>
              </CreateOrganizationDialog>
            </div>
          </StandardCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {organizations.map((org) => (
              <StandardCard
                key={org.id}
                title={org.name}
                description={org.description || "No description"}
                badge={{ text: org.role, variant: "secondary" }}
                className={org.id === currentOrganization?.id ? "ring-2 ring-primary" : ""}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm text-muted-foreground">
                    /{org.slug}
                  </span>
                  <Badge variant={org.is_active ? "default" : "secondary"}>
                    {org.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </StandardCard>
            ))}
          </div>
        )}
      </div>

      {/* Invite Member Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send an invitation to join {currentOrganization?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Email Address</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="member@example.com"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({...inviteForm, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invite-role">Role</Label>
              <Select value={inviteForm.role} onValueChange={(value: 'admin' | 'member') => setInviteForm({...inviteForm, role: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleInviteUser} disabled={!inviteForm.email}>
              Send Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Organization Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Organization Settings</DialogTitle>
            <DialogDescription>
              Update your organization's basic information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="settings-name">Organization Name</Label>
              <Input
                id="settings-name"
                value={orgSettings.name}
                onChange={(e) => setOrgSettings({...orgSettings, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-description">Description</Label>
              <Input
                id="settings-description"
                value={orgSettings.description}
                onChange={(e) => setOrgSettings({...orgSettings, description: e.target.value})}
                placeholder="Brief description of your organization"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-slug">Slug</Label>
              <Input
                id="settings-slug"
                value={orgSettings.slug}
                onChange={(e) => setOrgSettings({...orgSettings, slug: e.target.value})}
                placeholder="organization-slug"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSettingsDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateOrganization}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ListPage>
  );
}