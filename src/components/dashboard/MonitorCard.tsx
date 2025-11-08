import { MoreVertical, Pause, Play, Edit, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { StatusBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";
import { usePauseMonitor, useResumeMonitor, useDeleteMonitor } from "@/hooks/useMonitors";
import { useState } from "react";

type Status = "up" | "down" | "checking" | "paused";

interface Monitor {
  id: string;
  name: string;
  url: string;
  status: Status;
  uptime: number;
  responseTime: number;
  lastChecked: Date;
}

interface MonitorCardProps {
  monitor: Monitor;
}

export const MonitorCard = ({ monitor }: MonitorCardProps) => {
  const navigate = useNavigate();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const pauseMutation = usePauseMonitor();
  const resumeMutation = useResumeMonitor();
  const deleteMutation = useDeleteMonitor();

  const handlePause = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (monitor.status === "paused") {
      await resumeMutation.mutateAsync(monitor.id);
    } else {
      await pauseMutation.mutateAsync(monitor.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/dashboard/monitors/${monitor.id}/edit`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    await deleteMutation.mutateAsync(monitor.id);
    setShowDeleteDialog(false);
  };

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
    <>
      <Card
        className="group relative cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
        onClick={() => navigate(`/dashboard/monitors/${monitor.id}`)}
      >
        <div className="space-y-4 p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold">{monitor.name}</h3>
              <p className="truncate text-sm text-muted-foreground">
                {monitor.url}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={monitor.status} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={handleEdit}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handlePause}>
                    {monitor.status === "paused" ? (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Resume
                      </>
                    ) : (
                      <>
                        <Pause className="mr-2 h-4 w-4" />
                        Pause
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleDelete}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Metrics */}
          <div className="flex items-center justify-between text-sm">
            <div>
              <span className="text-muted-foreground">Uptime:</span>
              <span
                className={cn(
                  "ml-1 font-medium",
                  monitor.uptime >= 99
                    ? "text-status-up"
                    : monitor.uptime >= 95
                      ? "text-status-warning"
                      : "text-status-down"
                )}
              >
                {monitor.uptime}%
              </span>
            </div>
            {monitor.status === "up" && (
              <div>
                <span className="text-muted-foreground">Response:</span>
                <span className="ml-1 font-medium">{monitor.responseTime}ms</span>
              </div>
            )}
          </div>

          {/* Last Checked */}
          <div className="text-xs text-muted-foreground">
            Last checked: {formatRelativeTime(monitor.lastChecked)}
          </div>
        </div>

        {/* Hover gradient effect */}
        <div className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
        </div>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Monitor</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{monitor.name}"? This action cannot be undone.
              All historical data for this monitor will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};