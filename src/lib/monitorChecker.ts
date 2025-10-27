import pb from './pocketbase';
import type { Monitor } from '@/types/monitor';

interface CheckResult {
  status: 'up' | 'down' | 'degraded';
  statusCode?: number;
  responseTime: number;
  errorMessage?: string;
  timestamp: string;
}

/**
 * Performs a health check on a monitor endpoint
 */
export async function performMonitorCheck(monitor: Monitor): Promise<CheckResult> {
  const startTime = Date.now();
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), monitor.timeout || 30000);

    const headers: Record<string, string> = {
      'User-Agent': 'PulseWatch-Monitor/1.0',
    };
    
    // Convert headers array to object
    if (monitor.headers) {
      monitor.headers.forEach(({ key, value }) => {
        headers[key] = value;
      });
    }

    const response = await fetch(monitor.url, {
      method: monitor.method || 'GET',
      headers,
      body: monitor.body || undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;

    // Check if status code matches expected
    const expectedStatus = parseInt(monitor.expectedStatus || '200');
    const isStatusOk = response.status === expectedStatus;

    // Check for keyword if specified
    let isKeywordFound = true;
    if (monitor.keyword) {
      const text = await response.text();
      isKeywordFound = text.includes(monitor.keyword);
    }

    // Check SSL if enabled
    let isSslValid = true;
    if (monitor.sslCheck && monitor.url.startsWith('https://')) {
      // In production, you'd check certificate expiry
      // For now, we'll assume valid if HTTPS works
      isSslValid = true;
    }

    const isHealthy = isStatusOk && isKeywordFound && isSslValid;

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

/**
 * Saves check result to database
 */
export async function saveCheckResult(monitorId: string, result: CheckResult) {
  try {
    await pb.collection('monitor_checks').create({
      monitorId,
      timestamp: result.timestamp,
      status: result.status,
      statusCode: result.statusCode,
      responseTime: result.responseTime,
      errorMessage: result.errorMessage,
      region: 'default',
    });

    // Update monitor's current status
    await pb.collection('monitors').update(monitorId, {
      status: result.status,
      responseTime: result.responseTime,
      lastChecked: result.timestamp,
    });

    return true;
  } catch (error) {
    console.error('Failed to save check result:', error);
    return false;
  }
}

/**
 * Determines if a monitor should be checked based on interval
 */
export function shouldCheckMonitor(monitor: Monitor): boolean {
  if (!monitor.lastChecked) return true;

  const lastChecked = new Date(monitor.lastChecked).getTime();
  const now = Date.now();
  const intervalMs = monitor.interval * 60 * 1000; // Convert minutes to ms

  return now - lastChecked >= intervalMs;
}

/**
 * Main function to check all active monitors
 * This would be called by a cron job or background worker
 */
export async function checkAllMonitors() {
  try {
    const monitors = await pb.collection('monitors').getFullList<Monitor>({
      filter: 'status != "paused"',
    });

    const checksToRun = monitors.filter(shouldCheckMonitor);

    console.log(`Checking ${checksToRun.length} monitors...`);

    const results = await Promise.allSettled(
      checksToRun.map(async (monitor) => {
        const result = await performMonitorCheck(monitor);
        await saveCheckResult(monitor.id!, result);
        
        // Check if we need to send alerts
        if (result.status === 'down') {
          await triggerAlerts(monitor, result);
        }
        
        return result;
      })
    );

    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    console.log(`Check complete: ${successful} successful, ${failed} failed`);

    return { successful, failed };
  } catch (error) {
    console.error('Failed to check monitors:', error);
    throw error;
  }
}

/**
 * Triggers alerts for a failed monitor
 */
async function triggerAlerts(monitor: Monitor & { userId?: string }, result: CheckResult) {
  try {
    if (!monitor.userId) {
      console.warn('Monitor has no userId, skipping alerts');
      return;
    }
    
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

/**
 * Sends an alert through a specific channel
 */
async function sendAlert(channel: any, monitor: Monitor, result: CheckResult) {
  const message = `🚨 Monitor Alert: ${monitor.name}\n\nStatus: ${result.status.toUpperCase()}\nURL: ${monitor.url}\nError: ${result.errorMessage || 'N/A'}\nTime: ${new Date(result.timestamp).toLocaleString()}`;

  try {
    switch (channel.type) {
      case 'email':
        await sendEmailAlert(channel.config.email, message, monitor);
        break;
      case 'telegram':
        await sendTelegramAlert(channel.config.telegramChatId, channel.config.botToken, message);
        break;
      case 'webhook':
        await sendWebhookAlert(channel.config.webhookUrl, monitor, result);
        break;
      default:
        console.warn(`Unknown alert channel type: ${channel.type}`);
    }
  } catch (error) {
    console.error(`Failed to send alert via ${channel.type}:`, error);
  }
}

/**
 * Send email alert (requires email service configuration)
 */
async function sendEmailAlert(to: string, message: string, monitor: Monitor) {
  // In production, integrate with email service (SendGrid, AWS SES, etc.)
  console.log(`[EMAIL] To: ${to}\nMessage: ${message}`);
  
  // Example implementation with fetch to email API
  // await fetch('https://api.your-email-service.com/send', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ to, subject: `Alert: ${monitor.name}`, text: message })
  // });
}

/**
 * Send Telegram alert
 */
async function sendTelegramAlert(chatId: string, botToken: string, message: string) {
  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    if (!response.ok) {
      throw new Error(`Telegram API error: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to send Telegram alert:', error);
    throw error;
  }
}

/**
 * Send webhook alert
 */
async function sendWebhookAlert(webhookUrl: string, monitor: Monitor, result: CheckResult) {
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        monitor: {
          id: monitor.id,
          name: monitor.name,
          url: monitor.url,
        },
        status: result.status,
        statusCode: result.statusCode,
        responseTime: result.responseTime,
        errorMessage: result.errorMessage,
        timestamp: result.timestamp,
      }),
    });
  } catch (error) {
    console.error('Failed to send webhook alert:', error);
    throw error;
  }
}
