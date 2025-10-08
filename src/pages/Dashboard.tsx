import { DashboardPage } from "@/components/layout/StandardPage";
import { StatCard } from "@/components/ui/StandardCard";
import ApiUsageChart from "@/components/ApiUsageChart";
import BillingSection from "@/components/BillingSection";
import ApiKeySection from "@/components/ApiKeySection";
import { useDashboard } from "@/hooks/useDashboard";
import { featureFlags } from "@/config/features";

const Dashboard = () => {
  const { subscription, usageStats, isLoading, pricingPlan } = useDashboard();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(cents / 100);
  };

  return (
    <DashboardPage
      title="PsiZero Resonance Dashboard"
      description="Monitor your resonance API usage across all 7 categories and access your authentication keys."
      stats={
        <div className={`grid grid-cols-1 md:grid-cols-2 ${featureFlags.showBilling ? 'lg:grid-cols-5' : 'lg:grid-cols-3'} gap-6`}>
          <StatCard title="This Month" value={isLoading ? '...' : (usageStats?.currentMonthUsage?.toLocaleString() || '0')} description="Total API Calls" />
          <StatCard title="Active APIs" value={isLoading ? '...' : (usageStats?.recentActivity?.length?.toString() || '1')} description="Resonance Categories" />
          <StatCard title="Success Rate" value={isLoading ? '...' : `${usageStats?.successRate || 99.9}%`} description="Platform Uptime" />
          {featureFlags.showBilling && (
            <>
              <StatCard title="Current Plan" value={isLoading ? '...' : (pricingPlan?.name || 'Developer')} description={`${pricingPlan?.limits?.monthly_requests?.toLocaleString() || '0'} calls/month`} />
              <StatCard title="Next Billing" value={isLoading ? '...' : (pricingPlan?.price_monthly ? formatCurrency(pricingPlan.price_monthly * 100) : 'Free')} description={subscription?.current_period_end ? formatDate(subscription.current_period_end) : 'N/A'} />
            </>
          )}
        </div>
      }
    >
      <div className={`grid grid-cols-1 ${featureFlags.showBilling ? 'lg:grid-cols-2' : ''} gap-8`}>
        <div className="space-y-8">
          <ApiUsageChart />
          <ApiKeySection />
        </div>
        {featureFlags.showBilling && (
          <div>
            <BillingSection />
          </div>
        )}
      </div>
    </DashboardPage>
  );
};

export default Dashboard;