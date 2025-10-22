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
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface AlertChannel {
  id: string;
  type: "email" | "telegram" | "webhook" | "whatsapp" | "sms" | "slack" | "discord";
  name: string;
  value: string;
  verified: boolean;
  active: boolean;
}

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

  const handleTest = () => {
    toast.success("Test alert sent successfully");
  };

  const handleEdit = () => {
    toast.info("Edit channel (coming soon)");
  };

  const handleRemove = () => {
    toast.success("Channel removed");
  };

  const handleVerify = () => {
    toast.info("Verification email sent");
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
            {!channel.verified && (
              <DropdownMenuItem onClick={handleVerify}>Verify</DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={handleRemove} className="text-destructive">
              Remove
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-3">
        <div className="text-sm text-muted-foreground truncate">{channel.value}</div>

        <div className="flex items-center gap-2">
          {channel.verified ? (
            <Badge variant="outline" className="gap-1 border-status-up text-status-up">
              <CheckCircle2 className="w-3 h-3" />
              Verified
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 border-status-warning text-status-warning">
              <AlertCircle className="w-3 h-3" />
              Not Verified
            </Badge>
          )}
          {channel.active && (
            <Badge variant="outline" className="border-primary text-primary">
              Active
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
