import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateAlertChannel } from "@/hooks/useAlerts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Mail, Send, Webhook, MessageSquare, Phone } from "lucide-react";
import { toast } from "sonner";

const channelTypes = [
  { value: "email", label: "Email", icon: Mail, description: "Send alerts via email" },
  { value: "telegram", label: "Telegram", icon: Send, description: "Telegram bot notifications" },
  { value: "webhook", label: "Webhook", icon: Webhook, description: "HTTP POST to your endpoint" },
  {
    value: "slack",
    label: "Slack",
    icon: MessageSquare,
    description: "Slack channel notifications",
  },
  {
    value: "discord",
    label: "Discord",
    icon: MessageSquare,
    description: "Discord webhook notifications",
  },
  { value: "whatsapp", label: "WhatsApp", icon: Phone, description: "WhatsApp messages (Premium)" },
  { value: "sms", label: "SMS", icon: Phone, description: "SMS text messages (Premium)" },
];

const channelSchema = z.object({
  type: z.enum(["email", "telegram", "webhook", "slack", "discord", "whatsapp", "sms"]),
  name: z.string().min(1, "Name is required"),
  value: z.string().min(1, "Value is required"),
});

type ChannelFormValues = z.infer<typeof channelSchema>;

interface AddChannelModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AddChannelModal = ({ open, onOpenChange }: AddChannelModalProps) => {
  const [step, setStep] = useState<"type" | "config">("type");
  const [selectedType, setSelectedType] = useState<string>("");
  const createChannel = useCreateAlertChannel();

  const form = useForm<ChannelFormValues>({
    resolver: zodResolver(channelSchema),
    defaultValues: {
      type: "email",
      name: "",
      value: "",
    },
  });

  const handleTypeSelect = (type: string) => {
    setSelectedType(type);
    form.setValue("type", type as any);
    setStep("config");
  };

  const handleBack = () => {
    setStep("type");
  };

  const onSubmit = (data: ChannelFormValues) => {
    const channelData = {
      name: data.name,
      type: data.type,
      enabled: true,
      config: {
        [data.type === 'email' ? 'email' : 
         data.type === 'webhook' ? 'webhookUrl' : 
         data.type === 'slack' ? 'slackChannel' :
         data.type === 'discord' ? 'discordWebhook' :
         data.type === 'telegram' ? 'telegramChatId' : 'value']: data.value
      }
    };
    
    createChannel.mutate(channelData, {
      onSuccess: () => {
        onOpenChange(false);
        setStep("type");
        form.reset();
      },
    });
  };

  const getValueLabel = () => {
    switch (selectedType) {
      case "email":
        return "Email Address";
      case "telegram":
        return "Bot Token";
      case "webhook":
        return "Webhook URL";
      case "slack":
        return "Slack Webhook URL";
      case "discord":
        return "Discord Webhook URL";
      case "whatsapp":
        return "Phone Number";
      case "sms":
        return "Phone Number";
      default:
        return "Value";
    }
  };

  const getValuePlaceholder = () => {
    switch (selectedType) {
      case "email":
        return "alerts@example.com";
      case "telegram":
        return "1234567890:ABCdefGHIjklMNOpqrsTUVwxyz";
      case "webhook":
        return "https://api.example.com/webhook";
      case "slack":
        return "https://hooks.slack.com/services/...";
      case "discord":
        return "https://discord.com/api/webhooks/...";
      case "whatsapp":
        return "+1234567890";
      case "sms":
        return "+1234567890";
      default:
        return "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {step === "type" ? "Add Alert Channel" : `Configure ${selectedType}`}
          </DialogTitle>
          <DialogDescription>
            {step === "type"
              ? "Choose how you want to receive alerts when monitors go down"
              : "Enter the details for your alert channel"}
          </DialogDescription>
        </DialogHeader>

        {step === "type" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            {channelTypes.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.value}
                  onClick={() => handleTypeSelect(type.value)}
                  className="p-4 border border-border rounded-lg hover:border-primary hover:bg-accent transition-colors text-left"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">{type.label}</h4>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Channel Name</FormLabel>
                    <FormControl>
                      <Input placeholder="My Primary Email" {...field} />
                    </FormControl>
                    <FormDescription>A friendly name to identify this channel</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{getValueLabel()}</FormLabel>
                    <FormControl>
                      <Input placeholder={getValuePlaceholder()} {...field} />
                    </FormControl>
                    <FormDescription>
                      {selectedType === "telegram" && "Get your bot token from @BotFather"}
                      {selectedType === "webhook" && "We'll send a POST request with alert data"}
                      {(selectedType === "whatsapp" || selectedType === "sms") &&
                        "Include country code (e.g., +1)"}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={handleBack}>
                  Back
                </Button>
                <Button type="submit" className="flex-1">
                  Add Channel
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
};
