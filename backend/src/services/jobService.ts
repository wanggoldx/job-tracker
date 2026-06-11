import pool from '../db/pool';
import { Job, CreateJobRequest, UpdateJobRequest, JobStatus } from '../types/job';

export async function getAllJobs(userId: number, status?: JobStatus): Promise<Job[]> {
  if (status) {
    const result = await pool.query<Job>(
      'SELECT * FROM jobs WHERE user_id = $1 AND status = $2 ORDER BY created_at DESC',
      [userId, status]
    );
    return result.rows;
  }
  const result = await pool.query<Job>(
    'SELECT * FROM jobs WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}

export async function getJobById(userId: number, id: number): Promise<Job | null> {
  const result = await pool.query<Job>(
    'SELECT * FROM jobs WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return result.rows[0] || null;
}

export async function createJob(userId: number, data: CreateJobRequest): Promise<Job> {
  const result = await pool.query<Job>(
    `INSERT INTO jobs (user_id, title, company, position, location, status, url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [userId, data.title, data.company, data.position, data.location, data.status || 'applied', data.url || '']
  );
  return result.rows[0];
}

export async function updateJob(userId: number, id: number, data: UpdateJobRequest): Promise<Job | null> {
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

  if (fields.length === 0) return getJobById(userId, id);

  values.push(id, userId);
  const result = await pool.query<Job>(
    `UPDATE jobs SET ${fields.join(', ')} WHERE id = $${paramIndex} AND user_id = $${paramIndex + 1} RETURNING *`,
    values
  );
  return result.rows[0] || null;
}

export async function deleteJob(userId: number, id: number): Promise<boolean> {
  const result = await pool.query(
    'DELETE FROM jobs WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return (result.rowCount ?? 0) > 0;
}

export async function getDashboardSummary(userId: number) {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS total,
       COUNT(*) FILTER (WHERE status = 'applied')::int AS applied,
       COUNT(*) FILTER (WHERE status = 'interview')::int AS interview,
       COUNT(*) FILTER (WHERE status = 'offer')::int AS offer,
       COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected
     FROM jobs
     WHERE user_id = $1`,
    [userId]
  );
  return result.rows[0];
}
