import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDownCircle, ArrowUpCircle, Clock } from "lucide-react";

interface ActivityItem {
  id: string;
  monitorName: string;
  statusChange: "down" | "up";
  timestamp: Date;
  duration?: string;
}

interface ActivityTimelineProps {
  activities: ActivityItem[];
  className?: string;
}

export const ActivityTimeline = ({
  activities,
  className,
}: ActivityTimelineProps) => {
  const getRelativeTime = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <Card className={cn("p-6", className)}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">Recent Activity</h3>
        <Clock className="h-4 w-4 text-muted-foreground" />
      </div>

      <div className="space-y-4">
        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No recent activity
          </p>
        ) : (
          activities.map((activity, index) => (
            <div key={activity.id} className="flex gap-3">
              {/* Timeline indicator */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "rounded-full p-1",
                    activity.statusChange === "up"
                      ? "bg-status-up/10 text-status-up"
                      : "bg-status-down/10 text-status-down"
                  )}
                >
                  {activity.statusChange === "up" ? (
                    <ArrowUpCircle className="h-4 w-4" />
                  ) : (
                    <ArrowDownCircle className="h-4 w-4" />
                  )}
                </div>
                {index < activities.length - 1 && (
                  <div className="h-full w-px bg-border" />
                )}
              </div>

              {/* Activity content */}
              <div className="flex-1 space-y-1 pb-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{activity.monitorName}</p>
                  <span className="text-xs text-muted-foreground">
                    {getRelativeTime(activity.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {activity.statusChange === "up" ? (
                    <span className="text-status-up">Recovered</span>
                  ) : (
                    <span className="text-status-down">Went down</span>
                  )}
                  {activity.duration && ` • ${activity.duration}`}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
