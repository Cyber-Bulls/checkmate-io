import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { pb } from '@/lib/pocketbase';
import { monitorKeys } from './useMonitors';
import { dashboardKeys } from './useDashboard';
import { toast } from 'sonner';

export const useMonitorsRealtime = () => {
  const queryClient = useQueryClient();
  const monitorStatusRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    console.log('🔄 Initializing realtime subscriptions...');

    // Subscribe to monitors collection changes
    pb.collection('monitors').subscribe('*', (e) => {
      console.log('📡 Monitor update:', e.action, e.record.name);
      
      const previousStatus = monitorStatusRef.current.get(e.record.id);
      const newStatus = e.record.status;
      
      // Show toast notification for status changes
      if (previousStatus && previousStatus !== newStatus) {
        if (newStatus === 'down') {
          toast.error(`🔴 ${e.record.name} is down`, {
            description: 'Monitor is not responding',
          });
        } else if (newStatus === 'up' && previousStatus === 'down') {
          toast.success(`🟢 ${e.record.name} is back up`, {
            description: 'Monitor is responding normally',
          });
        } else if (newStatus === 'degraded') {
          toast.warning(`🟡 ${e.record.name} is degraded`, {
            description: 'Monitor is experiencing issues',
          });
        }
      }
      
      // Update status tracking
      monitorStatusRef.current.set(e.record.id, newStatus);
      
      // Invalidate all monitor queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: monitorKeys.all });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.activity() });
    });

    // Subscribe to monitor_checks collection for live activity updates
    pb.collection('monitor_checks').subscribe('*', (e) => {
      console.log('📊 Check update:', e.action, 'at', new Date(e.record.timestamp).toLocaleTimeString());
      
      // Invalidate stats and activity when new checks come in
      queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.activity() });
      
      // Invalidate specific monitor stats if available
      if (e.record.monitorId) {
        queryClient.invalidateQueries({ queryKey: monitorKeys.stats(e.record.monitorId) });
      }
    });

    // Subscribe to incidents collection for live incident updates
    pb.collection('incidents').subscribe('*', (e) => {
      console.log('⚠️ Incident update:', e.action, e.record.title);
      
      // Show toast for new incidents
      if (e.action === 'create') {
        toast.error(`⚠️ New incident: ${e.record.title}`, {
          description: 'Click to view details',
        });
      }
      
      queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.activity() });
      
      // Invalidate monitor-specific data
      if (e.record.monitorId) {
        queryClient.invalidateQueries({ queryKey: monitorKeys.detail(e.record.monitorId) });
      }
    });

    // Cleanup subscriptions on unmount
    return () => {
      console.log('🔌 Cleaning up realtime subscriptions...');
      pb.collection('monitors').unsubscribe('*');
      pb.collection('monitor_checks').unsubscribe('*');
      pb.collection('incidents').unsubscribe('*');
    };
  }, [queryClient]);
};
