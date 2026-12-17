import type {
  Site, TimeRange, FootfallResponse, DwellResponse,
  OccupancyBucket, DemoBucket, EntryExitResponse,
} from '../types';

const BASE = 'https://hiring-dev.internal.kloudspot.com';

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('token') ?? '';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  console.log('[api] request', url);
  const res = await fetch(`${BASE}${url}`, {
    ...init,
    headers: { ...authHeaders(), ...init?.headers },
  });
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('token');
    sessionStorage.removeItem('crowd_selected_site');
    window.location.href = '/login';
    throw new Error('Session expired');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.errorMessage ?? `Request failed (${res.status})`);
  }
  return res.json();
}

// Auth
export function login(email: string, password: string) {
  return request<{ token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// Sites
export function fetchSites() {
  return request<Site[]>('/api/sites');
}

export function fetchSite(id: string) {
  return request<Site>(`/api/sites/${id}`);
}

// Analytics
export function fetchFootfall(params: TimeRange) {
  return request<FootfallResponse>('/api/analytics/footfall', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function fetchDwell(params: TimeRange) {
  return request<DwellResponse>('/api/analytics/dwell', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function fetchOccupancy(params: TimeRange) {
  return request<{ buckets: OccupancyBucket[]; timezone?: string }>('/api/analytics/occupancy', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function fetchDemographics(params: TimeRange) {
  return request<{ buckets: DemoBucket[] }>('/api/analytics/demographics', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function fetchEntryExit(
  params: TimeRange & { pageSize?: number; pageNumber?: number },
  signal?: AbortSignal,
) {
  return request<EntryExitResponse>('/api/analytics/entry-exit', {
    method: 'POST',
    body: JSON.stringify({ pageSize: 50, pageNumber: 1, ...params }),
    signal,
  });
}


