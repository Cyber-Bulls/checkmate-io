import pb from './pocketbase';
import type { Monitor, MonitorStats, CreateMonitorDto, UpdateMonitorDto } from '@/types/monitor';
import type { AlertChannel, CreateAlertChannelDto, UpdateAlertChannelDto } from '@/types/alert';
import type { StatusPage, CreateStatusPageDto, UpdateStatusPageDto } from '@/types/status-page';
import type { DashboardStats, Activity } from '@/types/dashboard';
import type { Incident, CreateIncidentDto, UpdateIncidentDto } from '@/types/incident';

// Helper to calculate stats from monitor checks
function calculateStatsFromChecks(checks: any[]): MonitorStats {
  if (checks.length === 0) {
    return {
      uptime24h: 100,
      uptime7d: 100,
      uptime30d: 100,
      avgResponseTime: 0,
      incidents: 0,
      responseTimeHistory: [],
    };
  }

  const now = new Date();
  const day24Ago = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const day7Ago = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const day30Ago = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const checks24h = checks.filter(c => new Date(c.timestamp) >= day24Ago);
  const checks7d = checks.filter(c => new Date(c.timestamp) >= day7Ago);
  const checks30d = checks.filter(c => new Date(c.timestamp) >= day30Ago);

  const calculateUptime = (checks: any[]) => {
    if (checks.length === 0) return 100;
    const upChecks = checks.filter(c => c.status === 'up').length;
    return (upChecks / checks.length) * 100;
  };

  const avgResponseTime = checks.reduce((sum, c) => sum + (c.responseTime || 0), 0) / checks.length;
  
  // Count incidents (consecutive down checks)
  let incidents = 0;
  let inIncident = false;
  for (const check of checks) {
    if (check.status === 'down' && !inIncident) {
      incidents++;
      inIncident = true;
    } else if (check.status === 'up') {
      inIncident = false;
    }
  }

  // Get last 24 checks for history
  const responseTimeHistory = checks.slice(0, 24).reverse().map(c => ({
    time: new Date(c.timestamp).toLocaleTimeString(),
    responseTime: c.responseTime || 0,
  }));

  return {
    uptime24h: calculateUptime(checks24h),
    uptime7d: calculateUptime(checks7d),
    uptime30d: calculateUptime(checks30d),
    avgResponseTime: Math.round(avgResponseTime),
    incidents,
    responseTimeHistory,
  };
}

// Monitor API
export const monitorApi = {
  getAll: async (): Promise<Monitor[]> => {
    if (!pb.authStore.isValid) {
      throw new Error('Not authenticated');
    }
    
    const records = await pb.collection('monitors').getFullList({
      sort: '-created',
      filter: `userId = "${pb.authStore.model?.id}"`,
    });
    
    return records.map(record => ({
      id: record.id,
      name: record.name,
      url: record.url,
      type: record.type,
      status: record.status,
      uptime: record.uptime || 100,
      responseTime: record.responseTime || 0,
      lastChecked: new Date(record.lastChecked || record.created),
      interval: record.interval,
      method: record.method,
      expectedStatus: record.expectedStatus,
      timeout: record.timeout,
      headers: record.headers,
      body: record.body,
      keyword: record.keyword,
      sslCheck: record.sslCheck,
      sslExpiryDays: record.sslExpiryDays,
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    }));
  },
  
  getById: async (id: string): Promise<Monitor> => {
    const record = await pb.collection('monitors').getOne(id);
    
    return {
      id: record.id,
      name: record.name,
      url: record.url,
      type: record.type,
      status: record.status,
      uptime: record.uptime || 100,
      responseTime: record.responseTime || 0,
      lastChecked: new Date(record.lastChecked || record.created),
      interval: record.interval,
      method: record.method,
      expectedStatus: record.expectedStatus,
      timeout: record.timeout,
      headers: record.headers,
      body: record.body,
      keyword: record.keyword,
      sslCheck: record.sslCheck,
      sslExpiryDays: record.sslExpiryDays,
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    };
  },
  
  create: async (data: CreateMonitorDto): Promise<Monitor> => {
    if (!pb.authStore.isValid) {
      throw new Error('Not authenticated');
    }
    
    const record = await pb.collection('monitors').create({
      ...data,
      userId: pb.authStore.model?.id,
      status: 'checking',
      uptime: 100,
      responseTime: 0,
      lastChecked: new Date().toISOString(),
    });
    
    return monitorApi.getById(record.id);
  },
  
  update: async (id: string, data: UpdateMonitorDto): Promise<Monitor> => {
    const record = await pb.collection('monitors').update(id, data);
    return monitorApi.getById(record.id);
  },
  
  delete: async (id: string): Promise<void> => {
    await pb.collection('monitors').delete(id);
  },
  
  pause: async (id: string): Promise<Monitor> => {
    const record = await pb.collection('monitors').update(id, {
      status: 'paused',
      pausedAt: new Date().toISOString(),
    });
    return monitorApi.getById(record.id);
  },
  
  resume: async (id: string): Promise<Monitor> => {
    const record = await pb.collection('monitors').update(id, {
      status: 'checking',
      pausedAt: null,
    });
    return monitorApi.getById(record.id);
  },
  
  getStats: async (id: string): Promise<MonitorStats> => {
    const checks = await pb.collection('monitor_checks').getFullList({
      filter: `monitorId = "${id}"`,
      sort: '-timestamp',
      limit: 1000,
    });
    
    return calculateStatsFromChecks(checks);
  },
};

// Alert Channel API
export const alertApi = {
  getAll: async (): Promise<AlertChannel[]> => {
    if (!pb.authStore.isValid) {
      throw new Error('Not authenticated');
    }
    
    const records = await pb.collection('alert_channels').getFullList({
      sort: '-created',
      filter: `userId = "${pb.authStore.model?.id}"`,
    });
    
    return records.map(record => ({
      id: record.id,
      name: record.name,
      type: record.type,
      enabled: record.enabled,
      config: record.config,
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    }));
  },
  
  getById: async (id: string): Promise<AlertChannel> => {
    const record = await pb.collection('alert_channels').getOne(id);
    
    return {
      id: record.id,
      name: record.name,
      type: record.type,
      enabled: record.enabled,
      config: record.config,
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    };
  },
  
  create: async (data: CreateAlertChannelDto): Promise<AlertChannel> => {
    if (!pb.authStore.isValid) {
      throw new Error('Not authenticated');
    }
    
    const record = await pb.collection('alert_channels').create({
      ...data,
      userId: pb.authStore.model?.id,
    });
    
    return alertApi.getById(record.id);
  },
  
  update: async (id: string, data: UpdateAlertChannelDto): Promise<AlertChannel> => {
    const record = await pb.collection('alert_channels').update(id, data);
    return alertApi.getById(record.id);
  },
  
  delete: async (id: string): Promise<void> => {
    await pb.collection('alert_channels').delete(id);
  },
};

// Status Page API
export const statusPageApi = {
  getAll: async (): Promise<StatusPage[]> => {
    if (!pb.authStore.isValid) {
      throw new Error('Not authenticated');
    }
    
    const records = await pb.collection('status_pages').getFullList({
      sort: '-created',
      filter: `userId = "${pb.authStore.model?.id}"`,
    });
    
    return records.map(record => ({
      id: record.id,
      name: record.name,
      slug: record.slug,
      description: record.description,
      isPublic: record.isPublic,
      monitors: record.monitors || [],
      customDomain: record.customDomain,
      branding: record.branding || {},
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    }));
  },
  
  getById: async (id: string): Promise<StatusPage> => {
    const record = await pb.collection('status_pages').getOne(id);
    
    return {
      id: record.id,
      name: record.name,
      slug: record.slug,
      description: record.description,
      isPublic: record.isPublic,
      monitors: record.monitors || [],
      customDomain: record.customDomain,
      branding: record.branding || {},
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    };
  },
  
  getBySlug: async (slug: string): Promise<StatusPage> => {
    const record = await pb.collection('status_pages').getFirstListItem(`slug = "${slug}"`);
    
    return {
      id: record.id,
      name: record.name,
      slug: record.slug,
      description: record.description,
      isPublic: record.isPublic,
      monitors: record.monitors || [],
      customDomain: record.customDomain,
      branding: record.branding || {},
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    };
  },
  
  create: async (data: CreateStatusPageDto): Promise<StatusPage> => {
    if (!pb.authStore.isValid) {
      throw new Error('Not authenticated');
    }
    
    const record = await pb.collection('status_pages').create({
      ...data,
      userId: pb.authStore.model?.id,
    });
    
    return statusPageApi.getById(record.id);
  },
  
  update: async (id: string, data: UpdateStatusPageDto): Promise<StatusPage> => {
    const record = await pb.collection('status_pages').update(id, data);
    return statusPageApi.getById(record.id);
  },
  
  delete: async (id: string): Promise<void> => {
    await pb.collection('status_pages').delete(id);
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const monitors = await monitorApi.getAll();
    
    if (monitors.length === 0) {
      return {
        totalMonitors: 0,
        uptime: 100,
        activeIncidents: 0,
        avgResponseTime: 0,
      };
    }
    
    const totalUptime = monitors.reduce((sum, m) => sum + m.uptime, 0);
    const avgUptime = totalUptime / monitors.length;
    
    const activeIncidents = monitors.filter(m => m.status === 'down').length;
    
    const totalResponseTime = monitors.reduce((sum, m) => sum + m.responseTime, 0);
    const avgResponseTime = Math.round(totalResponseTime / monitors.length);
    
    return {
      totalMonitors: monitors.length,
      uptime: Math.round(avgUptime * 10) / 10,
      activeIncidents,
      avgResponseTime,
    };
  },
  
  getActivity: async (): Promise<Activity[]> => {
    const checks = await pb.collection('monitor_checks').getFullList({
      sort: '-timestamp',
      limit: 20,
      expand: 'monitorId',
    });
    
    return checks
      .filter(check => check.expand?.monitorId)
      .map(check => ({
        id: check.id,
        monitorName: check.expand.monitorId.name,
        statusChange: check.status,
        timestamp: new Date(check.timestamp),
        duration: check.duration,
      }));
  },
};

// Incidents API
export const incidentsApi = {
  getAll: async (): Promise<Incident[]> => {
    if (!pb.authStore.isValid) {
      throw new Error('Not authenticated');
    }
    
    const monitors = await pb.collection('monitors').getFullList({
      filter: `userId = "${pb.authStore.model?.id}"`,
    });
    
    const monitorIds = monitors.map(m => m.id);
    if (monitorIds.length === 0) return [];
    
    const records = await pb.collection('incidents').getFullList({
      filter: monitorIds.map(id => `monitorId = "${id}"`).join(' || '),
      sort: '-startTime',
    });
    
    return records.map(record => ({
      id: record.id,
      monitorId: record.monitorId,
      startTime: new Date(record.startTime),
      endTime: record.endTime ? new Date(record.endTime) : undefined,
      status: record.status,
      severity: record.severity,
      description: record.description,
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    }));
  },
  
  getByMonitor: async (monitorId: string): Promise<Incident[]> => {
    const records = await pb.collection('incidents').getFullList({
      filter: `monitorId = "${monitorId}"`,
      sort: '-startTime',
    });
    
    return records.map(record => ({
      id: record.id,
      monitorId: record.monitorId,
      startTime: new Date(record.startTime),
      endTime: record.endTime ? new Date(record.endTime) : undefined,
      status: record.status,
      severity: record.severity,
      description: record.description,
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    }));
  },
  
  getById: async (id: string): Promise<Incident> => {
    const record = await pb.collection('incidents').getOne(id);
    
    return {
      id: record.id,
      monitorId: record.monitorId,
      startTime: new Date(record.startTime),
      endTime: record.endTime ? new Date(record.endTime) : undefined,
      status: record.status,
      severity: record.severity,
      description: record.description,
      createdAt: new Date(record.created),
      updatedAt: new Date(record.updated),
    };
  },
  
  create: async (data: CreateIncidentDto): Promise<Incident> => {
    if (!pb.authStore.isValid) {
      throw new Error('Not authenticated');
    }
    
    const record = await pb.collection('incidents').create({
      monitorId: data.monitorId,
      startTime: data.startTime.toISOString(),
      status: data.status,
      severity: data.severity,
      description: data.description,
    });
    
    return incidentsApi.getById(record.id);
  },
  
  update: async (id: string, data: UpdateIncidentDto): Promise<Incident> => {
    const updateData: any = {};
    if (data.status) updateData.status = data.status;
    if (data.severity) updateData.severity = data.severity;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.startTime) updateData.startTime = data.startTime.toISOString();
    if (data.endTime) updateData.endTime = data.endTime.toISOString();
    
    const record = await pb.collection('incidents').update(id, updateData);
    return incidentsApi.getById(record.id);
  },
  
  delete: async (id: string): Promise<void> => {
    await pb.collection('incidents').delete(id);
  },
};
