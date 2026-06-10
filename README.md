# Job Application Tracker

Full-stack web app for tracking job applications.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router
- **Backend:** Node.js, Express 5, TypeScript
- **Database:** PostgreSQL

## Getting Started

### Backend

```bash
cd backend
npm install
# Configure .env with your DATABASE_URL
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

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/jobs | List all jobs (optional `?status=` filter) |
| GET | /api/jobs/:id | Get single job |
| POST | /api/jobs | Create job |
| PUT | /api/jobs/:id | Update job |
| DELETE | /api/jobs/:id | Delete job |
| POST | /api/jobs/import | Import job from URL |
| GET | /api/jobs/dashboard | Get status summary counts |

## Features

- Add, edit, delete job applications
- Track status: Applied, Interview, Offer, Rejected
- Filter jobs by status
- Dashboard with status counts
- Quick Add: paste a URL to auto-fill job details
