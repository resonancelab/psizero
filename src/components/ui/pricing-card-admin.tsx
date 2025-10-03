import { StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PricingPlan } from "@/hooks/usePricingPlans";

interface PricingCardAdminProps {
  plan: PricingPlan;
  onEdit: (plan: PricingPlan) => void;
  onDelete: (planId: string) => void;
}

const PricingCardAdmin = ({ plan, onEdit, onDelete }: PricingCardAdminProps) => {
  const formatPrice = (priceCents: number) => {
    if (priceCents === 0) return "Free";
    return `$${(priceCents / 100).toFixed(0)}`;
  };

  return (
    <StandardCard
      title={plan.name}
      description={plan.description}
      badge={{ text: plan.is_active ? "Active" : "Inactive", variant: plan.is_active ? "default" : "secondary" }}
      className={`relative ${plan.is_popular ? 'border-primary shadow-lg' : ''}`}
      actions={
        <div className="flex flex-col space-y-2">
          <Button 
            onClick={() => onEdit(plan)}
            variant="outline" 
            className="w-full"
          >
            Edit Plan
          </Button>
          <Button 
            onClick={() => onDelete(plan.id)}
            variant="destructive" 
            size="sm" 
            className="w-full"
          >
            Delete Plan
          </Button>
        </div>
      }
    >
      <div className="flex flex-col items-center">
        <span className="text-4xl font-bold text-foreground">
          {formatPrice(plan.price_cents)}
        </span>
        <span className="text-muted-foreground">{plan.period}</span>
      </div>
      <ul className="space-y-2 mt-6">
        {plan.features.map((feature, index) => (
          <li key={index} className="flex items-center text-sm">
            <span className="w-2 h-2 bg-primary rounded-full mr-3 flex-shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
    </StandardCard>
  );
};

export default PricingCardAdmin;