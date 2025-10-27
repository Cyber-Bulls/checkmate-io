import { checkAllMonitors } from './monitorChecker';

/**
 * Browser-based scheduler for monitor checks
 * In production, this should be replaced with server-side cron jobs
 * or Cloudflare Workers scheduled events
 */
class MonitorScheduler {
  private intervalId: number | null = null;
  private isRunning = false;
  private checkIntervalMs = 60000; // Check every minute

  /**
   * Start the monitoring scheduler
   */
  start() {
    if (this.isRunning) {
      console.warn('Scheduler is already running');
      return;
    }

    console.log('Starting monitor scheduler...');
    this.isRunning = true;

    // Run immediately on start
    this.runChecks();

    // Then schedule recurring checks
    this.intervalId = window.setInterval(() => {
      this.runChecks();
    }, this.checkIntervalMs);
  }

  /**
   * Stop the monitoring scheduler
   */
  stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('Monitor scheduler stopped');
  }

  /**
   * Run monitor checks
   */
  private async runChecks() {
    try {
      console.log('[Scheduler] Running monitor checks...');
      const result = await checkAllMonitors();
      console.log(`[Scheduler] Checked monitors: ${result.successful} successful, ${result.failed} failed`);
    } catch (error) {
      console.error('[Scheduler] Error running checks:', error);
    }
  }

  /**
   * Check if scheduler is running
   */
  isActive() {
    return this.isRunning;
  }

  /**
   * Set custom check interval
   */
  setInterval(intervalMs: number) {
    this.checkIntervalMs = intervalMs;
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }
}

// Export singleton instance
export const monitorScheduler = new MonitorScheduler();

// Auto-start in development (comment out for production)
if (import.meta.env.DEV) {
  // Wait a bit before starting to allow auth to initialize
  setTimeout(() => {
    monitorScheduler.start();
  }, 5000);
}
