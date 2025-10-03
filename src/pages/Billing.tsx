import { StandardPage } from "@/components/layout/StandardPage";
import BillingSection from "@/components/BillingSection";

const Billing = () => {
  return (
    <StandardPage
      title="Billing & Payments"
      description="Manage your subscription, payment methods, and billing history"
    >
      <BillingSection />
    </StandardPage>
  );
};

export default Billing;