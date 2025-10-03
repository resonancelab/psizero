import { useNavigate } from "react-router-dom";
import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { XCircle, RefreshCw, ArrowLeft } from "lucide-react";

const PaymentFailed = () => {
  const navigate = useNavigate();

  return (
    <StandardPage
      title="Payment Failed"
      description="We couldn't process your payment. Please check your payment details and try again."
    >
      <div className="max-w-2xl mx-auto text-center">
        <StandardCard
          title="Payment Failed"
          icon={XCircle}
          iconClassName="text-destructive"
        >
          <div className="space-y-6 text-center">
            <div className="bg-muted/30 rounded-lg p-4 text-left">
              <h4 className="font-medium mb-2">Common reasons for payment failure:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Insufficient funds</li>
                <li>• Expired or invalid card details</li>
                <li>• Card blocked by your bank</li>
                <li>• Billing address mismatch</li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => navigate("/plans")}
                className="w-full"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate("/contact")}
                className="w-full"
              >
                Contact Support
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => navigate("/")}
                className="w-full"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </div>
        </StandardCard>
      </div>
    </StandardPage>
  );
};

export default PaymentFailed;