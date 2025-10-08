import { DashboardPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard } from "@/components/ui/StandardCard";
import { Badge } from "@/components/ui/badge";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { usePricingPlans } from "@/hooks/usePricingPlans";
import { useApiEndpoints } from "@/hooks/useApiEndpoints";
import { featureFlags } from "@/config/features";
import {
  Users,
  DollarSign,
  Activity,
  Database,
  TrendingUp,
  Shield,
  CreditCard,
  Zap
} from "lucide-react";
import { useEffect, useState } from "react";
import psiZeroApi from "@/lib/api";

interface SystemStats {
  total_revenue: number;
  active_subscriptions: number;
  api_calls_today: number;
  error_rate: number;
}

interface RecentActivity {
  id: string;
  endpoint: string;
  endpoint_path: string;
  method: string;
  status_code: number;
  user_id: string;
  timestamp: string;
  username?: string;
  response_time_ms: number;
  profiles?: {
    username: string;
  };
}

const AdminDashboard = () => {
  const { users, getUserStats, isLoading: usersLoading } = useAdminUsers();
  const { plans, isLoading: plansLoading } = usePricingPlans();
  const { endpoints, isLoading: endpointsLoading } = useApiEndpoints();
  
  const [systemStats, setSystemStats] = useState({
    totalRevenue: 0,
    activeSubscriptions: 0,
    apiCallsToday: 0,
    errorRate: 0.2,
  });
  
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);

  const userStats = getUserStats();

  useEffect(() => {
    const fetchSystemStats = async () => {
      try {
        const response = await psiZeroApi.client.get('/v1/admin/stats');
        
        if (response.error || !response.data) {
          console.error('Error fetching system stats:', response.error);
          setSystemStats({
            totalRevenue: 0,
            activeSubscriptions: 0,
            apiCallsToday: 0,
            errorRate: 0.2,
          });
          return;
        }

        const stats = response.data as SystemStats;
        setSystemStats({
          totalRevenue: stats.total_revenue || 0,
          activeSubscriptions: stats.active_subscriptions || 0,
          apiCallsToday: stats.api_calls_today || 0,
          errorRate: stats.error_rate || 0.2,
        });
      } catch (error) {
        console.error('Error fetching system stats:', error);
        setSystemStats({
          totalRevenue: 0,
          activeSubscriptions: 0,
          apiCallsToday: 0,
          errorRate: 0.2,
        });
      }
    };

    const fetchRecentActivity = async () => {
      try {
        const response = await psiZeroApi.client.get('/v1/admin/activity/recent');
        
        if (response.error || !response.data) {
          console.error('Error fetching recent activity:', response.error);
          setRecentActivity([]);
          return;
        }

        setRecentActivity(response.data as RecentActivity[] || []);
      } catch (error) {
        console.error('Error fetching recent activity:', error);
        setRecentActivity([]);
      }
    };

    fetchSystemStats();
    fetchRecentActivity();
  }, []);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(cents / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <DashboardPage
      title="System Overview"
      description="A high-level overview of your platform's key metrics and activity."
      actions={
        <Badge variant="outline" className="text-api-success">
          <Shield className="h-3 w-3 mr-1" />
          System Administrator
        </Badge>
      }
      stats={
        <div className={`grid grid-cols-1 md:grid-cols-2 ${featureFlags.showBilling ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6`}>
          <StatCard title="Total Users" value={userStats.totalUsers} icon={Users} description={`${userStats.activeUsers} active`} />
          {featureFlags.showBilling && (
            <StatCard title="Total Revenue" value={formatCurrency(systemStats.totalRevenue)} icon={DollarSign} description={`${systemStats.activeSubscriptions} active subscriptions`} />
          )}
          <StatCard title="API Calls Today" value={systemStats.apiCallsToday.toLocaleString()} icon={Activity} description={`${systemStats.errorRate}% error rate`} />
          <StatCard title="API Endpoints" value={endpoints.length} icon={Database} description="Active endpoints" />
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StandardCard title="User Roles" icon={Users} description="Breakdown of user roles in the system">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Badge variant="outline" className="mr-2">
                  <Shield className="h-3 w-3 mr-1" />
                  Sysadmin
                </Badge>
              </div>
              <span className="font-bold">{userStats.sysadmins}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Badge variant="outline" className="mr-2">
                  <Zap className="h-3 w-3 mr-1" />
                  Admin
                </Badge>
              </div>
              <span className="font-bold">{userStats.admins}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Badge variant="outline" className="mr-2">
                  <Users className="h-3 w-3 mr-1" />
                  Users
                </Badge>
              </div>
              <span className="font-bold">{userStats.regularUsers}</span>
            </div>
          </div>
        </StandardCard>

        {featureFlags.showBilling && (
          <StandardCard title="Subscription Plans" icon={CreditCard} description="Available pricing plans">
            <div className="space-y-4">
              {plans.slice(0, 3).map((plan) => (
                <div key={plan.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Badge variant="outline" className="mr-2">
                      {plan.tier}
                    </Badge>
                    <span className="text-sm">{plan.name}</span>
                  </div>
                  <span className="font-bold">
                    {formatCurrency(plan.price_cents)}
                  </span>
                </div>
              ))}
            </div>
          </StandardCard>
        )}
      </div>

      <StandardCard title="Recent API Activity" icon={TrendingUp} description="Latest API calls and system activity">
        {recentActivity.length > 0 ? (
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded">
                <div className="flex items-center gap-3">
                  <Badge className={activity.status_code < 400 ? "bg-api-success/10 text-api-success" : "bg-destructive/10 text-destructive"}>
                    {activity.status_code}
                  </Badge>
                  <div>
                    <p className="text-sm font-medium">{activity.method} {activity.endpoint_path}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.profiles?.username || 'Unknown user'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    {formatDate(activity.timestamp)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {activity.response_time_ms}ms
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No recent activity found
          </div>
        )}
      </StandardCard>
    </DashboardPage>
  );
};

export default AdminDashboard;