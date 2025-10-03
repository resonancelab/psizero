import { useNavigate } from "react-router-dom";
import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ArrowRight } from "lucide-react";

const PaymentSuccess = () => {
  const navigate = useNavigate();

  return (
    <StandardPage
      title="Payment Successful!"
      description="Your payment has been processed successfully. Your account has been upgraded."
    >
      <div className="max-w-2xl mx-auto text-center">
        <StandardCard
          title="Payment Successful!"
          icon={CheckCircle}
          iconClassName="text-api-success"
        >
          <div className="space-y-6 text-center">
            <div className="bg-muted/30 rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Plan</span>
                <Badge className="bg-api-secondary/10 text-api-secondary">Pro Plan</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="font-medium">$49.00</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Next billing</span>
                <span className="font-medium">Dec 15, 2024</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => navigate("/dashboard")}
                className="w-full"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate("/billing")}
                className="w-full"
              >
                View Billing Details
              </Button>
            </div>
          </div>
        </StandardCard>
      </div>
    </StandardPage>
  );
};

export default PaymentSuccess;