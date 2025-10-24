import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Pause, Play, Trash2, Download } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ResponseTimeChart } from "@/components/dashboard/ResponseTimeChart";
import { UptimeDonut } from "@/components/dashboard/UptimeDonut";
import { Badge } from "@/components/ui/badge";

// Mock data
const mockMonitor = {
  id: "1",
  name: "Website Homepage",
  url: "https://example.com",
  status: "up" as const,
  currentResponseTime: 234,
  lastChecked: new Date(Date.now() - 120000),
  uptime: {
    "24h": 99.9,
    "7d": 99.5,
    "30d": 98.8,
  },
  ssl: {
    valid: true,
    expiresAt: "2026-01-15",
    daysRemaining: 285,
    issuer: "Let's Encrypt",
  },
  recentChecks: [
    { timestamp: new Date(Date.now() - 120000), status: "up", statusCode: 200, responseTime: 234, region: "IN" },
    { timestamp: new Date(Date.now() - 420000), status: "up", statusCode: 200, responseTime: 256, region: "IN" },
    { timestamp: new Date(Date.now() - 720000), status: "up", statusCode: 200, responseTime: 189, region: "IN" },
    { timestamp: new Date(Date.now() - 1020000), status: "down", statusCode: 500, responseTime: 0, region: "IN" },
    { timestamp: new Date(Date.now() - 1320000), status: "up", statusCode: 200, responseTime: 198, region: "IN" },
  ],
};

const mockChartData = Array.from({ length: 24 }, (_, i) => ({
  time: `${23 - i}h`,
  responseTime: Math.floor(Math.random() * 200) + 150,
})).reverse();

export default function MonitorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const formatRelativeTime = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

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
                  {mockMonitor.name}
                </h1>
                <StatusBadge status={mockMonitor.status} />
              </div>
              <p className="text-muted-foreground">{mockMonitor.url}</p>
              <p className="text-sm text-muted-foreground">
                Response: {mockMonitor.currentResponseTime}ms • Last check:{" "}
                {formatRelativeTime(mockMonitor.lastChecked)}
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
            <Button variant="outline" size="icon">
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
              <div className="text-2xl font-bold">{mockMonitor.currentResponseTime}ms</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Uptime (24h)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-status-up">
                {mockMonitor.uptime["24h"]}%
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
              <UptimeDonut percentage={mockMonitor.uptime["30d"]} />
            </CardContent>
          </Card>
        </div>

        {/* SSL Certificate */}
        <Card>
          <CardHeader>
            <CardTitle>SSL Certificate</CardTitle>
            <CardDescription>Certificate information and status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Valid</p>
                <p className="text-lg font-semibold">
                  {mockMonitor.ssl.valid ? "✅ Yes" : "❌ No"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Expires</p>
                <p className="text-lg font-semibold">
                  {mockMonitor.ssl.expiresAt} ({mockMonitor.ssl.daysRemaining} days)
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Issuer</p>
                <p className="text-lg font-semibold">{mockMonitor.ssl.issuer}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Status</p>
                <Badge variant="up">Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Checks */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Checks</CardTitle>
                <CardDescription>Last 10 monitoring checks</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm font-medium text-muted-foreground">
                    <th className="pb-2">Timestamp</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Code</th>
                    <th className="pb-2">Response Time</th>
                    <th className="pb-2">Region</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {mockMonitor.recentChecks.map((check, index) => (
                    <tr key={index} className="border-b last:border-0">
                      <td className="py-3">{formatRelativeTime(check.timestamp)}</td>
                      <td className="py-3">
                        <StatusBadge status={check.status as any} />
                      </td>
                      <td className="py-3">{check.statusCode}</td>
                      <td className="py-3">
                        {check.responseTime > 0 ? `${check.responseTime}ms` : "-"}
                      </td>
                      <td className="py-3">{check.region}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
