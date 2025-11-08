import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { pb } from '@/lib/pocketbase';
import { Activity, CheckCircle2, XCircle, Clock, Search, X } from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'up' | 'down' | 'degraded'>('all');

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

  const filteredChecks = checks.filter((check) => {
    const matchesSearch = check.monitor?.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || check.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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

      <div className="space-y-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search monitors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-9"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button
            size="sm"
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('all')}
          >
            All
          </Button>
          <Button
            size="sm"
            variant={statusFilter === 'up' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('up')}
            className={statusFilter === 'up' ? 'bg-success hover:bg-success/90' : ''}
          >
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Up
          </Button>
          <Button
            size="sm"
            variant={statusFilter === 'down' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('down')}
            className={statusFilter === 'down' ? 'bg-destructive hover:bg-destructive/90' : ''}
          >
            <XCircle className="h-3 w-3 mr-1" />
            Down
          </Button>
          <Button
            size="sm"
            variant={statusFilter === 'degraded' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('degraded')}
            className={statusFilter === 'degraded' ? 'bg-warning hover:bg-warning/90' : ''}
          >
            <Activity className="h-3 w-3 mr-1" />
            Degraded
          </Button>
        </div>
      </div>
      
      <ScrollArea className="h-[300px]">
        <div className="space-y-3">
          {filteredChecks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>{searchQuery || statusFilter !== 'all' ? 'No matching activity' : 'No recent activity'}</p>
            </div>
          ) : (
            filteredChecks.map((check) => (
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
