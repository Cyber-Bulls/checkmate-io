import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/lib/pocketbaseApi";
import { DashboardStats, Activity } from "@/types/dashboard";

// Query Keys
export const dashboardKeys = {
  all: ['dashboard'] as const,
  stats: () => [...dashboardKeys.all, 'stats'] as const,
  activity: () => [...dashboardKeys.all, 'activity'] as const,
};

// Fetch dashboard stats
export const useDashboardStats = () => {
  return useQuery({
    queryKey: dashboardKeys.stats(),
    queryFn: dashboardApi.getStats,
  });
};

// Fetch activity timeline
export const useActivity = () => {
  return useQuery({
    queryKey: dashboardKeys.activity(),
    queryFn: dashboardApi.getActivity,
  });
};
