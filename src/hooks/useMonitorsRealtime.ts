import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { pb } from '@/lib/pocketbase';
import { monitorKeys } from './useMonitors';
import { dashboardKeys } from './useDashboard';

export const useMonitorsRealtime = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    console.log('🔄 Initializing realtime subscriptions...');

    // Subscribe to monitors collection changes
    pb.collection('monitors').subscribe('*', (e) => {
      console.log('📡 Monitor update:', e.action, e.record.name);
      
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
