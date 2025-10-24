export type AlertChannelType = "email" | "slack" | "webhook" | "discord" | "telegram" | "whatsapp" | "sms";

export interface AlertChannel {
  id: string;
  name: string;
  type: AlertChannelType;
  enabled: boolean;
  config: {
    email?: string;
    webhookUrl?: string;
    slackChannel?: string;
    discordWebhook?: string;
    telegramChatId?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAlertChannelDto {
  name: string;
  type: AlertChannelType;
  enabled: boolean;
  config: AlertChannel['config'];
}

export interface UpdateAlertChannelDto extends Partial<CreateAlertChannelDto> {}
