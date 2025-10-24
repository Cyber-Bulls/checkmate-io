import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { MonitorStatusBadge } from "@/components/dashboard/MonitorStatusBadge";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Activity,
  Clock,
  TrendingUp,
  AlertCircle,
  Plus,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

// Mock data
const mockStats = {
  totalMonitors: 12,
  uptime: 99.9,
  activeIncidents: 1,
  avgResponseTime: 234,
};

const mockMonitors = [
  {
    id: "1",
    name: "Website Homepage",
    url: "https://example.com",
    status: "up" as const,
    responseTime: 234,
  },
  {
    id: "2",
    name: "API Server",
    url: "https://api.example.com",
    status: "up" as const,
    responseTime: 156,
  },
  {
    id: "3",
    name: "Database",
    url: "https://db.example.com",
    status: "down" as const,
  },
  {
    id: "4",
    name: "CDN",
    url: "https://cdn.example.com",
    status: "checking" as const,
    responseTime: 89,
  },
  {
    id: "5",
    name: "Email Service",
    url: "https://mail.example.com",
    status: "up" as const,
    responseTime: 312,
  },
  {
    id: "6",
    name: "Payment Gateway",
    url: "https://payment.example.com",
    status: "paused" as const,
  },
];

const mockActivity = [
  {
    id: "1",
    monitorName: "Database",
    statusChange: "down" as const,
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
  },
  {
    id: "2",
    monitorName: "API Server",
    statusChange: "up" as const,
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    duration: "2m downtime",
  },
  {
    id: "3",
    monitorName: "Website Homepage",
    statusChange: "up" as const,
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
    duration: "5m downtime",
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingState />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-8 animate-fade-in">
        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Monitors"
            value={mockStats.totalMonitors}
            icon={Activity}
            trend="+2 this week"
            trendUp
            className="hover-scale"
          />
          <StatsCard
            title="Overall Uptime"
            value={`${mockStats.uptime}%`}
            icon={TrendingUp}
            trend="+0.2% from last week"
            trendUp
            className="hover-scale"
          />
          <StatsCard
            title="Active Incidents"
            value={mockStats.activeIncidents}
            icon={AlertCircle}
            trend={mockStats.activeIncidents > 0 ? "Needs attention" : "All good"}
            trendUp={mockStats.activeIncidents === 0}
            className="hover-scale"
          />
          <StatsCard
            title="Avg Response Time"
            value={`${mockStats.avgResponseTime}ms`}
            icon={Clock}
            trend="-12ms from last week"
            trendUp
            className="hover-scale"
          />
        </div>

        {/* Quick Actions */}
        <Card className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Quick Actions</h2>
              <p className="text-sm text-muted-foreground">
                Get started by creating your first monitor
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => navigate("/dashboard/monitors/new")}
                className="gap-2"
                aria-label="Create new monitor"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                New Monitor
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/dashboard/monitors")}
                className="gap-2"
                aria-label="View all monitors"
              >
                View All Monitors
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Monitor Status Grid */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Monitor Status</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/dashboard/monitors")}
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mockMonitors.map((monitor) => (
              <MonitorStatusBadge
                key={monitor.id}
                name={monitor.name}
                url={monitor.url}
                status={monitor.status}
                responseTime={monitor.responseTime}
                onClick={() => navigate(`/dashboard/monitors/${monitor.id}`)}
              />
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <ActivityTimeline activities={mockActivity} />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
