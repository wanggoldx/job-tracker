export type JobStatus = 'applied' | 'interview' | 'offer' | 'rejected';

export interface Job {
  id: number;
  user_id: number;
  title: string;
  company: string;
  position: string;
  location: string;
  status: JobStatus;
  url: string;
  interview_time: Date | null;
  created_at: Date;
}

export interface CreateJobRequest {
  title: string;
  company: string;
  position: string;
  location: string;
  status?: JobStatus;
  url?: string;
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

export interface ImportJobRequest {
  url: string;
}

export interface DashboardSummary {
  total: number;
  applied: number;
  interview: number;
  offer: number;
  rejected: number;
}
