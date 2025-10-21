import { cn } from "@/lib/utils";

type Status = "up" | "down" | "checking" | "paused";

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig = {
  up: {
    label: "Up",
    className: "bg-status-up/10 text-status-up border-status-up/20",
  },
  down: {
    label: "Down",
    className: "bg-status-down/10 text-status-down border-status-down/20",
  },
  checking: {
    label: "Checking",
    className: "bg-status-checking/10 text-status-checking border-status-checking/20",
  },
  paused: {
    label: "Paused",
    className: "bg-muted text-muted-foreground border-border",
  },
};

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.className,
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
            status === "up" && "bg-status-up",
            status === "down" && "bg-status-down",
            status === "checking" && "bg-status-checking"
          )}
        />
        <span
          className={cn(
            "relative inline-flex h-2 w-2 rounded-full",
            status === "up" && "bg-status-up",
            status === "down" && "bg-status-down",
            status === "checking" && "bg-status-checking",
            status === "paused" && "bg-muted-foreground"
          )}
        />
      </span>
      {config.label}
    </span>
  );
};
