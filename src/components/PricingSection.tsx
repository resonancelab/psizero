import { siteConfig } from "@/config/siteConfig";
import PricingCard from "@/components/ui/pricing-card";
import { pricingPlans } from "@/data/pricing";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const PricingSection = () => {
  const handleSelectPlan = (planId: string) => {
    window.location.href = '/signup';
  };

  return (
    <div className="py-16 bg-muted relative">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {siteConfig.pricing.title}
          </h2>
          <p className="text-xl text-muted-foreground">
            {siteConfig.pricing.description}
          </p>
        </div>
        
        {/* Grayed out pricing cards */}
        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-7xl mx-auto opacity-40 pointer-events-none">
            {pricingPlans.map((plan) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                onSelectPlan={handleSelectPlan}
              />
            ))}
          </div>
          
          {/* Free for limited time overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-6 rounded-lg shadow-2xl transform -rotate-2 hover:rotate-0 transition-transform">
              <p className="text-3xl font-bold text-center">
                🎉 Free for a Limited Time! 🎉
              </p>
              <p className="text-lg text-center mt-2 text-green-100">
                All features available at no cost
              </p>
            </div>
          </div>
        </div>
        
        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            {siteConfig.pricing.footer}{" "}
            <a href="/plans" className="text-api-secondary hover:underline">
              Compare all features →
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PricingSection;