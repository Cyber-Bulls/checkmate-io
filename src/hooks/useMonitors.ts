import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { monitorApi } from "@/lib/supabaseApi";
import { Monitor, MonitorStats, CreateMonitorDto, UpdateMonitorDto } from "@/types/monitor";
import { toast } from "sonner";

// Query Keys
export const monitorKeys = {
  all: ['monitors'] as const,
  lists: () => [...monitorKeys.all, 'list'] as const,
  list: (filters?: any) => [...monitorKeys.lists(), filters] as const,
  details: () => [...monitorKeys.all, 'detail'] as const,
  detail: (id: string) => [...monitorKeys.details(), id] as const,
  stats: (id: string) => [...monitorKeys.detail(id), 'stats'] as const,
};

// Fetch all monitors
export const useMonitors = () => {
  return useQuery({
    queryKey: monitorKeys.lists(),
    queryFn: monitorApi.getAll,
  });
};

// Fetch single monitor
export const useMonitor = (id: string) => {
  return useQuery({
    queryKey: monitorKeys.detail(id),
    queryFn: () => monitorApi.getById(id),
    enabled: !!id,
  });
};

// Fetch monitor stats
export const useMonitorStats = (id: string) => {
  return useQuery({
    queryKey: monitorKeys.stats(id),
    queryFn: () => monitorApi.getStats(id),
    enabled: !!id,
  });
};

// Create monitor
export const useCreateMonitor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: monitorApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: monitorKeys.lists() });
      toast.success("Monitor created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create monitor");
    },
  });
};

// Update monitor
export const useUpdateMonitor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMonitorDto }) =>
      monitorApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: monitorKeys.lists() });
      queryClient.invalidateQueries({ queryKey: monitorKeys.detail(variables.id) });
      toast.success("Monitor updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update monitor");
    },
  });
};

// Delete monitor
export const useDeleteMonitor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: monitorApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: monitorKeys.lists() });
      toast.success("Monitor deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete monitor");
    },
  });
};

// Pause monitor
export const usePauseMonitor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: monitorApi.pause,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: monitorKeys.lists() });
      toast.success("Monitor paused successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to pause monitor");
    },
  });
};

// Resume monitor
export const useResumeMonitor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: monitorApi.resume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: monitorKeys.lists() });
      toast.success("Monitor resumed successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to resume monitor");
    },
  });
};

// Fetch monitor checks
export const useMonitorChecks = (id: string, limit = 100) => {
  return useQuery({
    queryKey: [...monitorKeys.detail(id), 'checks', limit],
    queryFn: () => monitorApi.getChecks(id, limit),
    enabled: !!id,
  });
};
