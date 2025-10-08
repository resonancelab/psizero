import { useState } from "react";
import { ListPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateOrganizationDialog } from "@/components/CreateOrganizationDialog";
import { OrganizationSwitcher } from "@/components/OrganizationSwitcher";
import { useOrganizationContext } from "@/contexts/OrganizationContext";
import { useAuth } from "@/hooks/useAuth";
import { Building, Plus, User, CreditCard, Settings, Key, Mail, UserPlus, Loader2 } from "lucide-react";
import { featureFlags } from "@/config/features";

// Import modular hooks and components
import { useOrganizationData } from "./organizations/hooks/useOrganizationData";
import { useAccountData } from "./organizations/hooks/useAccountData";
import {
  useInviteFormValidation,
  useOrganizationSettingsValidation,
  useAccountProfileValidation
} from "./organizations/hooks/useFormValidation";
import { MemberCard } from "./organizations/components/MemberCard";
import { InviteCard } from "./organizations/components/InviteCard";
import { OrganizationCard } from "./organizations/components/OrganizationCard";
import { InviteDialog } from "./organizations/components/InviteDialog";
import { SettingsDialog } from "./organizations/components/SettingsDialog";
import { InviteFormData, OrganizationSettings } from "./organizations/types";

export default function Organizations() {
  const { organizations, currentOrganization, isLoading } = useOrganizationContext();
  const { user } = useAuth();
  
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  
  // Organization data management
  const orgData = useOrganizationData({
    currentOrganization,
    userEmail: user?.email
  });

  // Account data management
  const accountData = useAccountData({
    organizationsCount: organizations.length,
    userCreatedAt: user?.created_at
  });

  // Form states
  const [inviteForm, setInviteForm] = useState<InviteFormData>({
    email: '',
    role: 'member'
  });

  const [orgSettings, setOrgSettings] = useState<OrganizationSettings>({
    name: currentOrganization?.name || '',
    description: currentOrganization?.description || '',
    slug: currentOrganization?.slug || '',
    is_active: currentOrganization?.is_active || true
  });

  // Validation hooks
  const inviteValidation = useInviteFormValidation();
  const settingsValidation = useOrganizationSettingsValidation();
  const profileValidation = useAccountProfileValidation();

  // Update settings when current organization changes
  useState(() => {
    if (currentOrganization) {
      setOrgSettings({
        name: currentOrganization.name,
        description: currentOrganization.description || '',
        slug: currentOrganization.slug,
        is_active: currentOrganization.is_active
      });
    }
  });

  // Event handlers
  const handleInviteUser = async () => {
    if (!inviteValidation.validate(inviteForm)) {
      return;
    }

    const success = await orgData.inviteUser(inviteForm.email, inviteForm.role);
    if (success) {
      setInviteForm({ email: '', role: 'member' });
      setShowInviteDialog(false);
      inviteValidation.clearErrors();
    }
  };

  const handleUpdateOrganization = async () => {
    if (!settingsValidation.validate(orgSettings)) {
      return;
    }

    const success = await orgData.updateOrganization(orgSettings);
    if (success) {
      setShowSettingsDialog(false);
      settingsValidation.clearErrors();
      window.location.reload();
    }
  };

  const handleSaveProfile = async () => {
    if (!profileValidation.validate(accountData.accountProfile)) {
      return;
    }

    await accountData.saveAccountProfile(accountData.accountProfile);
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member from the organization?')) {
      return;
    }
    await orgData.removeMember(memberId);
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

            {/* Account Tab */}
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
                          value={accountData.accountProfile.first_name}
                          onChange={(e) => accountData.setAccountProfile({
                            ...accountData.accountProfile,
                            first_name: e.target.value
                          })}
                          placeholder="Enter your first name"
                          className={profileValidation.errors.first_name ? 'border-destructive' : ''}
                        />
                        {profileValidation.errors.first_name && (
                          <p className="text-sm text-destructive">{profileValidation.errors.first_name}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="last_name">Last Name</Label>
                        <Input
                          id="last_name"
                          value={accountData.accountProfile.last_name}
                          onChange={(e) => accountData.setAccountProfile({
                            ...accountData.accountProfile,
                            last_name: e.target.value
                          })}
                          placeholder="Enter your last name"
                          className={profileValidation.errors.last_name ? 'border-destructive' : ''}
                        />
                        {profileValidation.errors.last_name && (
                          <p className="text-sm text-destructive">{profileValidation.errors.last_name}</p>
                        )}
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
                          value={accountData.accountProfile.company}
                          onChange={(e) => accountData.setAccountProfile({
                            ...accountData.accountProfile,
                            company: e.target.value
                          })}
                          placeholder="Your company name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="title">Job Title</Label>
                        <Input
                          id="title"
                          value={accountData.accountProfile.title}
                          onChange={(e) => accountData.setAccountProfile({
                            ...accountData.accountProfile,
                            title: e.target.value
                          })}
                          placeholder="Your job title"
                        />
                      </div>
                    </div>

                    <Button onClick={handleSaveProfile} className="w-full">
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
                        <Badge variant="secondary">{accountData.accountStats.totalApiCalls.toLocaleString()}</Badge>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm font-medium">Active API Keys</span>
                        <Badge variant="secondary">{accountData.accountStats.activeApiKeys}</Badge>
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
                        {featureFlags.showBilling && (
                          <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                            <a href="/billing">
                              <CreditCard className="h-4 w-4 mr-2" />
                              Billing & Subscription
                            </a>
                          </Button>
                        )}
                        <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                          <a href="/security">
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

            {/* Organization Overview Tab */}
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
                    <span className="capitalize">{currentOrganization.role}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">Status</Badge>
                    <span>{currentOrganization.is_active ? "Active" : "Inactive"}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">Members</Badge>
                    <span>{orgData.members.length}</span>
                  </div>
                </div>
              </StandardCard>
            </TabsContent>

            {/* Members Tab */}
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

              {orgData.membersLoading ? (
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
                  {orgData.members.map((member) => (
                    <MemberCard
                      key={member.id}
                      member={member}
                      canManage={canManageMembers}
                      onUpdateRole={orgData.updateMemberRole}
                      onRemove={handleRemoveMember}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Invites Tab */}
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

              {orgData.pendingInvites.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Mail className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No pending invitations</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {orgData.pendingInvites.map((invite) => (
                    <InviteCard key={invite.id} invite={invite} />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Settings Tab */}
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
                        className={settingsValidation.errors.name ? 'border-destructive' : ''}
                      />
                      {settingsValidation.errors.name && (
                        <p className="text-sm text-destructive">{settingsValidation.errors.name}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="org-slug">Slug</Label>
                      <Input
                        id="org-slug"
                        value={orgSettings.slug}
                        onChange={(e) => setOrgSettings({...orgSettings, slug: e.target.value})}
                        placeholder="organization-slug"
                        className={settingsValidation.errors.slug ? 'border-destructive' : ''}
                      />
                      {settingsValidation.errors.slug && (
                        <p className="text-sm text-destructive">{settingsValidation.errors.slug}</p>
                      )}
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

      {/* All Organizations List */}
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
              <OrganizationCard
                key={org.id}
                organization={org}
                isCurrentOrg={org.id === currentOrganization?.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Dialogs */}
      <InviteDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        formData={inviteForm}
        errors={inviteValidation.errors}
        organizationName={currentOrganization?.name || ''}
        onFormChange={(field, value) => setInviteForm({ ...inviteForm, [field]: value })}
        onSubmit={handleInviteUser}
      />

      <SettingsDialog
        open={showSettingsDialog}
        onOpenChange={setShowSettingsDialog}
        settings={orgSettings}
        errors={settingsValidation.errors}
        onSettingsChange={(field, value) => setOrgSettings({ ...orgSettings, [field]: value })}
        onSubmit={handleUpdateOrganization}
      />
    </ListPage>
  );
}