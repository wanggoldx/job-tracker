# Job Tracker V2 — Upgrade Changelog

## Overview

Upgraded from a single-user CRUD app to a multi-user SaaS with authentication and authorization.

---

## Step-by-Step Explanations

### Step 1: Install Backend Dependencies

**Packages added:** `bcrypt`, `@types/bcrypt`, `jsonwebtoken`, `@types/jsonwebtoken`

- **bcrypt** — A library for hashing passwords. It takes a plaintext password and runs it through a one-way cryptographic function, producing a `password_hash`. The key property: you can never reverse a hash back to the original password. Even if someone steals the database, they can't recover user passwords.
- **jsonwebtoken** — A library for creating and verifying JWTs. After login, the server creates a JWT containing user info (`{ userId, email }`) and signs it with a secret key. The client stores it and sends it with every request. The server verifies the signature to confirm it's authentic — no database lookup needed for each request.

---

### Step 2: Add JWT_SECRET to `.env`

Generated a cryptographically random 96-character hex string and added it to `backend/.env`.

The JWT secret is used to digitally sign tokens. Without it, anyone could forge tokens. The secret must be kept private — anyone with the secret can create valid tokens for any user.

---

### Step 3: Create `backend/src/types/user.ts`

Defines TypeScript interfaces for user data:

- **`User`** — Shape of a user object from the database (`id`, `email`, `created_at`)
- **`Credentials`** — The request body for login/register (`email`, `password`). Combined into one type since both endpoints accept the same fields.
- **`AuthResponse`** — What the server returns after login (`token` + `user`)

---

### Step 4: Modify `backend/src/types/job.ts`

Added `user_id: number` to the `Job` interface. This field links each job to its owner in the `users` table via a foreign key.

---

### Step 5: Modify `backend/src/db/migrate.ts`

Two new SQL migrations run at server startup:

1. **`CREATE TABLE users`** — Creates the users table with:
   - `id` (serial primary key)
   - `email` (unique, not null)
   - `password_hash` (stores bcrypt hash, never plaintext)
   - `created_at` (timestamp)

2. **`ALTER TABLE jobs ADD COLUMN user_id`** — Adds a foreign key column to the existing jobs table referencing `users(id)` with `ON DELETE CASCADE` (if a user is deleted, their jobs are also deleted).

Uses `IF NOT EXISTS` so migrations are safe to run multiple times.

---

### Step 6: Create `backend/src/services/authService.ts`

Core authentication logic:

- **`register(email, password)`**:
  1. Check if email already exists → throw `EMAIL_EXISTS` error
  2. Hash password with `bcrypt.hash(password, 10)` — 10 salt rounds means 2^10 = 1024 iterations
  3. Insert into `users` table
  4. Return the new user (without password_hash)

- **`login(email, password)`**:
  1. Look up user by email
  2. Compare password with `bcrypt.compare(input, stored_hash)` — returns true/false
  3. Generate JWT: `jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '7d' })`
  4. Return `{ token, user }`

---

### Step 7: Create `backend/src/middleware/authenticateToken.ts`

Express middleware that runs before protected routes:

1. Reads `Authorization: Bearer <token>` header
2. Extracts the token string
3. Verifies with `jwt.verify(token, JWT_SECRET)` — throws if invalid/expired
4. Attaches decoded `userId` to `req.userId` (via TypeScript declaration merging)
5. Calls `next()` to continue to the route handler
6. Returns 401 if token is missing or invalid

Also augments Express's `Request` type with `userId?: number` so TypeScript knows this property exists.

---

### Step 8: Create `backend/src/controllers/authController.ts`

HTTP request/response handlers for auth:

- **`register`**: Validates email format (regex), password length (min 6), calls `authService.register()`, handles `EMAIL_EXISTS` with 409 status
- **`login`**: Validates required fields, calls `authService.login()`, handles `INVALID_CREDENTIALS` with 401 status

---

### Step 9: Create `backend/src/routes/auth.ts`

Defines two public routes (no auth middleware):

- `POST /auth/register` → `authController.register`
- `POST /auth/login` → `authController.login`

---

### Step 10: Modify `backend/src/services/jobService.ts`

**The biggest security change.** Every database query now takes a `userId` parameter:

| Function | Before | After |
|----------|--------|-------|
| `getAllJobs` | `SELECT * FROM jobs` | `SELECT * FROM jobs WHERE user_id = $1` |
| `getJobById` | `WHERE id = $1` | `WHERE id = $1 AND user_id = $2` |
| `createJob` | No user_id in INSERT | `user_id` included in INSERT |
| `updateJob` | `WHERE id = $1` | `WHERE id = $1 AND user_id = $2` |
| `deleteJob` | `WHERE id = $1` | `WHERE id = $1 AND user_id = $2` |
| `getDashboardSummary` | No filter | `WHERE user_id = $1` |

This ensures User A can never access User B's jobs, even by guessing job IDs.

---

### Step 11: Modify `backend/src/controllers/jobController.ts`

Each controller function now reads `req.userId!` (set by the auth middleware) and passes it as the first argument to the corresponding service function. This is the bridge between the auth middleware and the database queries.

---

### Step 12: Modify `backend/src/routes/jobs.ts`

Added `authenticateToken` middleware to all job routes:

```typescript
router.use(authenticateToken);  // All routes below require JWT
```

Every request to `/api/jobs/*` must include a valid JWT token. If missing/invalid, the middleware returns 401 before the controller runs.

---

### Step 13: Modify `backend/src/index.ts`

Mounted the auth router directly on the app (not under `/api`):

```typescript
app.use(authRouter);         // /auth/register, /auth/login (public)
app.use('/api', jobsRouter); // /api/jobs/* (protected)
```

Auth routes are public; job routes are protected.

---

### Step 14: Create `frontend/src/types/auth.ts`

Frontend TypeScript types mirroring the backend API:

- `AuthUser` — `{ id, email }` stored in React state
- `LoginPayload` / `RegisterPayload` — Request bodies
- `AuthResponse` — `{ token, user }` from login API
- `AuthContextType` — What the auth context provides (user, token, login, register, logout, loading)

---

### Step 15: Modify `frontend/src/api/client.ts`

Three key changes:

1. **Auto-attach JWT**: Reads token from `localStorage`, adds `Authorization: Bearer <token>` header to every request
2. **401 handling**: If server returns 401, clears token + user from `localStorage` and redirects to `/login`
3. **New methods**: `api.login(email, password)` and `api.register(email, password)` hitting `/auth/login` and `/auth/register`

Also changed `API_BASE` from `http://localhost:3002/api` to `http://localhost:3002` since auth routes are at `/auth/*` not `/api/auth/*`.

---

### Step 16: Create `frontend/src/context/AuthContext.tsx`

React Context that manages auth state across the entire app:

- **State**: `user` (current user), `token` (JWT), `loading` (initializing)
- **`login(email, password)`**: Calls API, stores token + user in `localStorage`, updates React state
- **`register(email, password)`**: Calls API, user then logs in separately
- **`logout()`**: Clears `localStorage`, resets state to null
- **On mount**: Checks `localStorage` for existing token/user — if found, restores session (no re-login needed on page refresh)

---

### Step 17: Create `frontend/src/components/ProtectedRoute.tsx`

Route guard that wraps all authenticated pages:

1. If loading (checking auth) → show spinner
2. If no user/token → `<Navigate to="/login" replace />`
3. If authenticated → render child routes via `<Outlet />`

---

### Step 18: Create `frontend/src/pages/Login.tsx`

Standalone login page (no sidebar):

- Email + password form
- "Sign In" button with loading state
- Error message display
- Link to register page
- On success → navigates to `/dashboard`

---

### Step 19: Create `frontend/src/pages/Register.tsx`

Standalone register page (no sidebar):

- Email + password + confirm password form
- Client-side validation: email format, password min 6 chars, passwords match
- On success → navigates to `/login`
- Link back to login page

---

### Step 20: Modify `frontend/src/App.tsx`

New route structure:

```
/                          → /login (if no auth) or /dashboard
/login                     → Login page (public)
/register                  → Register page (public)
/dashboard                 → Dashboard (protected)
/jobs                      → Job list (protected)
/jobs/new                  → Add job (protected)
/jobs/:id/edit             → Edit job (protected)
/success                   → Success rate (protected)
```

`AuthProvider` wraps everything. `ProtectedRoute` wraps all routes except `/login` and `/register`.

---

### Step 21: Modify `frontend/src/components/Layout.tsx`

Added to sidebar footer:

- User's email address (read from `useAuth()`)
- Logout button that calls `logout()` from auth context

---

### Step 22: Modify `frontend/src/index.css`

Added styles for:

- `.auth-page` — Full-viewport centered layout for login/register
- `.auth-card` — White card with shadow
- `.auth-header`, `.auth-title`, `.auth-subtitle` — Centered header
- `.auth-btn` — Full-width button
- `.auth-footer` — "Don't have an account?" link
- `.sidebar-user` — Email display in sidebar
- `.btn-logout` — Logout button styled to match sidebar theme

---

## New API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Login, get JWT |

## Modified API Endpoints

All `/api/jobs/*` routes now require `Authorization: Bearer <token>` header.

---

## Security Summary

- Passwords hashed with bcrypt (10 salt rounds) — never stored in plaintext
- JWT signed with `JWT_SECRET` — 7-day expiry
- All job routes protected by `authenticateToken` middleware
- Job queries always filter by `user_id` — users cannot access each other's data
- 401 responses auto-redirect to login on frontend
