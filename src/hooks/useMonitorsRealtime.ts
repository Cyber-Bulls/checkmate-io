import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { pb } from '@/lib/pocketbase';
import { monitorKeys } from './useMonitors';
import { dashboardKeys } from './useDashboard';

export const useMonitorsRealtime = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Subscribe to monitors collection changes
    pb.collection('monitors').subscribe('*', (e) => {
      console.log('Monitor realtime update:', e.action, e.record);
      
      // Invalidate all monitor queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: monitorKeys.all });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.activity() });
    });

    // Cleanup subscription on unmount
    return () => {
      pb.collection('monitors').unsubscribe('*');
    };
  }, [queryClient]);
};
