import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { incidentsApi } from '@/lib/pocketbaseApi';
import { Incident, CreateIncidentDto, UpdateIncidentDto } from '@/types/incident';
import { toast } from 'sonner';

// Query keys
export const incidentKeys = {
  all: ['incidents'] as const,
  lists: () => [...incidentKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) => [...incidentKeys.lists(), filters] as const,
  details: () => [...incidentKeys.all, 'detail'] as const,
  detail: (id: string) => [...incidentKeys.details(), id] as const,
  byMonitor: (monitorId: string) => [...incidentKeys.all, 'monitor', monitorId] as const,
};

// Fetch all incidents
export function useIncidents() {
  return useQuery({
    queryKey: incidentKeys.lists(),
    queryFn: () => incidentsApi.getAll(),
  });
}

// Fetch incidents by monitor
export function useMonitorIncidents(monitorId: string) {
  return useQuery({
    queryKey: incidentKeys.byMonitor(monitorId),
    queryFn: () => incidentsApi.getByMonitor(monitorId),
    enabled: !!monitorId,
  });
}

// Fetch single incident
export function useIncident(id: string) {
  return useQuery({
    queryKey: incidentKeys.detail(id),
    queryFn: () => incidentsApi.getById(id),
    enabled: !!id,
  });
}

// Create incident
export function useCreateIncident() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateIncidentDto) => incidentsApi.create(data),
    onSuccess: (newIncident: Incident) => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: incidentKeys.byMonitor(newIncident.monitorId) });
      toast.success('Incident created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create incident: ${error.message}`);
    },
  });
}

// Update incident
export function useUpdateIncident() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateIncidentDto }) =>
      incidentsApi.update(id, data),
    onSuccess: (updatedIncident: Incident) => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: incidentKeys.detail(updatedIncident.id) });
      queryClient.invalidateQueries({ queryKey: incidentKeys.byMonitor(updatedIncident.monitorId) });
      toast.success('Incident updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update incident: ${error.message}`);
    },
  });
}

// Delete incident
export function useDeleteIncident() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => incidentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.lists() });
      toast.success('Incident deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete incident: ${error.message}`);
    },
  });
}
