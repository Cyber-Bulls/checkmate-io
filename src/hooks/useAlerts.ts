import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { alertApi } from "@/lib/api";
import { AlertChannel, CreateAlertChannelDto, UpdateAlertChannelDto } from "@/types/alert";
import { toast } from "sonner";
import { mockAlertChannels } from "@/lib/mockData";

// Toggle this to switch between mock and real API
const USE_MOCK_DATA = true;

// Query Keys
export const alertKeys = {
  all: ['alerts'] as const,
  lists: () => [...alertKeys.all, 'list'] as const,
  list: (filters?: any) => [...alertKeys.lists(), filters] as const,
  details: () => [...alertKeys.all, 'detail'] as const,
  detail: (id: string) => [...alertKeys.details(), id] as const,
};

// Fetch all alert channels
export const useAlertChannels = () => {
  return useQuery({
    queryKey: alertKeys.lists(),
    queryFn: USE_MOCK_DATA
      ? async () => mockAlertChannels
      : alertApi.getAll,
  });
};

// Fetch single alert channel
export const useAlertChannel = (id: string) => {
  return useQuery({
    queryKey: alertKeys.detail(id),
    queryFn: () => alertApi.getById(id),
    enabled: !!id,
  });
};

// Create alert channel
export const useCreateAlertChannel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: USE_MOCK_DATA
      ? async (data: CreateAlertChannelDto) => {
          await new Promise(resolve => setTimeout(resolve, 500));
          return { id: String(Date.now()), ...data } as any;
        }
      : (data: CreateAlertChannelDto) => alertApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertKeys.lists() });
      toast.success("Alert channel created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create alert channel");
    },
  });
};

// Update alert channel
export const useUpdateAlertChannel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAlertChannelDto }) =>
      alertApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: alertKeys.lists() });
      queryClient.invalidateQueries({ queryKey: alertKeys.detail(variables.id) });
      toast.success("Alert channel updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update alert channel");
    },
  });
};

// Delete alert channel
export const useDeleteAlertChannel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => alertApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertKeys.lists() });
      toast.success("Alert channel deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete alert channel");
    },
  });
};
