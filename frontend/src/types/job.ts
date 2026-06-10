export type JobStatus = 'applied' | 'interview' | 'offer' | 'rejected';

export interface Job {
  id: number;
  title: string;
  company: string;
  position: string;
  location: string;
  status: JobStatus;
  url: string;
  interview_time: string | null;
  created_at: string;
}

export interface CreateJobRequest {
  title: string;
  company: string;
  position: string;
  location: string;
  status?: JobStatus;
  url?: string;
  interview_time?: string | null;
}

export interface UpdateJobRequest {
  title?: string;
  company?: string;
  position?: string;
  location?: string;
  status?: JobStatus;
  url?: string;
  interview_time?: string | null;
}

export interface ImportedJobData {
  title: string;
  company: string;
  position: string;
  location: string;
  url: string;
}

export interface DashboardSummary {
  total: number;
  applied: number;
  interview: number;
  offer: number;
  rejected: number;
}
