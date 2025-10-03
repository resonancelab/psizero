import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, AlertTriangle, XCircle, Activity } from "lucide-react";

const Status = () => {
  const services = [
    {
      name: "API Gateway",
      status: "operational",
      uptime: 99.99,
      responseTime: "45ms",
      icon: Activity
    },
    {
      name: "Authentication Service",
      status: "operational", 
      uptime: 99.95,
      responseTime: "32ms",
      icon: CheckCircle
    },
    {
      name: "Database",
      status: "operational",
      uptime: 99.98,
      responseTime: "28ms",
      icon: CheckCircle
    },
    {
      name: "File Storage",
      status: "degraded",
      uptime: 98.5,
      responseTime: "120ms",
      icon: AlertTriangle
    }
  ];

  const incidents = [
    {
      date: "Dec 12, 2024",
      title: "Increased response times for file uploads",
      status: "investigating",
      description: "We are currently investigating slower than normal response times for file upload operations."
    },
    {
      date: "Dec 10, 2024", 
      title: "Scheduled maintenance completed",
      status: "resolved",
      description: "Database maintenance has been completed successfully with no impact to service availability."
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational":
        return "text-api-success";
      case "degraded":
        return "text-yellow-500";
      case "outage":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "operational":
        return { text: "Operational", variant: "default" as const };
      case "degraded":
        return { text: "Degraded", variant: "secondary" as const };
      case "outage":
        return { text: "Outage", variant: "destructive" as const };
      default:
        return { text: "Unknown", variant: "secondary" as const };
    }
  };

  return (
    <StandardPage
      title="API Status"
      description="Real-time status and performance metrics for all APIFlow services"
    >
      <div className="mb-8">
        <StandardCard
          title="Overall System Status"
          icon={CheckCircle}
          iconClassName="text-api-success"
        >
          <div className="flex items-center justify-between">
            <span className="text-lg">All systems operational</span>
            <Badge className="bg-api-success/10 text-api-success">
              99.98% Uptime
            </Badge>
          </div>
        </StandardCard>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Service Status</h2>
        <div className="space-y-4">
          {services.map((service) => (
            <StandardCard
              key={service.name}
              title={service.name}
              icon={service.icon}
              iconClassName={getStatusColor(service.status)}
              badge={getStatusBadge(service.status)}
            >
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Uptime:</span>
                  <div className="mt-1">
                    <Progress value={service.uptime} className="h-2" />
                    <span className="text-xs text-muted-foreground mt-1 block">
                      {service.uptime}%
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">Avg Response Time:</span>
                  <p className="font-medium mt-1">{service.responseTime}</p>
                </div>
              </div>
            </StandardCard>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">Recent Incidents</h2>
        <div className="space-y-4">
          {incidents.map((incident, index) => (
            <StandardCard
              key={index}
              title={incident.title}
              description={incident.date}
              badge={{
                text: incident.status === "resolved" ? "Resolved" : "Investigating",
                variant: incident.status === "resolved" ? "secondary" : "outline",
              }}
            >
              <p className="text-muted-foreground">{incident.description}</p>
            </StandardCard>
          ))}
        </div>
      </div>
    </StandardPage>
  );
};

export default Status;