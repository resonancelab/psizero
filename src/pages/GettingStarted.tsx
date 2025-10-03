import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, Key, Code, Zap, Book } from "lucide-react";

const GettingStarted = () => {
  const steps = [
    {
      id: 1,
      title: "Get Your API Key",
      description: "Generate your first API key to start making requests",
      icon: Key,
      completed: false,
      action: "Generate Key"
    },
    {
      id: 2,
      title: "Make Your First API Call",
      description: "Test your integration with a simple API request",
      icon: Code,
      completed: false,
      action: "Try Now"
    },
    {
      id: 3,
      title: "Explore Features",
      description: "Discover advanced features and capabilities",
      icon: Zap,
      completed: false,
      action: "Learn More"
    },
    {
      id: 4,
      title: "Read Documentation",
      description: "Deep dive into our comprehensive API documentation",
      icon: Book,
      completed: false,
      action: "View Docs"
    }
  ];

  const completedSteps = steps.filter(step => step.completed).length;
  const progressPercentage = (completedSteps / steps.length) * 100;

  return (
    <StandardPage
      title="Getting Started with APIFlow"
      description="Follow these steps to get up and running with our API platform"
    >
      <div className="mb-8">
        <StandardCard
          title="Your Progress"
          description="Complete these steps to get the most out of APIFlow"
          badge={{ text: `${completedSteps}/${steps.length} Complete`, variant: "secondary" }}
        >
          <Progress value={progressPercentage} className="h-2" />
        </StandardCard>
      </div>

      <div className="space-y-6">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <StandardCard
              key={step.id}
              title={`Step ${step.id}: ${step.title}`}
              description={step.description}
              icon={step.completed ? CheckCircle : Circle}
              className={step.completed ? "border-api-success/50" : ""}
              actions={
                <Button 
                  variant={step.completed ? "outline" : "default"}
                  size="sm"
                >
                  {step.completed ? "Done" : step.action}
                </Button>
              }
            >
              <></>
            </StandardCard>
          );
        })}
      </div>

      <div className="mt-12 text-center">
        <StandardCard title="Need Help?">
          <p className="text-muted-foreground mb-4">
            Our support team is here to help you succeed
          </p>
          <div className="flex justify-center gap-3">
            <Button variant="outline">
              View Documentation
            </Button>
            <Button>
              Contact Support
            </Button>
          </div>
        </StandardCard>
      </div>
    </StandardPage>
  );
};

export default GettingStarted;