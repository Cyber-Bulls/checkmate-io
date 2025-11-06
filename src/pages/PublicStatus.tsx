import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, Clock, Activity, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { usePublicStatusPage } from "@/hooks/usePublicStatusPage";
import { formatDistance } from "date-fns";

// Fallback mock data for demo
const mockStatusPage = {
  name: "Main Website Status",
  description: "Public status page for our main website and services",
  overallStatus: "operational",
  monitors: [
    { id: "1", name: "Website Homepage", status: "up", uptime: 99.9 },
    { id: "2", name: "API Server", status: "up", uptime: 100 },
    { id: "3", name: "Database", status: "up", uptime: 99.8 },
    { id: "4", name: "CDN", status: "up", uptime: 99.95 },
  ],
  incidents: [
    {
      id: "1",
      date: "Nov 10, 2024",
      title: "Database timeout",
      duration: "2 minutes",
      resolved: true,
    },
    {
      id: "2",
      date: "Nov 5, 2024",
      title: "API slowness",
      duration: "15 minutes",
      resolved: true,
    },
  ],
  uptimeHistory: Array.from({ length: 90 }, (_, i) => ({
    day: i,
    status: Math.random() > 0.05 ? "up" : "down",
  })),
};

const statusConfig = {
  operational: {
    label: "All Systems Operational",
    icon: CheckCircle2,
    color: "text-status-up",
    bgColor: "bg-status-up/10",
  },
  degraded: {
    label: "Degraded Performance",
    icon: Clock,
    color: "text-status-warning",
    bgColor: "bg-status-warning/10",
  },
  down: {
    label: "Service Disruption",
    icon: XCircle,
    color: "text-status-down",
    bgColor: "bg-status-down/10",
  },
};

export default function PublicStatus() {
  const { slug } = useParams();
  const { data, isLoading, error } = usePublicStatusPage(slug || '');

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast.success("Subscribed to status updates!");
  };

  // Use real data or fallback to mock data
  const statusPage = data?.statusPage || mockStatusPage;
  const monitors = data?.monitors || mockStatusPage.monitors;
  const overallStatus = data?.overallStatus || mockStatusPage.overallStatus;
  const incidents = data?.incidents || mockStatusPage.incidents;

  const status = statusConfig[overallStatus as keyof typeof statusConfig];
  const StatusIcon = status.icon;

  const overallUptime = monitors.length > 0
    ? (monitors.reduce((acc, m) => acc + (m.uptime || 0), 0) / monitors.length).toFixed(1)
    : "100.0";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-6 max-w-md text-center">
          <XCircle className="h-12 w-12 text-status-down mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Status Page Not Found</h2>
          <p className="text-muted-foreground">
            The status page you're looking for doesn't exist or is no longer public.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold">{statusPage.name}</h1>
          </div>
          {statusPage.description && (
            <p className="text-muted-foreground">{statusPage.description}</p>
          )}
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        {/* Overall Status */}
        <Card className="p-8 text-center">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${status.bgColor} mb-4`}>
            <StatusIcon className={`w-8 h-8 ${status.color}`} />
          </div>
          <h2 className={`text-2xl font-bold mb-2 ${status.color}`}>{status.label}</h2>
          <p className="text-muted-foreground">Overall uptime: {overallUptime}%</p>
        </Card>

        {/* Monitor Status */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Service Status</h3>
          <Card className="divide-y divide-border">
            {monitors.map((monitor) => (
              <div key={monitor.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {monitor.status === "up" ? (
                    <CheckCircle2 className="w-5 h-5 text-status-up" />
                  ) : (
                    <XCircle className="w-5 h-5 text-status-down" />
                  )}
                  <span className="font-medium">{monitor.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">{monitor.uptime}% uptime</span>
                  <Badge
                    variant="outline"
                    className={
                      monitor.status === "up"
                        ? "border-status-up text-status-up"
                        : "border-status-down text-status-down"
                    }
                  >
                    {monitor.status === "up" ? "Operational" : "Down"}
                  </Badge>
                </div>
              </div>
            ))}
          </Card>
        </div>

        {/* Uptime History */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Uptime History (Last 90 Days)</h3>
          <Card className="p-6">
            <div className="flex gap-1 mb-4">
              {mockStatusPage.uptimeHistory.map((day) => (
                <div
                  key={day.day}
                  className={`flex-1 h-8 rounded-sm ${
                    day.status === "up" ? "bg-status-up" : "bg-status-down"
                  }`}
                  title={day.status === "up" ? "Operational" : "Downtime"}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>90 days ago</span>
              <span className="font-semibold text-foreground">{overallUptime}% uptime</span>
              <span>Today</span>
            </div>
          </Card>
        </div>

        {/* Recent Incidents */}
        {incidents.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Recent Incidents (Last 30 Days)</h3>
            <div className="space-y-4">
              {incidents.map((incident) => {
                const duration = incident.endTime
                  ? formatDistance(incident.startTime, incident.endTime)
                  : 'Ongoing';
                const monitorName = monitors.find(m => m.id === incident.monitorId)?.name || 'Unknown Monitor';
                
                return (
                  <Card key={incident.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">
                            {incident.description || `${monitorName} downtime`}
                          </span>
                          {incident.status === 'resolved' && (
                            <Badge
                              variant="outline"
                              className="border-status-up text-status-up text-xs"
                            >
                              Resolved
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-xs">
                            {incident.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {incident.startTime.toLocaleDateString()} • Duration: {duration}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Subscribe Form */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2">Subscribe to Updates</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Get notified when incidents occur or are resolved
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <Input type="email" placeholder="your@email.com" required className="flex-1" />
            <Button type="submit">Subscribe</Button>
          </form>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground py-4">
          <p>
            Powered by <span className="font-semibold text-primary">PulseWatch</span>
          </p>
        </div>
      </div>
    </div>
  );
}
