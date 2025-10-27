/**
 * Cloudflare Worker for scheduled monitor checks
 * This worker runs on a cron schedule to check all monitors
 */

import PocketBase from 'pocketbase';

interface Env {
  POCKETBASE_URL: string;
  POCKETBASE_ADMIN_EMAIL?: string;
  POCKETBASE_ADMIN_PASSWORD?: string;
}

interface Monitor {
  id: string;
  name: string;
  url: string;
  method: string;
  status: string;
  interval: number;
  timeout: number;
  expectedStatus: number;
  keyword?: string;
  sslCheck: boolean;
  headers?: Record<string, string>;
  body?: string;
  lastChecked?: string;
  userId: string;
}

interface CheckResult {
  status: 'up' | 'down' | 'degraded';
  statusCode?: number;
  responseTime: number;
  errorMessage?: string;
  timestamp: string;
}

export default {
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    console.log('Starting scheduled monitor check...');
    
    try {
      const pb = new PocketBase(env.POCKETBASE_URL);
      
      // Authenticate as admin if credentials provided
      if (env.POCKETBASE_ADMIN_EMAIL && env.POCKETBASE_ADMIN_PASSWORD) {
        await pb.admins.authWithPassword(env.POCKETBASE_ADMIN_EMAIL, env.POCKETBASE_ADMIN_PASSWORD);
      }

      // Get all active monitors
      const monitors = await pb.collection('monitors').getFullList<Monitor>({
        filter: 'status != "paused"',
      });

      console.log(`Found ${monitors.length} monitors to check`);

      // Filter monitors that need checking based on interval
      const monitorsToCheck = monitors.filter(monitor => shouldCheckMonitor(monitor));

      console.log(`Checking ${monitorsToCheck.length} monitors based on interval`);

      // Check monitors in parallel with concurrency limit
      const concurrencyLimit = 10;
      for (let i = 0; i < monitorsToCheck.length; i += concurrencyLimit) {
        const batch = monitorsToCheck.slice(i, i + concurrencyLimit);
        await Promise.allSettled(
          batch.map(monitor => checkAndSaveMonitor(monitor, pb))
        );
      }

      console.log('Scheduled monitor check complete');
    } catch (error) {
      console.error('Error in scheduled check:', error);
    }
  },

  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    // Allow manual trigger via HTTP
    if (request.method === 'POST' && new URL(request.url).pathname === '/trigger') {
      ctx.waitUntil(this.scheduled({} as ScheduledEvent, env, ctx));
      return new Response('Monitor check triggered', { status: 200 });
    }

    return new Response('Monitor Checker Worker', { status: 200 });
  },
};

function shouldCheckMonitor(monitor: Monitor): boolean {
  if (!monitor.lastChecked) return true;

  const lastChecked = new Date(monitor.lastChecked).getTime();
  const now = Date.now();
  const intervalMs = monitor.interval * 60 * 1000;

  return now - lastChecked >= intervalMs;
}

async function checkAndSaveMonitor(monitor: Monitor, pb: PocketBase): Promise<void> {
  try {
    const result = await performMonitorCheck(monitor);
    
    // Save check result
    await pb.collection('monitor_checks').create({
      monitorId: monitor.id,
      timestamp: result.timestamp,
      status: result.status,
      statusCode: result.statusCode,
      responseTime: result.responseTime,
      errorMessage: result.errorMessage,
      region: 'cloudflare',
    });

    // Update monitor status
    await pb.collection('monitors').update(monitor.id, {
      status: result.status,
      responseTime: result.responseTime,
      lastChecked: result.timestamp,
    });

    // Trigger alerts if down
    if (result.status === 'down') {
      await triggerAlerts(monitor, result, pb);
    }

    console.log(`✓ Checked ${monitor.name}: ${result.status} (${result.responseTime}ms)`);
  } catch (error) {
    console.error(`✗ Failed to check ${monitor.name}:`, error);
  }
}

async function performMonitorCheck(monitor: Monitor): Promise<CheckResult> {
  const startTime = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), monitor.timeout || 30000);

    const response = await fetch(monitor.url, {
      method: monitor.method || 'GET',
      headers: {
        'User-Agent': 'PulseWatch-Monitor/1.0',
        ...monitor.headers,
      },
      body: monitor.body || undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    const expectedStatus = monitor.expectedStatus || 200;
    const isStatusOk = response.status === expectedStatus;

    let isKeywordFound = true;
    if (monitor.keyword) {
      const text = await response.text();
      isKeywordFound = text.includes(monitor.keyword);
    }

    const isHealthy = isStatusOk && isKeywordFound;

    return {
      status: isHealthy ? 'up' : 'degraded',
      statusCode: response.status,
      responseTime,
      timestamp: new Date().toISOString(),
    };
  } catch (error: any) {
    const responseTime = Date.now() - startTime;

    return {
      status: 'down',
      responseTime,
      errorMessage: error.message || 'Request failed',
      timestamp: new Date().toISOString(),
    };
  }
}

async function triggerAlerts(monitor: Monitor, result: CheckResult, pb: PocketBase): Promise<void> {
  try {
    const alertChannels = await pb.collection('alert_channels').getFullList({
      filter: `userId = "${monitor.userId}" && enabled = true`,
    });

    for (const channel of alertChannels) {
      await sendAlert(channel, monitor, result);
    }
  } catch (error) {
    console.error('Failed to trigger alerts:', error);
  }
}

async function sendAlert(channel: any, monitor: Monitor, result: CheckResult): Promise<void> {
  const message = `🚨 Monitor Alert: ${monitor.name}\n\nStatus: ${result.status.toUpperCase()}\nURL: ${monitor.url}\nError: ${result.errorMessage || 'N/A'}\nTime: ${new Date(result.timestamp).toLocaleString()}`;

  try {
    switch (channel.type) {
      case 'telegram':
        await sendTelegramAlert(channel.config.telegramChatId, channel.config.botToken, message);
        break;
      case 'webhook':
        await sendWebhookAlert(channel.config.webhookUrl, monitor, result);
        break;
      default:
        console.warn(`Unsupported alert type: ${channel.type}`);
    }
  } catch (error) {
    console.error(`Failed to send ${channel.type} alert:`, error);
  }
}

async function sendTelegramAlert(chatId: string, botToken: string, message: string): Promise<void> {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: message }),
  });
}

async function sendWebhookAlert(webhookUrl: string, monitor: Monitor, result: CheckResult): Promise<void> {
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      monitor: { id: monitor.id, name: monitor.name, url: monitor.url },
      status: result.status,
      statusCode: result.statusCode,
      responseTime: result.responseTime,
      errorMessage: result.errorMessage,
      timestamp: result.timestamp,
    }),
  });
}
