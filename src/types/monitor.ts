export type MonitorStatus = "up" | "down" | "checking" | "paused";
export type MonitorType = "http" | "https" | "ping" | "port" | "keyword";
export type HttpMethod = "GET" | "POST" | "HEAD" | "OPTIONS";

export interface Monitor {
  id: string;
  userId?: string;
  name: string;
  url: string;
  type: MonitorType;
  status: MonitorStatus;
  uptime: number;
  responseTime: number;
  lastChecked: Date;
  interval: number;
  method: HttpMethod;
  expectedStatus: string;
  timeout: number;
  headers?: Array<{ key: string; value: string }>;
  body?: string;
  keyword?: string;
  sslCheck: boolean;
  sslExpiryDays: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MonitorStats {
  uptime24h: number;
  uptime7d: number;
  uptime30d: number;
  avgResponseTime: number;
  incidents: number;
  responseTimeHistory: Array<{
    time: string;
    responseTime: number;
  }>;
}

export interface CreateMonitorDto {
  name: string;
  url: string;
  type: MonitorType;
  interval: number;
  method: HttpMethod;
  expectedStatus: string;
  timeout: number;
  headers?: Array<{ key: string; value: string }>;
  body?: string;
  keyword?: string;
  sslCheck: boolean;
  sslExpiryDays: number;
}

export interface UpdateMonitorDto extends Partial<CreateMonitorDto> {}
