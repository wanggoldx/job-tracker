# Job Application Tracker

Full-stack web app for tracking job applications with URL import, success metrics, and multi-user authentication.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router 7
- **Backend:** Node.js, Express 5, TypeScript
- **Database:** PostgreSQL
- **Auth:** JWT (JSON Web Tokens), bcrypt password hashing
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
JWT_SECRET=your_random_secret_key
POLYU_USERNAME=your_polyu_username
POLYU_PASSWORD=your_polyu_password
CLIENT_URL=http://localhost:5174
```

## Features

- **User Authentication** — Register, login, logout with JWT tokens
- **Job CRUD** — Add, edit, delete job applications
- **Status Tracking** — Applied, Interview, Offer, Rejected
- **Interview Scheduling** — Set interview date/time when status changes to Interview
- **Filter & Search** — Filter jobs by status with count badges
- **Dashboard** — Overview of all applications with recent jobs
- **Success Rate Page** — Interview rate, offer rate, rejection rate with progress bars
- **URL Import** — Paste a job listing URL to auto-fill details (supports JobsDB and PolyU Job Board)
- **Two Themes** — Default (modern) and Classic (minimal)
- **Multi-User Support** — Each user has their own isolated job data

## API Endpoints

### Auth Endpoints

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| POST | /auth/register | Create new account | `{ email, password }` |
| POST | /auth/login | Sign in | `{ email, password }` |

### Job Endpoints (require Authorization header with JWT token)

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
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE jobs (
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
```

## Project Structure

```
job-tracker/
├── backend/
│   └── src/
│       ├── index.ts              # Express server
│       ├── controllers/          # Request handlers
│       │   ├── authController.ts # Auth handlers (register/login)
│       │   └── jobController.ts  # Job handlers
│       ├── services/             # Business logic + DB queries
│       │   ├── authService.ts    # Auth logic (bcrypt, JWT)
│       │   └── jobService.ts     # Job logic
│       ├── middleware/
│       │   └── authenticateToken.ts # JWT verification middleware
│       ├── routes/               # API route definitions
│       │   ├── auth.ts           # Auth routes
│       │   └── jobs.ts           # Job routes
│       ├── db/                   # Pool + migration
│       └── types/                # TypeScript interfaces
│           ├── user.ts           # User types
│           └── job.ts            # Job types
└── frontend/
    └── src/
        ├── App.tsx               # Router setup + AuthProvider
        ├── api/client.ts         # API client with JWT handling
        ├── components/           # Reusable UI components
        │   ├── ProtectedRoute.tsx # Auth guard
        │   └── Layout.tsx        # Sidebar with user info
        ├── context/
        │   ├── AuthContext.tsx    # Auth state management
        │   └── useAuth.ts        # Auth hook
        ├── pages/
        │   ├── Login.tsx         # Login page
        │   ├── Register.tsx      # Register page
        │   └── ...               # Other pages
        └── types/
            ├── auth.ts           # Auth types
            └── job.ts            # Job types
```

## Branches

- `master` — Stable version (V1: single-user CRUD)
- `v2-multi-user-auth` — V2: Multi-user authentication and authorization
