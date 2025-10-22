import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Alert Channels</h1>
            <p className="text-muted-foreground mt-2">
              Configure how you want to be notified when monitors go down
            </p>
          </div>
          <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Channel
          </Button>
        </div>

        {/* Channels Grid */}
        {channels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {channels.map((channel) => (
              <AlertChannelCard key={channel.id} channel={channel} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-card rounded-lg border border-border">
            <p className="text-muted-foreground mb-4">No alert channels configured yet</p>
            <Button onClick={() => setIsAddModalOpen(true)} variant="outline" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Your First Channel
            </Button>
          </div>
        )}

        <AddChannelModal open={isAddModalOpen} onOpenChange={setIsAddModalOpen} />
      </div>
    </DashboardLayout>
  );
}
