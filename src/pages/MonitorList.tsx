import { useState } from "react";
import { Plus, Search, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { ErrorState } from "@/components/dashboard/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMonitors } from "@/hooks/useMonitors";
import { useMonitorsRealtime } from "@/hooks/useMonitorsRealtime";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MonitorCard } from "@/components/dashboard/MonitorCard";

export default function MonitorList() {
  const navigate = useNavigate();
  useMonitorsRealtime(); // Enable realtime updates
  const { data: monitors, isLoading, error } = useMonitors();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  const filteredMonitors = (monitors || [])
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

  if (error) {
    return (
      <DashboardLayout>
        <ErrorState 
          title="Failed to load monitors"
          message="Unable to fetch monitor data. Please try again."
          onRetry={() => window.location.reload()}
        />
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
