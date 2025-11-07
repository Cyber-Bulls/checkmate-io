import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { pb } from '@/lib/pocketbase';
import { Activity, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface MonitorCheck {
  id: string;
  monitorId: string;
  monitor?: {
    name: string;
  };
  status: 'up' | 'down' | 'degraded';
  responseTime: number;
  timestamp: string;
  statusCode?: number;
}

export const LiveActivityFeed = () => {
  const [checks, setChecks] = useState<MonitorCheck[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadInitialChecks = async () => {
      try {
        const records = await pb.collection('monitor_checks').getList(1, 10, {
          sort: '-timestamp',
          expand: 'monitorId',
        });
        
        const formattedChecks = records.items.map((record: any) => ({
          id: record.id,
          monitorId: record.monitorId,
          monitor: record.expand?.monitorId ? {
            name: record.expand.monitorId.name,
          } : undefined,
          status: record.status,
          responseTime: record.responseTime,
          timestamp: record.timestamp,
          statusCode: record.statusCode,
        }));
        
        setChecks(formattedChecks);
      } catch (error) {
        console.error('Failed to load initial checks:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialChecks();

    // Subscribe to new checks
    pb.collection('monitor_checks').subscribe('*', async (e) => {
      if (e.action === 'create') {
        // Fetch the monitor name
        let monitorName = 'Unknown';
        try {
          const monitor = await pb.collection('monitors').getOne(e.record.monitorId);
          monitorName = monitor.name;
        } catch (error) {
          console.error('Failed to fetch monitor:', error);
        }

        const newCheck: MonitorCheck = {
          id: e.record.id,
          monitorId: e.record.monitorId,
          monitor: { name: monitorName },
          status: e.record.status,
          responseTime: e.record.responseTime,
          timestamp: e.record.timestamp,
          statusCode: e.record.statusCode,
        };

        setChecks((prev) => [newCheck, ...prev].slice(0, 10));
      }
    });

    return () => {
      pb.collection('monitor_checks').unsubscribe('*');
    };
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'up':
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case 'down':
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Activity className="h-4 w-4 text-warning" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'up':
        return <Badge variant="outline" className="bg-success/10 text-success border-success/20">Up</Badge>;
      case 'down':
        return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">Down</Badge>;
      default:
        return <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">Degraded</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Live Activity Feed</h2>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-12 bg-muted rounded" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">Live Activity Feed</h2>
        <Badge variant="outline" className="ml-auto">Real-time</Badge>
      </div>
      
      <ScrollArea className="h-[300px]">
        <div className="space-y-3">
          {checks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No recent activity</p>
            </div>
          ) : (
            checks.map((check) => (
              <div
                key={check.id}
                className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="mt-1">{getStatusIcon(check.status)}</div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm truncate">
                      {check.monitor?.name || 'Unknown Monitor'}
                    </p>
                    {getStatusBadge(check.status)}
                  </div>
                  
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {check.responseTime}ms
                    </span>
                    {check.statusCode && (
                      <span>Status: {check.statusCode}</span>
                    )}
                    <span className="ml-auto">
                      {formatDistanceToNow(new Date(check.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </Card>
  );
};
