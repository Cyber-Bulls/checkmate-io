import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Pause, Play, Trash2, Download, AlertTriangle } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { ErrorState } from "@/components/dashboard/ErrorState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ResponseTimeChart } from "@/components/dashboard/ResponseTimeChart";
import { UptimeDonut } from "@/components/dashboard/UptimeDonut";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useMonitor, useMonitorStats, useDeleteMonitor } from "@/hooks/useMonitors";
import { useMonitorIncidents } from "@/hooks/useIncidents";
import { useMonitorsRealtime } from "@/hooks/useMonitorsRealtime";
import { toast } from "sonner";
import { formatDistance } from "date-fns";

// Mock chart data - will be replaced with real data
const mockChartData = Array.from({ length: 24 }, (_, i) => ({
  time: `${23 - i}h`,
  responseTime: Math.floor(Math.random() * 200) + 150,
})).reverse();

// Mock recent checks data
const mockRecentChecks = Array.from({ length: 10 }, (_, i) => ({
  id: `check-${i}`,
  timestamp: new Date(Date.now() - i * 2 * 60 * 1000),
  status: i === 0 ? "up" : "up",
  code: 200,
  responseTime: Math.floor(Math.random() * 100) + 150,
  region: "IN",
}));

export default function MonitorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  useMonitorsRealtime(); // Enable realtime updates
  const { data: monitor, isLoading, error } = useMonitor(id!);
  const { data: stats } = useMonitorStats(id!);
  const { data: incidents = [] } = useMonitorIncidents(id!);
  const deleteMonitor = useDeleteMonitor();

  const formatRelativeTime = (date: Date) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this monitor?")) {
      deleteMonitor.mutate(id!, {
        onSuccess: () => {
          navigate("/dashboard/monitors");
        },
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingState />
      </DashboardLayout>
    );
  }

  if (error || !monitor) {
    return (
      <DashboardLayout>
        <ErrorState 
          title="Failed to load monitor"
          message="Unable to fetch monitor details. Please try again."
          onRetry={() => window.location.reload()}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/dashboard/monitors")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold tracking-tight">
                  {monitor.name}
                </h1>
                <StatusBadge status={monitor.status} />
              </div>
              <p className="text-muted-foreground">{monitor.url}</p>
              <p className="text-sm text-muted-foreground">
                Response: {monitor.responseTime}ms • Last check:{" "}
                {formatRelativeTime(monitor.lastChecked)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon">
              <Play className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate(`/dashboard/monitors/${id}/edit`)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Current Status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-status-up">Operational</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Avg Response Time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{monitor.responseTime}ms</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Uptime (24h)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-status-up">
                {stats?.uptime24h || monitor.uptime}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Checks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,247</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Response Time</CardTitle>
              <CardDescription>Last 24 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponseTimeChart data={mockChartData} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Uptime Overview</CardTitle>
              <CardDescription>Last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <UptimeDonut percentage={stats?.uptime30d || monitor.uptime} />
            </CardContent>
          </Card>
        </div>

        {/* SSL Certificate - Coming Soon */}
        {monitor.sslCheck && (
          <Card>
            <CardHeader>
              <CardTitle>SSL Certificate</CardTitle>
              <CardDescription>Certificate information and status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Valid</p>
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded bg-status-up flex items-center justify-center text-white text-xs">✓</div>
                    <span className="font-medium">Yes</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Expires</p>
                  <p className="font-medium">2026-01-15 (285 days)</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Issuer</p>
                  <p className="font-medium">Let's Encrypt</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <Badge className="bg-status-up text-white">Active</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Incidents History */}
        {incidents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-status-warning" />
                Incident History
              </CardTitle>
              <CardDescription>Past downtime events for this monitor</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {incidents.map((incident) => {
                  const duration = incident.endTime
                    ? formatDistance(incident.startTime, incident.endTime)
                    : 'Ongoing';
                  
                  const severityColors = {
                    low: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
                    medium: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
                    high: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
                    critical: 'bg-red-500/10 text-red-600 border-red-500/20',
                  };

                  const statusColors = {
                    investigating: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20',
                    identified: 'bg-blue-500/10 text-blue-700 border-blue-500/20',
                    monitoring: 'bg-purple-500/10 text-purple-700 border-purple-500/20',
                    resolved: 'bg-status-up/10 text-status-up border-status-up/20',
                  };

                  return (
                    <div
                      key={incident.id}
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <Badge className={severityColors[incident.severity]}>
                              {incident.severity}
                            </Badge>
                            <Badge variant="outline" className={statusColors[incident.status]}>
                              {incident.status}
                            </Badge>
                          </div>
                          {incident.description && (
                            <p className="text-sm text-muted-foreground">
                              {incident.description}
                            </p>
                          )}
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                          <p>{incident.startTime.toLocaleString()}</p>
                          <p className="font-medium text-foreground">Duration: {duration}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Checks */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Checks</CardTitle>
                <CardDescription>Last 10 monitoring checks</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Response Time</TableHead>
                  <TableHead>Region</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockRecentChecks.map((check) => (
                  <TableRow key={check.id}>
                    <TableCell className="text-muted-foreground">
                      {formatRelativeTime(check.timestamp)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-status-up/10 text-status-up border-0">
                        <span className="inline-block w-2 h-2 rounded-full bg-status-up mr-2"></span>
                        Up
                      </Badge>
                    </TableCell>
                    <TableCell>{check.code}</TableCell>
                    <TableCell>{check.responseTime}ms</TableCell>
                    <TableCell>{check.region}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
