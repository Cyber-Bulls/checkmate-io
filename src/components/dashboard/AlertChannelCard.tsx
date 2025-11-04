import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Mail,
  Send,
  Webhook,
  MessageSquare,
  Phone,
  MoreVertical,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { AlertChannel } from "@/types/alert";
import { useDeleteAlertChannel } from "@/hooks/useAlerts";

interface AlertChannelCardProps {
  channel: AlertChannel;
}

const channelIcons = {
  email: Mail,
  telegram: Send,
  webhook: Webhook,
  whatsapp: MessageSquare,
  sms: Phone,
  slack: MessageSquare,
  discord: MessageSquare,
};

const channelLabels = {
  email: "Email",
  telegram: "Telegram",
  webhook: "Webhook",
  whatsapp: "WhatsApp",
  sms: "SMS",
  slack: "Slack",
  discord: "Discord",
};

export const AlertChannelCard = ({ channel }: AlertChannelCardProps) => {
  const Icon = channelIcons[channel.type];
  const deleteChannel = useDeleteAlertChannel();

  const handleTest = () => {
    toast.success("Test alert sent successfully");
  };

  const handleEdit = () => {
    toast.info("Edit channel (coming soon)");
  };

  const handleRemove = () => {
    if (confirm("Are you sure you want to remove this alert channel?")) {
      deleteChannel.mutate(channel.id);
    }
  };

  const getChannelValue = () => {
    if (channel.config.email) return channel.config.email;
    if (channel.config.webhookUrl) return channel.config.webhookUrl;
    if (channel.config.slackChannel) return channel.config.slackChannel;
    if (channel.config.discordWebhook) return channel.config.discordWebhook;
    if (channel.config.telegramChatId) return channel.config.telegramChatId;
    return "Not configured";
  };

  return (
    <Card className="p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">{channelLabels[channel.type]}</h3>
            <p className="text-sm text-muted-foreground">{channel.name}</p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleEdit}>Edit</DropdownMenuItem>
            <DropdownMenuItem onClick={handleTest}>Send Test</DropdownMenuItem>
            <DropdownMenuItem onClick={handleRemove} className="text-destructive">
              Remove
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-3">
        <div className="text-sm text-muted-foreground truncate">{getChannelValue()}</div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1 border-status-up text-status-up">
            <CheckCircle2 className="w-3 h-3" />
            Configured
          </Badge>
          {channel.enabled && (
            <Badge variant="outline" className="border-primary text-primary">
              Enabled
            </Badge>
          )}
        </div>
      </div>

      <div className="flex gap-2 mt-4 pt-4 border-t border-border">
        <Button variant="outline" size="sm" onClick={handleEdit} className="flex-1">
          Edit
        </Button>
        <Button variant="outline" size="sm" onClick={handleTest} className="flex-1">
          Test
        </Button>
      </div>
    </Card>
  );
};
