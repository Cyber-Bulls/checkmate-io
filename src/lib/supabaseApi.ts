import { supabase } from '@/integrations/supabase/client';
import type { Monitor, CreateMonitorDto, UpdateMonitorDto, MonitorStats } from '@/types/monitor';
import type { AlertChannel, CreateAlertChannelDto, UpdateAlertChannelDto } from '@/types/alert';
import type { StatusPage, CreateStatusPageDto, UpdateStatusPageDto } from '@/types/status-page';
import type { Incident, CreateIncidentDto, UpdateIncidentDto } from '@/types/incident';
import type { DashboardStats, Activity } from '@/types/dashboard';

// Monitor API
export const monitorApi = {
  async getAll(): Promise<Monitor[]> {
    const { data, error } = await supabase
      .from('monitors')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(m => ({
      ...m,
      type: m.type as any,
      method: m.method as any,
      status: m.status as any,
      lastChecked: m.last_checked ? new Date(m.last_checked) : new Date(),
      createdAt: new Date(m.created_at),
      updatedAt: new Date(m.updated_at),
      userId: m.user_id,
      responseTime: m.response_time || 0,
      expectedStatus: m.expected_status,
      sslCheck: m.ssl_check,
      sslExpiryDays: m.ssl_expiry_days,
      headers: m.headers as any || [],
    }));
  },

  async getById(id: string): Promise<Monitor> {
    const { data, error } = await supabase
      .from('monitors')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    
    return {
      ...data,
      type: data.type as any,
      method: data.method as any,
      status: data.status as any,
      lastChecked: data.last_checked ? new Date(data.last_checked) : new Date(),
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      userId: data.user_id,
      responseTime: data.response_time || 0,
      expectedStatus: data.expected_status,
      sslCheck: data.ssl_check,
      sslExpiryDays: data.ssl_expiry_days,
      headers: data.headers as any || [],
    };
  },

  async create(dto: CreateMonitorDto): Promise<Monitor> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('monitors')
      .insert({
        user_id: user.id,
        name: dto.name,
        url: dto.url,
        type: dto.type,
        interval: dto.interval,
        method: dto.method,
        expected_status: dto.expectedStatus,
        timeout: dto.timeout,
        headers: dto.headers || [],
        body: dto.body,
        keyword: dto.keyword,
        ssl_check: dto.sslCheck,
        ssl_expiry_days: dto.sslExpiryDays,
        status: 'checking',
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...data,
      type: data.type as any,
      method: data.method as any,
      status: data.status as any,
      lastChecked: new Date(),
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      userId: data.user_id,
      responseTime: 0,
      expectedStatus: data.expected_status,
      sslCheck: data.ssl_check,
      sslExpiryDays: data.ssl_expiry_days,
      headers: data.headers as any || [],
    };
  },

  async update(id: string, dto: UpdateMonitorDto): Promise<Monitor> {
    const updateData: any = {};
    
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.url !== undefined) updateData.url = dto.url;
    if (dto.type !== undefined) updateData.type = dto.type;
    if (dto.interval !== undefined) updateData.interval = dto.interval;
    if (dto.method !== undefined) updateData.method = dto.method;
    if (dto.expectedStatus !== undefined) updateData.expected_status = dto.expectedStatus;
    if (dto.timeout !== undefined) updateData.timeout = dto.timeout;
    if (dto.headers !== undefined) updateData.headers = dto.headers;
    if (dto.body !== undefined) updateData.body = dto.body;
    if (dto.keyword !== undefined) updateData.keyword = dto.keyword;
    if (dto.sslCheck !== undefined) updateData.ssl_check = dto.sslCheck;
    if (dto.sslExpiryDays !== undefined) updateData.ssl_expiry_days = dto.sslExpiryDays;

    const { data, error } = await supabase
      .from('monitors')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...data,
      type: data.type as any,
      method: data.method as any,
      status: data.status as any,
      lastChecked: data.last_checked ? new Date(data.last_checked) : new Date(),
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      userId: data.user_id,
      responseTime: data.response_time || 0,
      expectedStatus: data.expected_status,
      sslCheck: data.ssl_check,
      sslExpiryDays: data.ssl_expiry_days,
      headers: data.headers as any || [],
    };
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('monitors')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async pause(id: string): Promise<void> {
    const { error } = await supabase
      .from('monitors')
      .update({ 
        status: 'paused',
        paused_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) throw error;
  },

  async resume(id: string): Promise<void> {
    const { error } = await supabase
      .from('monitors')
      .update({ 
        status: 'checking',
        paused_at: null
      })
      .eq('id', id);

    if (error) throw error;
  },

  async getStats(id: string): Promise<MonitorStats> {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Fetch checks for stats calculation
    const { data: checks24h } = await supabase
      .from('monitor_checks')
      .select('*')
      .eq('monitor_id', id)
      .gte('timestamp', oneDayAgo.toISOString())
      .order('timestamp', { ascending: false });

    const { data: checks7d } = await supabase
      .from('monitor_checks')
      .select('*')
      .eq('monitor_id', id)
      .gte('timestamp', sevenDaysAgo.toISOString());

    const { data: checks30d } = await supabase
      .from('monitor_checks')
      .select('*')
      .eq('monitor_id', id)
      .gte('timestamp', thirtyDaysAgo.toISOString());

    const { data: incidents } = await supabase
      .from('incidents')
      .select('*')
      .eq('monitor_id', id);

    const calculateUptime = (checks: any[]) => {
      if (!checks || checks.length === 0) return 100;
      const upChecks = checks.filter(c => c.status === 'up').length;
      return (upChecks / checks.length) * 100;
    };

    const avgResponseTime = checks24h && checks24h.length > 0
      ? checks24h.reduce((sum, c) => sum + (c.response_time || 0), 0) / checks24h.length
      : 0;

    // Prepare response time history (last 24 hours, grouped by hour)
    const responseTimeHistory = (checks24h || [])
      .slice(0, 24)
      .map(check => ({
        time: new Date(check.timestamp).toLocaleTimeString(),
        responseTime: check.response_time || 0,
      }))
      .reverse();

    return {
      uptime24h: calculateUptime(checks24h || []),
      uptime7d: calculateUptime(checks7d || []),
      uptime30d: calculateUptime(checks30d || []),
      avgResponseTime: Math.round(avgResponseTime),
      incidents: incidents?.length || 0,
      responseTimeHistory,
    };
  },

  async getChecks(id: string, limit = 100): Promise<any[]> {
    const { data, error } = await supabase
      .from('monitor_checks')
      .select('*')
      .eq('monitor_id', id)
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },
};

// Alert Channel API
export const alertApi = {
  async getAll(): Promise<AlertChannel[]> {
    const { data, error } = await supabase
      .from('alert_channels')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(a => ({
      ...a,
      type: a.type as any,
      config: a.config as any,
      createdAt: new Date(a.created_at),
      updatedAt: new Date(a.updated_at),
    }));
  },

  async getById(id: string): Promise<AlertChannel> {
    const { data, error } = await supabase
      .from('alert_channels')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    
    return {
      ...data,
      type: data.type as any,
      config: data.config as any,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async create(dto: CreateAlertChannelDto): Promise<AlertChannel> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('alert_channels')
      .insert({
        user_id: user.id,
        name: dto.name,
        type: dto.type,
        enabled: dto.enabled,
        config: dto.config,
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...data,
      type: data.type as any,
      config: data.config as any,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async update(id: string, dto: UpdateAlertChannelDto): Promise<AlertChannel> {
    const updateData: any = {};
    
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.type !== undefined) updateData.type = dto.type;
    if (dto.enabled !== undefined) updateData.enabled = dto.enabled;
    if (dto.config !== undefined) updateData.config = dto.config;

    const { data, error } = await supabase
      .from('alert_channels')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...data,
      type: data.type as any,
      config: data.config as any,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('alert_channels')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};

// Status Page API
export const statusPageApi = {
  async getAll(): Promise<StatusPage[]> {
    const { data, error } = await supabase
      .from('status_pages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(s => ({
      ...s,
      isPublic: s.is_public,
      customDomain: s.custom_domain,
      monitors: (s.monitors as any) || [],
      branding: (s.branding as any) || {},
      createdAt: new Date(s.created_at),
      updatedAt: new Date(s.updated_at),
    }));
  },

  async getById(id: string): Promise<StatusPage> {
    const { data, error } = await supabase
      .from('status_pages')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    
    return {
      ...data,
      isPublic: data.is_public,
      customDomain: data.custom_domain,
      monitors: (data.monitors as any) || [],
      branding: (data.branding as any) || {},
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async getBySlug(slug: string): Promise<StatusPage> {
    const { data, error } = await supabase
      .from('status_pages')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) throw error;
    
    return {
      ...data,
      isPublic: data.is_public,
      customDomain: data.custom_domain,
      monitors: (data.monitors as any) || [],
      branding: (data.branding as any) || {},
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async create(dto: CreateStatusPageDto): Promise<StatusPage> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('status_pages')
      .insert({
        user_id: user.id,
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        is_public: dto.isPublic,
        monitors: dto.monitors,
        custom_domain: dto.customDomain,
        branding: dto.branding,
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...data,
      isPublic: data.is_public,
      customDomain: data.custom_domain,
      monitors: (data.monitors as any) || [],
      branding: (data.branding as any) || {},
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async update(id: string, dto: UpdateStatusPageDto): Promise<StatusPage> {
    const updateData: any = {};
    
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.slug !== undefined) updateData.slug = dto.slug;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.isPublic !== undefined) updateData.is_public = dto.isPublic;
    if (dto.monitors !== undefined) updateData.monitors = dto.monitors;
    if (dto.customDomain !== undefined) updateData.custom_domain = dto.customDomain;
    if (dto.branding !== undefined) updateData.branding = dto.branding;

    const { data, error } = await supabase
      .from('status_pages')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...data,
      isPublic: data.is_public,
      customDomain: data.custom_domain,
      monitors: (data.monitors as any) || [],
      branding: (data.branding as any) || {},
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('status_pages')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};

// Dashboard API
export const dashboardApi = {
  async getStats(): Promise<DashboardStats> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data: monitors } = await supabase
      .from('monitors')
      .select('*')
      .eq('user_id', user.id);

    const totalMonitors = monitors?.length || 0;
    const activeMonitors = monitors?.filter(m => m.status !== 'paused').length || 0;
    const upMonitors = monitors?.filter(m => m.status === 'up').length || 0;
    const downMonitors = monitors?.filter(m => m.status === 'down').length || 0;

    const avgUptime = monitors && monitors.length > 0
      ? monitors.reduce((sum, m) => sum + (m.uptime || 0), 0) / monitors.length
      : 100;

    const avgResponseTime = monitors && monitors.length > 0
      ? monitors.reduce((sum, m) => sum + (m.response_time || 0), 0) / monitors.length
      : 0;

    // Get incidents count
    const { data: incidents } = await supabase
      .from('incidents')
      .select('id, monitor_id')
      .in('monitor_id', monitors?.map(m => m.id) || [])
      .eq('status', 'ongoing');

    return {
      totalMonitors,
      uptime: Math.round(avgUptime * 100) / 100,
      avgResponseTime: Math.round(avgResponseTime),
      activeIncidents: incidents?.length || 0,
    };
  },

  async getActivity(): Promise<Activity[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Get recent monitor checks
    const { data: checks } = await supabase
      .from('monitor_checks')
      .select(`
        *,
        monitors!inner(name, user_id)
      `)
      .eq('monitors.user_id', user.id)
      .order('timestamp', { ascending: false })
      .limit(20);

    return (checks || []).map(check => ({
      id: check.id,
      monitorName: check.monitors.name,
      statusChange: check.status as any,
      timestamp: new Date(check.timestamp),
    }));
  },
};

// Incidents API
export const incidentsApi = {
  async getAll(): Promise<Incident[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('incidents')
      .select(`
        *,
        monitors!inner(user_id)
      `)
      .eq('monitors.user_id', user.id)
      .order('start_time', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(i => ({
      ...i,
      monitorId: i.monitor_id,
      status: i.status as any,
      severity: i.severity as any,
      startTime: new Date(i.start_time),
      endTime: i.end_time ? new Date(i.end_time) : undefined,
      createdAt: new Date(i.created_at),
      updatedAt: new Date(i.updated_at),
    }));
  },

  async getByMonitor(monitorId: string): Promise<Incident[]> {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('monitor_id', monitorId)
      .order('start_time', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(i => ({
      ...i,
      monitorId: i.monitor_id,
      status: i.status as any,
      severity: i.severity as any,
      startTime: new Date(i.start_time),
      endTime: i.end_time ? new Date(i.end_time) : undefined,
      createdAt: new Date(i.created_at),
      updatedAt: new Date(i.updated_at),
    }));
  },

  async getById(id: string): Promise<Incident> {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    
    return {
      ...data,
      monitorId: data.monitor_id,
      status: data.status as any,
      severity: data.severity as any,
      startTime: new Date(data.start_time),
      endTime: data.end_time ? new Date(data.end_time) : undefined,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async create(dto: CreateIncidentDto): Promise<Incident> {
    const { data, error } = await supabase
      .from('incidents')
      .insert({
        monitor_id: dto.monitorId,
        start_time: dto.startTime.toISOString(),
        status: dto.status,
        severity: dto.severity,
        description: dto.description,
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...data,
      monitorId: data.monitor_id,
      status: data.status as any,
      severity: data.severity as any,
      startTime: new Date(data.start_time),
      endTime: data.end_time ? new Date(data.end_time) : undefined,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async update(id: string, dto: UpdateIncidentDto): Promise<Incident> {
    const updateData: any = {};
    
    if (dto.endTime !== undefined) updateData.end_time = dto.endTime.toISOString();
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.severity !== undefined) updateData.severity = dto.severity;
    if (dto.description !== undefined) updateData.description = dto.description;

    const { data, error } = await supabase
      .from('incidents')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    return {
      ...data,
      monitorId: data.monitor_id,
      status: data.status as any,
      severity: data.severity as any,
      startTime: new Date(data.start_time),
      endTime: data.end_time ? new Date(data.end_time) : undefined,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('incidents')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};
