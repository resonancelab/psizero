import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Zap, Shield, Bug, Plus, ArrowUp } from "lucide-react";

const Changelog = () => {
  const releases = [
    {
      version: "v2.1.0",
      date: "December 12, 2024",
      type: "feature",
      changes: [
        {
          type: "new",
          icon: Plus,
          title: "Webhook Support",
          description: "Added comprehensive webhook support with custom headers and retry logic"
        },
        {
          type: "improvement", 
          icon: ArrowUp,
          title: "Enhanced Rate Limiting",
          description: "Improved rate limiting with per-endpoint controls and better error messages"
        },
        {
          type: "fix",
          icon: Bug,
          title: "Authentication Bug Fix",
          description: "Fixed issue with token refresh in high-traffic scenarios"
        }
      ]
    },
    {
      version: "v2.0.5",
      date: "December 5, 2024", 
      type: "patch",
      changes: [
        {
          type: "improvement",
          icon: Zap,
          title: "Performance Optimization",
          description: "Reduced average response time by 25% across all endpoints"
        },
        {
          type: "fix",
          icon: Bug,
          title: "CORS Configuration",
          description: "Fixed CORS issues affecting browser-based applications"
        }
      ]
    },
    {
      version: "v2.0.0",
      date: "November 28, 2024",
      type: "major",
      changes: [
        {
          type: "new",
          icon: Plus,
          title: "API v2 Release",
          description: "Complete API redesign with improved performance and new capabilities"
        },
        {
          type: "new",
          icon: Shield,
          title: "Enhanced Security",
          description: "Added OAuth 2.0 support and improved API key management"
        },
        {
          type: "improvement",
          icon: ArrowUp,
          title: "Better Documentation",
          description: "Comprehensive API documentation with interactive examples"
        }
      ]
    },
    {
      version: "v1.9.2",
      date: "November 15, 2024",
      type: "patch",
      changes: [
        {
          type: "fix",
          icon: Bug,
          title: "Database Connection Pool",
          description: "Fixed connection pool exhaustion under high load"
        },
        {
          type: "improvement",
          icon: Zap,
          title: "Caching Layer",
          description: "Improved caching mechanism for frequently accessed data"
        }
      ]
    }
  ];

  const getVersionBadge = (type: string) => {
    switch (type) {
      case "major":
        return { text: "Major Release", variant: "destructive" as const };
      case "feature":
        return { text: "Feature Release", variant: "secondary" as const };
      case "patch":
        return { text: "Patch", variant: "outline" as const };
      default:
        return { text: "Release", variant: "secondary" as const };
    }
  };

  const getChangeIcon = (type: string) => {
    switch (type) {
      case "new":
        return <Plus className="h-4 w-4 text-api-success" />;
      case "improvement":
        return <ArrowUp className="h-4 w-4 text-blue-500" />;
      case "fix":
        return <Bug className="h-4 w-4 text-orange-500" />;
      default:
        return <Zap className="h-4 w-4 text-api-secondary" />;
    }
  };

  const getChangeTypeBadge = (type: string) => {
    switch (type) {
      case "new":
        return <Badge className="bg-api-success/10 text-api-success">New</Badge>;
      case "improvement":
        return <Badge variant="secondary" className="bg-blue-500/10 text-blue-600">Improved</Badge>;
      case "fix":
        return <Badge variant="secondary" className="bg-orange-500/10 text-orange-600">Fixed</Badge>;
      default:
        return <Badge variant="outline">Change</Badge>;
    }
  };

  return (
    <StandardPage
      title="Changelog"
      description="Stay up to date with the latest API updates, improvements, and new features"
    >
      <div className="space-y-8">
        {releases.map((release, index) => (
          <StandardCard
            key={release.version}
            title={release.version}
            description={release.date}
            badge={getVersionBadge(release.type)}
          >
            <div className="space-y-4">
              {release.changes.map((change, changeIndex) => (
                <div key={changeIndex}>
                  <div className="flex items-start gap-3">
                    {getChangeIcon(change.type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{change.title}</h4>
                        {getChangeTypeBadge(change.type)}
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {change.description}
                      </p>
                    </div>
                  </div>
                  {changeIndex < release.changes.length - 1 && (
                    <Separator className="my-4" />
                  )}
                </div>
              ))}
            </div>
          </StandardCard>
        ))}
      </div>

      <div className="mt-12 text-center">
        <StandardCard title="Want to stay updated?">
          <p className="text-muted-foreground mb-4">
            Subscribe to our newsletter to get notified about new releases and updates
          </p>
          <div className="flex max-w-md mx-auto gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-3 py-2 border border-border rounded-md"
            />
            <button className="px-4 py-2 bg-api-secondary text-white rounded-md hover:bg-api-secondary/90">
              Subscribe
            </button>
          </div>
        </StandardCard>
      </div>
    </StandardPage>
  );
};

export default Changelog;