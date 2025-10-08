export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  popular: boolean;
  tier: 'free' | 'pro' | 'enterprise' | 'custom';
  apiAccess: string[];
  requestLimits: {
    srs: number;
  };
  rateLimit: string;
}

export const pricingPlans: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: "$29",
    period: "per month",
    description: "Perfect for researchers and hobbyists exploring NP-complete problem solving",
    features: [
      "2,000 SRS solver requests/month",
      "All 8 problem types (3-SAT, k-SAT, Subset Sum, etc.)",
      "Basic telemetry & analytics",
      "API documentation access",
      "Community support",
      "Standard convergence parameters",
      "Email support (48hr response)",
    ],
    apiAccess: ["All Problem Types", "Basic Telemetry", "Standard API"],
    requestLimits: {
      srs: 2000,
    },
    rateLimit: "20 requests/minute",
    cta: "Start Solving",
    popular: false,
    tier: "free"
  },
  {
    id: "professional",
    name: "Professional",
    price: "$99",
    period: "per month",
    description: "For developers and teams building production-grade applications",
    features: [
      "15,000 SRS solver requests/month",
      "All problem types with custom constraints",
      "Advanced telemetry & real-time monitoring",
      "Custom projector/mixer configurations",
      "Priority email support (24hr response)",
      "Webhook event notifications",
      "Extended solver timeouts",
      "99.5% uptime SLA",
    ],
    apiAccess: ["Custom Problems", "Advanced Telemetry", "Webhooks", "Priority Support"],
    requestLimits: {
      srs: 15000,
    },
    rateLimit: "100 requests/minute",
    cta: "Go Pro",
    popular: true,
    tier: "pro"
  },
  {
    id: "business",
    name: "Business",
    price: "$399",
    period: "per month",
    description: "For businesses requiring high-volume solving and dedicated resources",
    features: [
      "100,000 SRS solver requests/month",
      "Unlimited problem types & custom algorithms",
      "Real-time telemetry dashboard",
      "Custom algorithm tuning & optimization",
      "Dedicated Slack/Teams channel",
      "Advanced webhook management",
      "Team collaboration tools",
      "99.9% uptime SLA",
      "Quarterly optimization reviews",
    ],
    apiAccess: ["Enterprise API", "Custom Tuning", "Team Management", "Dedicated Support"],
    requestLimits: {
      srs: 100000,
    },
    rateLimit: "500 requests/minute",
    cta: "Scale Up",
    popular: false,
    tier: "enterprise"
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "contact sales",
    description: "Unlimited solving power with on-premise deployment and white-label options",
    features: [
      "Unlimited SRS solver requests",
      "On-premise deployment available",
      "Custom algorithm development",
      "White-label solutions",
      "24/7 dedicated support team",
      "Custom SLA agreements",
      "Advanced security & compliance",
      "Integration consulting",
      "Training & onboarding programs",
      "Priority feature requests",
    ],
    apiAccess: ["Unlimited Access", "On-Premise", "Custom Development", "White Label"],
    requestLimits: {
      srs: -1,
    },
    rateLimit: "Custom limits",
    cta: "Contact Sales",
    popular: false,
    tier: "custom"
  },
];