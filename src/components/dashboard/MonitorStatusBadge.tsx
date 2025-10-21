import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./StatusBadge";

type Status = "up" | "down" | "checking" | "paused";

interface MonitorStatusBadgeProps {
  name: string;
  status: Status;
  url: string;
  responseTime?: number;
  onClick?: () => void;
}

export const MonitorStatusBadge = ({
  name,
  status,
  url,
  responseTime,
  onClick,
}: MonitorStatusBadgeProps) => {
  return (
    <Card
      className={cn(
        "group relative cursor-pointer overflow-hidden p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold">{name}</h3>
            <p className="truncate text-sm text-muted-foreground">{url}</p>
          </div>
          <StatusBadge status={status} />
        </div>

        {responseTime !== undefined && status === "up" && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span>Response:</span>
            <span className="font-medium text-foreground">{responseTime}ms</span>
          </div>
        )}
      </div>

      {/* Hover gradient effect */}
      <div className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
      </div>
    </Card>
  );
};
