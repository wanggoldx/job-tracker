import pool from './pool';

const MIGRATION_USERS = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
`;

const MIGRATION_JOBS = `
CREATE TABLE IF NOT EXISTS jobs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  position TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'applied'
    CHECK (status IN ('applied', 'interview', 'offer', 'rejected')),
  url TEXT NOT NULL DEFAULT '',
  interview_time TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
`;

const MIGRATION_ADD_USER_ID = `
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;
`;

const MIGRATION_ADD_INTERVIEW_TIME = `
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS interview_time TIMESTAMP;
`;

export async function migrate(): Promise<void> {
  await pool.query(MIGRATION_USERS);
  await pool.query(MIGRATION_JOBS);
  await pool.query(MIGRATION_ADD_USER_ID);
  await pool.query(MIGRATION_ADD_INTERVIEW_TIME);
  console.log('Database migration completed.');
}
