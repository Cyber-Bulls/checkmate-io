import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { Button } from "@/components/ui/button";
import { Plus, Bell } from "lucide-react";
import { AlertChannelCard } from "@/components/dashboard/AlertChannelCard";
import { AddChannelModal } from "@/components/dashboard/AddChannelModal";

// Mock data
const mockChannels = [
  {
    id: "1",
    type: "email" as const,
    name: "Primary Email",
    value: "alerts@example.com",
    verified: true,
    active: true,
  },
  {
    id: "2",
    type: "telegram" as const,
    name: "Telegram Bot",
    value: "@mybot",
    verified: false,
    active: true,
  },
  {
    id: "3",
    type: "webhook" as const,
    name: "Slack Webhook",
    value: "https://hooks.slack.com/...",
    verified: true,
    active: true,
  },
];

export default function AlertChannels() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [channels] = useState(mockChannels);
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
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Alert Channels</h1>
            <p className="text-muted-foreground mt-2">
              Configure how you want to be notified when monitors go down
            </p>
          </div>
          <Button onClick={() => setIsAddModalOpen(true)} className="gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            Add Channel
          </Button>
        </div>

        {/* Channels Grid */}
        {channels.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {channels.map((channel) => (
              <AlertChannelCard key={channel.id} channel={channel} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="No alert channels configured"
            description="Add your first alert channel to start receiving notifications about monitor status changes"
            action={{
              label: "Add Channel",
              onClick: () => setIsAddModalOpen(true)
            }}
          />
        )}

        <AddChannelModal open={isAddModalOpen} onOpenChange={setIsAddModalOpen} />
      </div>
    </DashboardLayout>
  );
}
