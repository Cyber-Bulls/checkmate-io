import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { MonitorStatusBadge } from "@/components/dashboard/MonitorStatusBadge";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { ErrorState } from "@/components/dashboard/ErrorState";
import { ResponseTimeChart } from "@/components/dashboard/ResponseTimeChart";
import { UptimeDonut } from "@/components/dashboard/UptimeDonut";
import { LiveActivityFeed } from "@/components/dashboard/LiveActivityFeed";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDashboardStats, useActivity } from "@/hooks/useDashboard";
import { useMonitors } from "@/hooks/useMonitors";
import { useMonitorsRealtime } from "@/hooks/useMonitorsRealtime";
import {
  Activity,
  Clock,
  TrendingUp,
  AlertCircle,
  Plus,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  useMonitorsRealtime(); // Enable realtime updates
  const { data: stats, isLoading: statsLoading, error: statsError } = useDashboardStats();
  const { data: activity, isLoading: activityLoading } = useActivity();
  const { data: monitors, isLoading: monitorsLoading } = useMonitors();

  const isLoading = statsLoading || activityLoading || monitorsLoading;

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingState />
      </DashboardLayout>
    );
  }

  if (statsError) {
    return (
      <DashboardLayout>
        <ErrorState 
          title="Failed to load dashboard"
          message="Unable to fetch dashboard data. Please try again."
          onRetry={() => window.location.reload()}
        />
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
            value={stats?.totalMonitors || 0}
            icon={Activity}
            trend="+2 this week"
            trendUp
            className="hover-scale"
          />
          <StatsCard
            title="Overall Uptime"
            value={`${stats?.uptime || 0}%`}
            icon={TrendingUp}
            trend="+0.2% from last week"
            trendUp
            className="hover-scale"
          />
          <StatsCard
            title="Active Incidents"
            value={stats?.activeIncidents || 0}
            icon={AlertCircle}
            trend={(stats?.activeIncidents || 0) > 0 ? "Needs attention" : "All good"}
            trendUp={(stats?.activeIncidents || 0) === 0}
            className="hover-scale"
          />
          <StatsCard
            title="Avg Response Time"
            value={`${stats?.avgResponseTime || 0}ms`}
            icon={Clock}
            trend="-12ms from last week"
            trendUp
            className="hover-scale"
          />
        </div>

        {/* Charts and Live Activity */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Response Time</h2>
            <p className="text-sm text-muted-foreground mb-4">Last 24 hours</p>
            <ResponseTimeChart
              data={monitors?.[0] ? Array.from({ length: 24 }, (_, i) => ({
                time: `${23 - i}h`,
                responseTime: Math.floor(Math.random() * 200) + 150,
              })).reverse() : []}
            />
          </Card>
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Uptime Overview</h2>
            <p className="text-sm text-muted-foreground mb-4">Last 30 days</p>
            <UptimeDonut percentage={stats?.uptime || 0} />
          </Card>
          <LiveActivityFeed />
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
            {monitors?.slice(0, 6).map((monitor: any) => (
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
        <ActivityTimeline 
          activities={activity?.filter(a => a.statusChange === 'up' || a.statusChange === 'down') as Array<{id: string; monitorName: string; statusChange: 'up' | 'down'; timestamp: Date; duration?: string}> || []} 
        />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
