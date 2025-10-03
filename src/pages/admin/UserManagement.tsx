import { useState } from "react";
import { ListPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdminUsers, AdminUser } from "@/hooks/useAdminUsers";
import { 
  Users, 
  Search, 
  Filter, 
  Shield, 
  User, 
  Zap,
  Ban,
  Eye,
  Crown
} from "lucide-react";

const UserManagement = () => {
  const { users, isLoading, updateUserRole, suspendUser, getUserStats } = useAdminUsers();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.username?.toLowerCase() || "").includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || 
                       (roleFilter === "none" && !user.role) ||
                       user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'sysadmin':
        return <Badge className="bg-destructive/10 text-destructive"><Crown className="h-3 w-3 mr-1" />Sysadmin</Badge>;
      case 'admin':
        return <Badge className="bg-api-warning/10 text-api-warning"><Zap className="h-3 w-3 mr-1" />Admin</Badge>;
      case 'user':
        return <Badge variant="outline"><User className="h-3 w-3 mr-1" />User</Badge>;
      default:
        return <Badge variant="secondary"><User className="h-3 w-3 mr-1" />User</Badge>;
    }
  };

  const getStatusBadge = (user: AdminUser) => {
    if (user.last_sign_in_at) {
      const lastSignIn = new Date(user.last_sign_in_at);
      const daysSinceSignIn = Math.floor((Date.now() - lastSignIn.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSinceSignIn <= 7) {
        return <Badge className="bg-api-success/10 text-api-success">Active</Badge>;
      } else if (daysSinceSignIn <= 30) {
        return <Badge className="bg-api-warning/10 text-api-warning">Inactive</Badge>;
      }
    }
    return <Badge variant="outline">Never signed in</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const userStats = getUserStats();

  return (
    <ListPage
      title="User Management"
      description="Manage system users and their permissions"
      actions={<Badge variant="outline">{filteredUsers.length} of {users.length} users</Badge>}
      filters={
        <StandardCard title="Filters" icon={Filter}>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users by email or username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="sysadmin">Sysadmin</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="none">No Role</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </StandardCard>
      }
    >
      <div className="grid grid-cols-4 gap-6 mb-6">
        <StatCard title="Total Users" value={userStats.totalUsers} icon={Users} />
        <StatCard title="Sysadmins" value={userStats.sysadmins} icon={Crown} />
        <StatCard title="Admins" value={userStats.admins} icon={Zap} />
        <StatCard title="Active Users (7d)" value={userStats.activeUsers} icon={Eye} />
      </div>
      <StandardCard title={`Users (${filteredUsers.length})`} icon={Users}>
        <div className="space-y-4">
          {filteredUsers.map((user) => (
            <div key={user.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{user.email}</span>
                      {getRoleBadge(user.role)}
                      {getStatusBadge(user)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span>Created: {formatDate(user.created_at)}</span>
                      {user.last_sign_in_at && (
                        <span>Last sign in: {formatDate(user.last_sign_in_at)}</span>
                      )}
                      <span>{user.api_keys_count} API keys</span>
                      <span>{user.usage_last_30_days} calls (30d)</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedUser(user)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  
                  <Select
                    value={user.role || 'user'}
                    onValueChange={(role) => updateUserRole(user.id, role as 'sysadmin' | 'admin' | 'user')}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="sysadmin">Sysadmin</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => suspendUser(user.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Ban className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {user.plan_tier && (
                <div className="mt-3 pt-3 border-t">
                  <div className="flex items-center gap-4 text-sm">
                    <Badge variant="outline">{user.plan_tier}</Badge>
                    <span className="text-muted-foreground">
                      {user.monthly_api_limit?.toLocaleString()} calls/month
                    </span>
                    <span className="text-muted-foreground">
                      Status: {user.subscription_status}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No users found matching the current filters.
          </div>
        )}
      </StandardCard>
    </ListPage>
  );
};

export default UserManagement;