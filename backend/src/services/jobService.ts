import pool from '../db/pool';
import { Job, CreateJobRequest, UpdateJobRequest, JobStatus } from '../types/job';

export async function getAllJobs(status?: JobStatus): Promise<Job[]> {
  if (status) {
    const result = await pool.query<Job>(
      'SELECT * FROM jobs WHERE status = $1 ORDER BY created_at DESC',
      [status]
    );
    return result.rows;
  }
  const result = await pool.query<Job>('SELECT * FROM jobs ORDER BY created_at DESC');
  return result.rows;
}

export async function getJobById(id: number): Promise<Job | null> {
  const result = await pool.query<Job>('SELECT * FROM jobs WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function createJob(data: CreateJobRequest): Promise<Job> {
  const result = await pool.query<Job>(
    `INSERT INTO jobs (title, company, position, location, status, url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [data.title, data.company, data.position, data.location, data.status || 'applied', data.url || '']
  );
  return result.rows[0];
}

export async function updateJob(id: number, data: UpdateJobRequest): Promise<Job | null> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    }
  }

  if (fields.length === 0) return getJobById(id);

  values.push(id);
  const result = await pool.query<Job>(
    `UPDATE jobs SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    values
  );
  return result.rows[0] || null;
}

export async function deleteJob(id: number): Promise<boolean> {
  const result = await pool.query('DELETE FROM jobs WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function getDashboardSummary() {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS total,
       COUNT(*) FILTER (WHERE status = 'applied')::int AS applied,
       COUNT(*) FILTER (WHERE status = 'interview')::int AS interview,
       COUNT(*) FILTER (WHERE status = 'offer')::int AS offer,
       COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected
     FROM jobs`
  );
  return result.rows[0];
}
