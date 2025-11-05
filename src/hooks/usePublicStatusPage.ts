import { useQuery } from '@tanstack/react-query';
import pb from '@/lib/pocketbase';
import type { StatusPage } from '@/types/status-page';
import type { Monitor } from '@/types/monitor';

interface CheckResult {
  id: string;
  monitorId: string;
  status: 'up' | 'down';
  responseTime?: number;
  statusCode?: number;
  checkedAt: string;
}

export function usePublicStatusPage(slug: string) {
  return useQuery({
    queryKey: ['publicStatusPage', slug],
    queryFn: async () => {
      try {
        // Fetch status page by slug
        const statusPages = await pb.collection('status_pages').getList(1, 1, {
          filter: `slug = "${slug}" && isPublic = true`,
        });

        if (statusPages.items.length === 0) {
          throw new Error('Status page not found');
        }

        const statusPage = statusPages.items[0] as unknown as StatusPage;

        // Fetch monitors for this status page
        const monitorsData = await pb.collection('monitors').getList(1, 50, {
          filter: statusPage.monitors?.map(id => `id = "${id}"`).join(' || ') || 'id = ""',
        });

        const monitors = monitorsData.items as unknown as Monitor[];

        // Fetch latest check results for each monitor
        const monitorStatuses = await Promise.all(
          monitors.map(async (monitor) => {
            try {
              const checks = await pb.collection('check_results').getList(1, 1, {
                filter: `monitorId = "${monitor.id}"`,
                sort: '-checkedAt',
              });

              const latestCheck = checks.items[0] as unknown as CheckResult | undefined;

              // Calculate uptime percentage (last 90 days)
              const ninetyDaysAgo = new Date();
              ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
              
              const allChecks = await pb.collection('check_results').getList(1, 5000, {
                filter: `monitorId = "${monitor.id}" && checkedAt >= "${ninetyDaysAgo.toISOString()}"`,
              });

              const totalChecks = allChecks.items.length;
              const successfulChecks = allChecks.items.filter(
                (c: any) => c.status === 'up'
              ).length;
              const uptime = totalChecks > 0 ? (successfulChecks / totalChecks) * 100 : 100;

              return {
                id: monitor.id,
                name: monitor.name,
                status: latestCheck?.status || 'unknown',
                uptime: Number(uptime.toFixed(2)),
                responseTime: latestCheck?.responseTime,
              };
            } catch (error) {
              console.error(`Error fetching status for monitor ${monitor.id}:`, error);
              return {
                id: monitor.id,
                name: monitor.name,
                status: 'unknown',
                uptime: 0,
              };
            }
          })
        );

        // Calculate overall status
        const hasDown = monitorStatuses.some(m => m.status === 'down');
        const overallStatus = hasDown ? 'down' : 'operational';

        return {
          statusPage,
          monitors: monitorStatuses,
          overallStatus,
        };
      } catch (error) {
        console.error('Error fetching public status page:', error);
        throw error;
      }
    },
    enabled: !!slug,
  });
}
