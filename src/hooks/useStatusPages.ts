import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { statusPageApi } from "@/lib/api";
import { StatusPage, CreateStatusPageDto, UpdateStatusPageDto } from "@/types/status-page";
import { toast } from "sonner";
import { mockStatusPages } from "@/lib/mockData";

// Toggle this to switch between mock and real API
const USE_MOCK_DATA = true;

// Query Keys
export const statusPageKeys = {
  all: ['statusPages'] as const,
  lists: () => [...statusPageKeys.all, 'list'] as const,
  list: (filters?: any) => [...statusPageKeys.lists(), filters] as const,
  details: () => [...statusPageKeys.all, 'detail'] as const,
  detail: (id: string) => [...statusPageKeys.details(), id] as const,
  public: (slug: string) => [...statusPageKeys.all, 'public', slug] as const,
};

// Fetch all status pages
export const useStatusPages = () => {
  return useQuery({
    queryKey: statusPageKeys.lists(),
    queryFn: USE_MOCK_DATA
      ? async () => mockStatusPages
      : statusPageApi.getAll,
  });
};

// Fetch single status page
export const useStatusPage = (id: string) => {
  return useQuery({
    queryKey: statusPageKeys.detail(id),
    queryFn: () => statusPageApi.getById(id),
    enabled: !!id,
  });
};

// Fetch public status page by slug
export const usePublicStatusPage = (slug: string) => {
  return useQuery({
    queryKey: statusPageKeys.public(slug),
    queryFn: USE_MOCK_DATA
      ? async () => mockStatusPages.find(p => p.slug === slug) || null
      : () => statusPageApi.getBySlug(slug),
    enabled: !!slug,
  });
};

// Create status page
export const useCreateStatusPage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: USE_MOCK_DATA
      ? async (data: CreateStatusPageDto) => {
          await new Promise(resolve => setTimeout(resolve, 500));
          return { id: String(Date.now()), ...data } as any;
        }
      : (data: CreateStatusPageDto) => statusPageApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: statusPageKeys.lists() });
      toast.success("Status page created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create status page");
    },
  });
};

// Update status page
export const useUpdateStatusPage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateStatusPageDto }) =>
      statusPageApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: statusPageKeys.lists() });
      queryClient.invalidateQueries({ queryKey: statusPageKeys.detail(variables.id) });
      toast.success("Status page updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update status page");
    },
  });
};

// Delete status page
export const useDeleteStatusPage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => statusPageApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: statusPageKeys.lists() });
      toast.success("Status page deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete status page");
    },
  });
};
