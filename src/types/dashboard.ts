import { MonitorStatus } from "./monitor";

export interface DashboardStats {
  totalMonitors: number;
  uptime: number;
  activeIncidents: number;
  avgResponseTime: number;
}

export interface Activity {
  id: string;
  monitorName: string;
  statusChange: MonitorStatus;
  timestamp: Date;
  duration?: string;
}
