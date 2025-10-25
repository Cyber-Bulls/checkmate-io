// API Client Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

class ApiError extends Error {
  constructor(public status: number, message: string, public data?: any) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      error.message || `HTTP ${response.status}: ${response.statusText}`,
      error
    );
  }

  return response.json();
}

// Monitor API
export const monitorApi = {
  getAll: () => fetchApi<any[]>('/monitors'),
  getById: (id: string) => fetchApi<any>(`/monitors/${id}`),
  create: (data: any) => fetchApi<any>('/monitors', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: string, data: any) => fetchApi<any>(`/monitors/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: string) => fetchApi<void>(`/monitors/${id}`, {
    method: 'DELETE',
  }),
  getStats: (id: string) => fetchApi<any>(`/monitors/${id}/stats`),
};

// Alert Channel API
export const alertApi = {
  getAll: () => fetchApi<any[]>('/alert-channels'),
  getById: (id: string) => fetchApi<any>(`/alert-channels/${id}`),
  create: (data: any) => fetchApi<any>('/alert-channels', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: string, data: any) => fetchApi<any>(`/alert-channels/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: string) => fetchApi<void>(`/alert-channels/${id}`, {
    method: 'DELETE',
  }),
};

// Status Page API
export const statusPageApi = {
  getAll: () => fetchApi<any[]>('/status-pages'),
  getById: (id: string) => fetchApi<any>(`/status-pages/${id}`),
  getBySlug: (slug: string) => fetchApi<any>(`/status/${slug}`),
  create: (data: any) => fetchApi<any>('/status-pages', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: string, data: any) => fetchApi<any>(`/status-pages/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: string) => fetchApi<void>(`/status-pages/${id}`, {
    method: 'DELETE',
  }),
};

// Dashboard API
export const dashboardApi = {
  getStats: () => fetchApi<any>('/dashboard/stats'),
  getActivity: () => fetchApi<any[]>('/dashboard/activity'),
};
