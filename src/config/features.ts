/**
 * Feature flags for controlling application features
 */
export const featureFlags = {
  // Billing and subscription features
  showBilling: false, // Set to false to hide all billing/subscription features
  showPricing: false, // Set to false to hide pricing pages
  
  // Promotional settings
  freeTrialPeriod: true, // Show free trial messaging
  freeTrialMessage: "Free for one month - No credit card required!",
  
  // Other features can be added here
} as const;

export type FeatureFlags = typeof featureFlags;