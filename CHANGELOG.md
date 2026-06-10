# Changelog: Interview Time Picker & Success Rate Page

## Overview

Two new features added to the Job Application Tracker:

1. **Interview Time Picker** — Schedule interview times when changing job status to "Interview"
2. **Success Rate Page** — View application conversion metrics (interview rate, offer rate, rejection rate)

---

## Feature 1: Interview Time Picker

### What changed

When you change a job's status to "Interview", you can now optionally set an interview date/time.

### How it works

#### In the Job List (`/jobs`)

1. Click the status dropdown on any job row
2. Select **Interview** — a datetime picker appears below the dropdown
3. Pick a date and time, then click the **checkmark** to confirm
4. The interview time is displayed below the status select with a calendar icon
5. To change the time later, select "Interview" again from the dropdown — the picker reopens

#### In the Add/Edit Job form (`/jobs/new`, `/jobs/:id/edit`)

1. Select **Interview** from the Status dropdown
2. An "Interview Time" field appears below the status
3. Pick a date and time, then save

#### Switching away from Interview

If you change the status from "Interview" to something else (Applied, Offer, Rejected), the interview time is automatically cleared.

### Files changed

| File | Change |
|------|--------|
| `backend/src/db/migrate.ts` | Added `interview_time TIMESTAMP` column to `jobs` table |
| `backend/src/types/job.ts` | Added `interview_time` to `Job`, `UpdateJobRequest` interfaces |
| `frontend/src/types/job.ts` | Added `interview_time` to `Job`, `CreateJobRequest`, `UpdateJobRequest` interfaces |
| `frontend/src/pages/JobList.tsx` | Inline datetime picker when status = interview |
| `frontend/src/pages/EditJob.tsx` | Conditional interview time field in form |
| `frontend/src/pages/AddJob.tsx` | Conditional interview time field in form |
| `frontend/src/components/Icons.tsx` | Added `CheckIcon`, `CalendarIcon`, `ChartIcon` |
| `frontend/src/index.css` | Styles for `.interview-picker`, `.interview-time-display`, `.datetime-input` |

### Database

The migration runs automatically on server startup. For existing databases, it executes:

```sql
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS interview_time TIMESTAMP;
```

The column is nullable — existing jobs will have `NULL` for `interview_time`.

---

## Feature 2: Success Rate Page

### What changed

A new page at `/success` (accessible from the sidebar) shows your application conversion metrics.

### Metrics displayed

| Metric | Description |
|--------|-------------|
| Total Applied | Count of all jobs |
| Interviews | Count of jobs with status = "interview" |
| Offers | Count of jobs with status = "offer" |
| Rejected | Count of jobs with status = "rejected" |
| Interview Rate | (interviews / total) × 100% |
| Offer Rate | (offers / total) × 100% |
| Rejection Rate | (rejected / total) × 100% |

Each rate is shown with a progress bar for visual clarity.

### Files changed

| File | Change |
|------|--------|
| `frontend/src/pages/SuccessPage.tsx` | **New** — success stats and rate cards |
| `frontend/src/App.tsx` | Added `/success` route |
| `frontend/src/components/Layout.tsx` | Added "Success Rate" nav link with bar chart icon |
| `frontend/src/components/Icons.tsx` | Added `ChartIcon` (bar chart SVG) |
| `frontend/src/index.css` | Styles for `.rate-cards`, `.rate-bar`, `.rate-bar-fill` |

### No backend changes needed

The success page reuses the existing `GET /api/jobs/dashboard` endpoint, which already returns `total`, `applied`, `interview`, `offer`, and `rejected` counts.

---

## Running the changes

1. **Restart the backend** — the migration will auto-add the `interview_time` column
2. **Refresh the frontend** — no rebuild needed if using Vite dev server
3. The new "Success Rate" link appears in the sidebar

---

## Tech stack

- **Frontend**: React 19, TypeScript, React Router 7, Vite
- **Backend**: Express 5, PostgreSQL, pg, TypeScript
- **Styling**: Custom CSS with two themes (default + classic)
