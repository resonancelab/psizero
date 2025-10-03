import { useState, useEffect } from 'react';
import { DashboardPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useDashboard } from "@/hooks/useDashboard";
import { Link } from "react-router-dom";
import psiZeroApi from "@/lib/api";
import {
  Brain,
  Network,
  Sparkles,
  MessageSquare,
  Hexagon,
  Target,
  Plus,
  Activity,
  Clock,
  Users,
  TrendingUp,
  Zap,
  BarChart3,
  Settings,
  Calendar,
  FileText,
  PlayCircle,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  LucideIcon
} from 'lucide-react';

interface ServiceStats {
  name: string;
  icon: LucideIcon;
  color: string;
  description: string;
  path: string;
  stats: {
    totalUsage: number;
    recentActivity: string;
    status: 'active' | 'idle' | 'error';
    lastUsed?: string;
  };
  quickActions: Array<{
    label: string;
    action: string;
    icon: LucideIcon;
  }>;
}

interface RecentActivity {
  id: string;
  service: string;
  action: string;
  timestamp: string;
  status: 'success' | 'pending' | 'error';
  details?: string;
}

const HomeDashboard = () => {
  const { user } = useAuth();
  const { usageStats, isLoading } = useDashboard();
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [serviceStats, setServiceStats] = useState<ServiceStats[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;

      try {
        // Fetch services data using the proper API client
        const servicesResponse = await psiZeroApi.client.get('/dashboard/services');
        if (!servicesResponse.error && servicesResponse.data) {
          setServiceStats(servicesResponse.data as ServiceStats[]);
        }

        // Fetch activity data using the proper API client
        const activityResponse = await psiZeroApi.client.get('/dashboard/activity');
        if (!activityResponse.error && activityResponse.data) {
          setRecentActivity(activityResponse.data as RecentActivity[]);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      }
    };

    fetchDashboardData();
  }, [user]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Activity className="h-4 w-4 text-blue-500" />;
    }
  };

  const getServiceIcon = (serviceName: string) => {
    const service = serviceStats.find(s => s.name === serviceName);
    if (service) {
      const IconComponent = service.icon;
      return <IconComponent className="h-4 w-4" />;
    }
    return <Activity className="h-4 w-4" />;
  };

  return (
    <DashboardPage
      title={`Welcome back, ${user?.email?.split('@')[0] || 'User'}`}
      description="Manage your quantum computing services and monitor your activity across the PsiZero platform."
      stats={
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total API Calls" value={isLoading ? '...' : (usageStats?.totalCalls?.toLocaleString() || '647')} description="This month" />
          <StatCard title="Active Services" value={serviceStats.filter(s => s.stats.status === 'active').length} description="Currently running" />
          <StatCard title="Success Rate" value={isLoading ? '...' : `${usageStats?.successRate || 99.2}%`} description="Last 30 days" />
          <StatCard title="Collaboration" value={12} description="Shared projects" />
        </div>
      }
    >
      <Tabs defaultValue="services" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="services">Service Overview</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {serviceStats.map((service) => (
              <StandardCard
                key={service.name}
                title={service.name}
                description={service.description}
                icon={service.icon}
                badge={{ text: service.stats.status, variant: service.stats.status === 'active' ? 'default' : 'secondary' }}
              >
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Total Usage</p>
                    <p className="font-semibold">{service.stats.totalUsage}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Last Used</p>
                    <p className="font-semibold">{service.stats.lastUsed}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Recent Activity</p>
                  <p className="font-medium">{service.stats.recentActivity}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Quick Actions</p>
                  <div className="flex flex-wrap gap-2">
                    {service.quickActions.map((action) => {
                      const ActionIcon = action.icon;
                      return (
                        <Button 
                          key={action.action}
                          variant="outline" 
                          size="sm"
                          className="text-xs"
                        >
                          <ActionIcon className="h-3 w-3 mr-1" />
                          {action.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2">
                  <Button asChild className="w-full">
                    <Link to={service.path}>
                      Manage {service.name}
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </StandardCard>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <StandardCard title="Recent Activity" icon={Activity} description="Your latest interactions across all services">
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getServiceIcon(activity.service)}
                    <div>
                      <p className="font-medium">{activity.action}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="outline" className="text-xs">
                          {activity.service}
                        </Badge>
                        <span>•</span>
                        <span>{activity.timestamp}</span>
                      </div>
                      {activity.details && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {activity.details}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="ml-auto">
                    {getStatusIcon(activity.status)}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="pt-4">
              <Button variant="outline" className="w-full">
                View All Activity
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </StandardCard>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <StandardCard title="Usage Trends" icon={TrendingUp}>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>QLLM</span>
                    <span>41%</span>
                  </div>
                  <Progress value={41} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>SAI</span>
                    <span>24%</span>
                  </div>
                  <Progress value={24} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>RNET</span>
                    <span>18%</span>
                  </div>
                  <Progress value={18} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>QSEM</span>
                    <span>12%</span>
                  </div>
                  <Progress value={12} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Others</span>
                    <span>5%</span>
                  </div>
                  <Progress value={5} className="h-2" />
                </div>
              </div>
            </StandardCard>

            <StandardCard title="Performance Insights" icon={Zap}>
              <div className="space-y-4">
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="font-medium">Excellent Performance</span>
                  </div>
                  <p className="text-sm text-green-600 dark:text-green-500 mt-1">
                    Your QLLM models are running 15% faster than average
                  </p>
                </div>
                
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                    <TrendingUp className="h-4 w-4" />
                    <span className="font-medium">Collaboration Growth</span>
                  </div>
                  <p className="text-sm text-blue-600 dark:text-blue-500 mt-1">
                    Your RNET spaces have 3x more activity this month
                  </p>
                </div>
                
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                    <Target className="h-4 w-4" />
                    <span className="font-medium">Optimization Opportunity</span>
                  </div>
                  <p className="text-sm text-amber-600 dark:text-amber-500 mt-1">
                    Consider tuning your SRS solver parameters for better performance
                  </p>
                </div>
              </div>
            </StandardCard>
          </div>
        </TabsContent>
      </Tabs>

      <StandardCard title="Quick Start" icon={PlayCircle} description="Get started with new features and explore advanced capabilities">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button variant="outline" asChild className="h-auto p-4">
            <Link to="/playground" className="flex flex-col items-center gap-2">
              <PlayCircle className="h-6 w-6" />
              <span>Try Playground</span>
              <span className="text-xs text-muted-foreground">Interactive demos</span>
            </Link>
          </Button>
          
          <Button variant="outline" asChild className="h-auto p-4">
            <Link to="/docs" className="flex flex-col items-center gap-2">
              <FileText className="h-6 w-6" />
              <span>Documentation</span>
              <span className="text-xs text-muted-foreground">API guides & tutorials</span>
            </Link>
          </Button>
          
          <Button variant="outline" asChild className="h-auto p-4">
            <Link to="/settings" className="flex flex-col items-center gap-2">
              <Settings className="h-6 w-6" />
              <span>Settings</span>
              <span className="text-xs text-muted-foreground">Customize preferences</span>
            </Link>
          </Button>
          
          <Button variant="outline" asChild className="h-auto p-4">
            <Link to="/examples" className="flex flex-col items-center gap-2">
              <Sparkles className="h-6 w-6" />
              <span>Examples</span>
              <span className="text-xs text-muted-foreground">Code samples</span>
            </Link>
          </Button>
        </div>
      </StandardCard>
    </DashboardPage>
  );
};

export default HomeDashboard;