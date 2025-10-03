import { useState, useEffect } from 'react';
import { DashboardPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Network,
  Plus,
  Users,
  Activity,
  Settings,
  Play,
  Pause,
  Trash2,
  Eye,
  Edit,
  Radio,
  Zap,
  Clock,
  Globe,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  BarChart3,
  Wifi,
  UserPlus,
  Crown,
  Shield,
  Pen,
  BookOpen,
  LucideIcon,
  RefreshCw,
  Share,
  Lock
} from 'lucide-react';
import { ResonanceSpace, SpaceMember } from '../../types/rnet';
import React from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getStatusBadge, getStatusIcon, getRoleIcon } from './utils';

const RNETManagement = () => {
  const { toast } = useToast();
  const [spaces, setSpaces] = useState<ResonanceSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<ResonanceSpace | null>(null);
  const [spaceMembers, setSpaceMembers] = useState<SpaceMember[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showMemberDialog, setShowMemberDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);

  useEffect(() => {
    const mockSpaces: ResonanceSpace[] = [
      {
        id: 'space_1',
        name: 'Global Consciousness Project',
        description: 'A resonance space for tracking global consciousness events and their impact on quantum systems.',
        status: 'active',
        memberCount: 128,
        ownerOrg: 'PsiZero',
        createdAt: '2023-11-15T10:00:00Z',
        epoch: 3,
        version: 14,
        config: {
          basis: { primes: [2, 3, 5, 7, 11, 13, 17, 19], order: 'learned', cutoff: 100 },
          phases: { golden: true, silver: true },
          operators: { resonanceTarget: 0.95, localityBias: 0.2, mixer: { gamma0: 0.5, temperature0: 1.0 } },
          entropy: { lambda: 0.01, collapseThreshold: 0.9 },
          policy: { maxMembers: 1000, publishHz: 1, allowGuest: true }
        },
        telemetry: { resonanceStrength: 0.92, coherence: 0.88, locality: 0.34, entropy: 0.45, dominance: 0.12 }
      },
      {
        id: 'space_2',
        name: 'Quantum Finance Signals',
        description: 'A private space for generating and analyzing quantum-based financial market signals.',
        status: 'locked',
        memberCount: 15,
        ownerOrg: 'Q-Capital',
        createdAt: '2024-01-20T14:30:00Z',
        epoch: 1,
        version: 5,
        config: {
          basis: { primes: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37], order: 'ascending', cutoff: 50 },
          phases: { golden: true, silver: false },
          operators: { resonanceTarget: 0.99, localityBias: 0.8, mixer: { gamma0: 0.2, temperature0: 0.5 } },
          entropy: { lambda: 0.005, collapseThreshold: 0.95 },
          policy: { maxMembers: 20, publishHz: 10, allowGuest: false }
        },
        telemetry: { resonanceStrength: 0.98, coherence: 0.95, locality: 0.78, entropy: 0.21, dominance: 0.45 }
      }
    ];
    const mockMembers: SpaceMember[] = [
      { id: 'user_1', userId: 'u1', email: 'alice@q-capital.com', role: 'owner', joinedAt: '2024-01-20T14:30:00Z', lastActivity: '2 min ago', isOnline: true },
      { id: 'user_2', userId: 'u2', email: 'bob@q-capital.com', role: 'admin', joinedAt: '2024-01-20T14:32:00Z', lastActivity: '5 min ago', isOnline: true },
      { id: 'user_3', userId: 'u3', email: 'charlie@q-capital.com', role: 'writer', joinedAt: '2024-01-21T10:00:00Z', lastActivity: '1 hour ago', isOnline: false },
      { id: 'user_4', userId: 'u4', email: 'dave@psizero.io', role: 'reader', joinedAt: '2024-01-22T11:00:00Z', lastActivity: '3 hours ago', isOnline: true },
    ];
    setSpaces(mockSpaces);
    setSelectedSpace(mockSpaces[0]);
    setSpaceMembers(mockMembers);
    setIsLoading(false);
  }, []);


  const handleCreateSpace = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Space creation wizard will be available in the next update.",
    });
    setShowCreateDialog(false);
  };

  const handleJoinSpace = (spaceId: string) => {
    toast({
      title: "Joining Space",
      description: "Establishing connection to resonance space...",
    });
  };

  const handleAddMember = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Member invitation will be available in the next update.",
    });
    setShowMemberDialog(false);
  };

  return (
    <DashboardPage
      title="RNET Management"
      description="Manage resonance spaces, monitor real-time collaboration, and configure prime-basis synchronization."
      actions={
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-green-500" />
            <Label htmlFor="realtime">Real-time Updates</Label>
            <Switch 
              id="realtime"
              checked={realTimeEnabled}
              onCheckedChange={setRealTimeEnabled}
            />
          </div>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-indigo-600 to-purple-600">
                <Plus className="h-4 w-4 mr-2" />
                Create Space
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Resonance Space</DialogTitle>
                <DialogDescription>
                  Set up a new collaborative prime-basis resonance space
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="spaceName">Space Name</Label>
                  <Input id="spaceName" placeholder="Enter space name" />
                </div>
                <div>
                  <Label htmlFor="spaceDesc">Description</Label>
                  <Textarea id="spaceDesc" placeholder="Describe the purpose of this space" />
                </div>
                <div>
                  <Label htmlFor="maxMembers">Maximum Members</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select member limit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 members</SelectItem>
                      <SelectItem value="10">10 members</SelectItem>
                      <SelectItem value="20">20 members</SelectItem>
                      <SelectItem value="50">50 members</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateSpace}>
                  Create Space
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      }
    >
      <Tabs defaultValue="spaces" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="spaces">Spaces</TabsTrigger>
          <TabsTrigger value="telemetry">Live Telemetry</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="spaces" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {spaces.map((space) => (
              <StandardCard
                key={space.id}
                title={space.name}
                description={space.description || 'No description provided'}
                icon={getStatusIcon(space.status)}
                badge={getStatusBadge(space.status)}
                clickable
                onClick={() => setSelectedSpace(space)}
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Members</p>
                      <p className="font-semibold flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {space.memberCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Version</p>
                      <p className="font-semibold">v{space.version}</p>
                    </div>
                  </div>
                  {space.telemetry && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Resonance</span>
                        <span>{(space.telemetry.resonanceStrength * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={space.telemetry.resonanceStrength * 100} className="h-2" />
                      
                      <div className="flex justify-between text-sm">
                        <span>Coherence</span>
                        <span>{(space.telemetry.coherence * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={space.telemetry.coherence * 100} className="h-2" />
                    </div>
                  )}
                </div>
              </StandardCard>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="telemetry" className="space-y-6">
          {selectedSpace && selectedSpace.telemetry ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              <StatCard title="Resonance Strength" value={`${(selectedSpace.telemetry.resonanceStrength * 100).toFixed(1)}%`} icon={Zap} />
              <StatCard title="Coherence" value={`${(selectedSpace.telemetry.coherence * 100).toFixed(1)}%`} icon={Radio} />
              <StatCard title="Locality" value={`${(selectedSpace.telemetry.locality * 100).toFixed(1)}%`} icon={Globe} />
              <StatCard title="Entropy" value={selectedSpace.telemetry.entropy.toFixed(3)} icon={BarChart3} />
              <StatCard title="Dominance" value={`${(selectedSpace.telemetry.dominance * 100).toFixed(1)}%`} icon={TrendingUp} />
              <StatCard title="Update Rate" value={`${selectedSpace.config.policy.publishHz}Hz`} icon={Activity} />
            </div>
          ) : (
            <StandardCard title="No Telemetry Data">
              <div className="py-8 text-center">
                <Radio className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Select a space to view live telemetry data
                </p>
              </div>
            </StandardCard>
          )}
        </TabsContent>

        <TabsContent value="members" className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Space Members</h3>
            <Dialog open={showMemberDialog} onOpenChange={setShowMemberDialog}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Member
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite Member</DialogTitle>
                  <DialogDescription>
                    Invite a user to join the resonance space
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="memberEmail">Email Address</Label>
                    <Input id="memberEmail" type="email" placeholder="user@example.com" />
                  </div>
                  <div>
                    <Label htmlFor="memberRole">Role</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reader">Reader</SelectItem>
                        <SelectItem value="writer">Writer</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowMemberDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddMember}>
                    Send Invitation
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <StandardCard title="Members">
            <div className="divide-y">
              {spaceMembers.map((member) => (
                <div key={member.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {member.email.charAt(0).toUpperCase()}
                      </div>
                      {member.isOnline && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{member.email}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {React.createElement(getRoleIcon(member.role), { className: "w-4 h-4" })}
                        <span className="capitalize">{member.role}</span>
                        {member.lastActivity && (
                          <>
                            <span>•</span>
                            <span>Active {member.lastActivity}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={member.isOnline ? 'default' : 'secondary'}>
                      {member.isOnline ? 'Online' : 'Offline'}
                    </Badge>
                    <Button size="sm" variant="outline">
                      <Edit className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </StandardCard>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <StandardCard title="Space Activity" description="Member engagement over time">
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                  <p>Analytics visualization will be available soon</p>
                </div>
              </div>
            </StandardCard>

            <StandardCard title="Performance Metrics" description="Resonance quality indicators">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Average Coherence</span>
                  <span className="font-semibold">87.3%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Peak Resonance</span>
                  <span className="font-semibold">94.7%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Stability Score</span>
                  <span className="font-semibold">8.9/10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Collaboration Index</span>
                  <span className="font-semibold">High</span>
                </div>
              </div>
            </StandardCard>
          </div>
        </TabsContent>
      </Tabs>
    </DashboardPage>
  );
};

export default RNETManagement;