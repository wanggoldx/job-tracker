import type { Job, CreateJobRequest, UpdateJobRequest, ImportedJobData, DashboardSummary, JobStatus } from '../types/job';
import type { AuthResponse } from '../types/auth';

const API_BASE = 'http://localhost:3002';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && token) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Session expired');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string) =>
    request<{ user: { id: number; email: string } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getJobs: (status?: JobStatus) =>
    request<Job[]>(status ? `/api/jobs?status=${status}` : '/api/jobs'),

  getJob: (id: number) =>
    request<Job>(`/api/jobs/${id}`),

  createJob: (data: CreateJobRequest) =>
    request<Job>('/api/jobs', { method: 'POST', body: JSON.stringify(data) }),

  updateJob: (id: number, data: UpdateJobRequest) =>
    request<Job>(`/api/jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteJob: (id: number) =>
    request<void>(`/api/jobs/${id}`, { method: 'DELETE' }),

  importFromUrl: (url: string) =>
    request<ImportedJobData>('/api/jobs/import', { method: 'POST', body: JSON.stringify({ url }) }),

  getDashboard: () =>
    request<DashboardSummary>('/api/jobs/dashboard'),
};
