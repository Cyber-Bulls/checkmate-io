import { useState, useEffect } from "react";
import { Plus, Search, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MonitorCard } from "@/components/dashboard/MonitorCard";

// Mock data
const mockMonitors = [
  {
    id: "1",
    name: "Website Homepage",
    url: "https://example.com",
    status: "up" as const,
    uptime: 99.9,
    responseTime: 234,
    lastChecked: new Date(Date.now() - 120000),
  },
  {
    id: "2",
    name: "API Server",
    url: "https://api.example.com",
    status: "up" as const,
    uptime: 100,
    responseTime: 156,
    lastChecked: new Date(Date.now() - 60000),
  },
  {
    id: "3",
    name: "Database Endpoint",
    url: "https://db.example.com",
    status: "down" as const,
    uptime: 95.2,
    responseTime: 0,
    lastChecked: new Date(Date.now() - 300000),
  },
  {
    id: "4",
    name: "CDN Status",
    url: "https://cdn.example.com",
    status: "checking" as const,
    uptime: 99.5,
    responseTime: 89,
    lastChecked: new Date(Date.now() - 30000),
  },
  {
    id: "5",
    name: "Email Service",
    url: "https://mail.example.com",
    status: "paused" as const,
    uptime: 98.7,
    responseTime: 0,
    lastChecked: new Date(Date.now() - 3600000),
  },
];

export default function MonitorList() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredMonitors = mockMonitors
    .filter((monitor) => {
      const matchesSearch = monitor.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || monitor.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "status":
          return a.status.localeCompare(b.status);
        case "uptime":
          return b.uptime - a.uptime;
        case "response":
          return a.responseTime - b.responseTime;
        default:
          return 0;
      }
    });

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingState />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Monitors</h1>
            <p className="text-muted-foreground">
              Manage and monitor your endpoints
            </p>
          </div>
          <Button
            onClick={() => navigate("/dashboard/monitors/new")}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            New Monitor
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search monitors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              aria-label="Search monitors"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="up">Up</SelectItem>
              <SelectItem value="down">Down</SelectItem>
              <SelectItem value="checking">Checking</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="status">Status</SelectItem>
              <SelectItem value="uptime">Uptime</SelectItem>
              <SelectItem value="response">Response Time</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Monitor Grid */}
        {filteredMonitors.length === 0 ? (
          <EmptyState
            icon={Activity}
            title={searchQuery || statusFilter !== "all" ? "No monitors found" : "No monitors yet"}
            description={
              searchQuery || statusFilter !== "all"
                ? "Try adjusting your search query or filters"
                : "Get started by creating your first monitor to track your endpoints"
            }
            action={!searchQuery && statusFilter === "all" ? {
              label: "Create Monitor",
              onClick: () => navigate("/dashboard/monitors/new")
            } : undefined}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMonitors.map((monitor) => (
              <MonitorCard key={monitor.id} monitor={monitor} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
