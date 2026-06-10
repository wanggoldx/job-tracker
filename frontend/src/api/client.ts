import type { Job, CreateJobRequest, UpdateJobRequest, ImportedJobData, DashboardSummary, JobStatus } from '../types/job';

const API_BASE = 'http://localhost:3002/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getJobs: (status?: JobStatus) =>
    request<Job[]>(status ? `/jobs?status=${status}` : '/jobs'),

  getJob: (id: number) =>
    request<Job>(`/jobs/${id}`),

  createJob: (data: CreateJobRequest) =>
    request<Job>('/jobs', { method: 'POST', body: JSON.stringify(data) }),

  updateJob: (id: number, data: UpdateJobRequest) =>
    request<Job>(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteJob: (id: number) =>
    request<void>(`/jobs/${id}`, { method: 'DELETE' }),

  importFromUrl: (url: string) =>
    request<ImportedJobData>('/jobs/import', { method: 'POST', body: JSON.stringify({ url }) }),

  getDashboard: () =>
    request<DashboardSummary>('/jobs/dashboard'),
};
