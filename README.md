# Job Application Tracker

Full-stack web app for tracking job applications with URL import and success metrics.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router 7
- **Backend:** Node.js, Express 5, TypeScript
- **Database:** PostgreSQL
- **Scraping:** Puppeteer, Cheerio, Axios

## Getting Started

### Backend

```bash
cd backend
npm install
# Configure .env (see below)
npm run dev
```

Backend runs on `http://localhost:3002`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5174`

### .env Configuration

```env
PORT=3002
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/job_tracker
POLYU_USERNAME=your_polyu_username
POLYU_PASSWORD=your_polyu_password
```

## Features

- **Job CRUD** — Add, edit, delete job applications
- **Status Tracking** — Applied, Interview, Offer, Rejected
- **Interview Scheduling** — Set interview date/time when status changes to Interview
- **Filter & Search** — Filter jobs by status with count badges
- **Dashboard** — Overview of all applications with recent jobs
- **Success Rate Page** — Interview rate, offer rate, rejection rate with progress bars
- **URL Import** — Paste a job listing URL to auto-fill details (supports JobsDB and PolyU Job Board)
- **Two Themes** — Default (modern) and Classic (minimal)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/jobs | List all jobs (optional `?status=` filter) |
| GET | /api/jobs/:id | Get single job |
| POST | /api/jobs | Create job |
| PUT | /api/jobs/:id | Update job (supports `interview_time` field) |
| DELETE | /api/jobs/:id | Delete job |
| POST | /api/jobs/import | Import job from URL |
| GET | /api/jobs/dashboard | Get status summary counts |

## URL Import

The app can scrape job details from URLs using Puppeteer:

- **JobsDB** — Extracts title, company, position, location from job listing pages
- **PolyU Job Board** — Handles SAML2 SSO login via ADFS, then scrapes job details
- **Generic sites** — Falls back to JSON-LD structured data or meta tags

## Database Schema

```sql
CREATE TABLE jobs (
  id SERIAL PRIMARY KEY,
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
```

## Project Structure

```
job-tracker/
├── backend/
│   └── src/
│       ├── index.ts              # Express server
│       ├── controllers/          # Request handlers
│       ├── services/             # Business logic + DB queries
│       ├── routes/               # API route definitions
│       ├── db/                   # Pool + migration
│       └── types/                # TypeScript interfaces
└── frontend/
    └── src/
        ├── App.tsx               # Router setup
        ├── api/client.ts         # API client
        ├── components/           # Reusable UI components
        ├── pages/                # Page components
        └── types/                # TypeScript types
```
