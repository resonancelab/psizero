import { useState } from 'react';
import { StandardPage } from '@/components/layout/StandardPage';
import { StandardCard } from '@/components/ui/StandardCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import PasswordChangeDialog from '@/components/PasswordChangeDialog';
import { featureFlags } from '@/config/features';
import { User, Mail, Lock, Bell } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

const Account = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    company: '',
    title: ''
  });
  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    securityAlerts: true,
    solverUpdates: false,
    billingAlerts: true
  });

  const handleProfileSave = async () => {
    try {
      toast({
        title: "Profile Updated",
        description: "Your profile has been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save profile changes.",
        variant: "destructive",
      });
    }
  };

  const handlePasswordChange = () => {
    setShowPasswordDialog(true);
  };

  return (
    <StandardPage
      title="Account Settings"
      description="Manage your account information and preferences."
    >
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className={`grid w-full ${featureFlags.showBilling ? 'grid-cols-4' : 'grid-cols-3'}`}>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          {featureFlags.showBilling && <TabsTrigger value="billing">Billing</TabsTrigger>}
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <StandardCard
            title="Profile Information"
            description="Update your personal information and how others see you."
            icon={User}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={profile.firstName}
                  onChange={(e) => setProfile({...profile, firstName: e.target.value})}
                  placeholder="Enter your first name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={profile.lastName}
                  onChange={(e) => setProfile({...profile, lastName: e.target.value})}
                  placeholder="Enter your last name"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={user?.email || ''}
                disabled
                className="bg-muted"
              />
              <p className="text-sm text-muted-foreground">
                Contact support to change your email address.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={profile.company}
                  onChange={(e) => setProfile({...profile, company: e.target.value})}
                  placeholder="Enter your company"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Job Title</Label>
                <Input
                  id="title"
                  value={profile.title}
                  onChange={(e) => setProfile({...profile, title: e.target.value})}
                  placeholder="Enter your job title"
                />
              </div>
            </div>

            <div className="pt-4">
              <Button onClick={handleProfileSave} className="bg-gradient-hero">
                Save Changes
              </Button>
            </div>
          </StandardCard>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <StandardCard
            title="Password & Security"
            description="Manage your password and security settings."
            icon={Lock}
          >
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Change Password</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Update your password to keep your account secure.
                </p>
                <Button variant="outline" onClick={handlePasswordChange}>
                  Change Password
                </Button>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium mb-2">Two-Factor Authentication</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Add an extra layer of security to your account.
                </p>
                <Button variant="outline">
                  Enable 2FA
                </Button>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium mb-2">Active Sessions</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Manage devices that are currently signed in to your account.
                </p>
                <Button variant="outline">
                  View Sessions
                </Button>
              </div>
            </div>
          </StandardCard>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <StandardCard
            title="Notification Preferences"
            description="Choose what notifications you'd like to receive."
            icon={Bell}
          >
            <div className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">
                      {key === 'emailUpdates' && 'Email Updates'}
                      {key === 'securityAlerts' && 'Security Alerts'}
                      {key === 'solverUpdates' && 'Solver Updates'}
                      {key === 'billingAlerts' && 'Billing Alerts'}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {key === 'emailUpdates' && 'Receive updates about your account via email'}
                      {key === 'securityAlerts' && 'Get notified about security-related activities'}
                      {key === 'solverUpdates' && 'Receive news about solver improvements and new problem types'}
                      {key === 'billingAlerts' && 'Get notified about billing and payment issues'}
                    </p>
                  </div>
                  <Switch
                    checked={value}
                    onCheckedChange={(checked) => 
                      setNotifications({...notifications, [key]: checked})
                    }
                  />
                </div>
              ))}
            </div>
            
            <div className="pt-4">
              <Button className="bg-gradient-hero">
                Save Preferences
              </Button>
            </div>
          </StandardCard>
        </TabsContent>

        {featureFlags.showBilling && (
        <TabsContent value="billing" className="space-y-6">
          <StandardCard
            title="Billing Information"
            description="Manage your subscription and billing details."
          >
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                Billing management will be available once you upgrade to a paid plan.
              </p>
              <Button className="mt-4 bg-gradient-hero">
                View Pricing Plans
              </Button>
            </div>
          </StandardCard>
        </TabsContent>
        )}
      </Tabs>

      <div className="mt-8 pt-8 border-t">
        <StandardCard
          title="Danger Zone"
          description="Irreversible actions that affect your account."
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg">
              <div>
                <h4 className="font-medium">Sign Out</h4>
                <p className="text-sm text-muted-foreground">
                  Sign out of your account on this device.
                </p>
              </div>
              <Button variant="destructive" onClick={signOut}>
                Sign Out
              </Button>
            </div>
            
            <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg">
              <div>
                <h4 className="font-medium">Delete Account</h4>
                <p className="text-sm text-muted-foreground">
                  Permanently delete your account and all associated data.
                </p>
              </div>
              <Button variant="destructive">
                Delete Account
              </Button>
            </div>
          </div>
        </StandardCard>
      </div>

      <PasswordChangeDialog
        open={showPasswordDialog}
        onOpenChange={setShowPasswordDialog}
      />
    </StandardPage>
  );
};

export default Account;