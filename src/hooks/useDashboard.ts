import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/lib/api";
import { DashboardStats, Activity } from "@/types/dashboard";
import { mockDashboardStats, mockActivity } from "@/lib/mockData";

// Toggle this to switch between mock and real API
const USE_MOCK_DATA = true;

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
    queryFn: USE_MOCK_DATA
      ? async () => mockDashboardStats
      : dashboardApi.getStats,
  });
};

// Fetch activity timeline
export const useActivity = () => {
  return useQuery({
    queryKey: dashboardKeys.activity(),
    queryFn: USE_MOCK_DATA
      ? async () => mockActivity
      : dashboardApi.getActivity,
  });
};
