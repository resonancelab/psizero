import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import PricingSection from "@/components/PricingSection";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const Plans = () => {
  return (
    <StandardPage
      title="Plan Management"
      description="Upgrade or downgrade your plan and monitor your usage"
    >
      <div className="mb-12">
        <StandardCard
          title="Current Usage"
          description="Your API usage for the current billing period"
          badge={{ text: "Pro Plan", variant: "secondary" }}
        >
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>API Calls</span>
                <span>12,847 / 100,000</span>
              </div>
              <Progress value={12.847} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Storage Used</span>
                <span>2.3 GB / 50 GB</span>
              </div>
              <Progress value={4.6} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Team Members</span>
                <span>3 / 10</span>
              </div>
              <Progress value={30} className="h-2" />
            </div>
          </div>
        </StandardCard>
      </div>

      <PricingSection />
    </StandardPage>
  );
};

export default Plans;