# Vitto Loan Portal — Technical Write-Up

## What I Built

A full-stack Loan Application Portal with three screens: an **Apply Page** where borrowers submit loan applications, an **Agent Dashboard** for reviewing and actioning applications, and an inline **Status Update** flow that updates records without a page reload.

The backend exposes four REST endpoints — `POST /api/applications`, `GET /api/applications`, `PATCH /api/applications/:id/status`, and `GET /api/summary` — all backed by a PostgreSQL database. Every endpoint validates inputs server-side and returns structured JSON errors on bad data. Parameterised queries (`$1, $2` placeholders) are used throughout, so there is no risk of SQL injection. UUIDs are generated at the database level using `gen_random_uuid()` from the `pgcrypto` extension.

The React frontend is built with Vite and uses CSS Modules for scoped styling. Navigation between Apply and Dashboard is handled with a single `useState` — no router library needed. The status-update flow calls the PATCH endpoint and then runs a local `setApps(prev => prev.map(...))` update, so the badge changes instantly without a full re-fetch. A debounced search input filters by applicant name or mobile number on every keystroke.

## Deployment Choices

| Service  | Choice                     | Reason                                                                              |
| -------- | -------------------------- | ----------------------------------------------------------------------------------- |
| Database | **Neon** (free PostgreSQL) | Instant setup, generous free tier, connection string works out of the box with `pg` |
| Backend  | **Render**                 | Free Node.js hosting, easy env var management, auto-deploys from GitHub             |
| Frontend | **Vercel**                 | Zero-config Vite support, fastest cold starts, free tier is generous                |

Environment variables (`DATABASE_URL`, `VITE_API_URL`, `FRONTEND_URL`) are set in each platform's dashboard — nothing is hardcoded or committed.

## Known Issues

- **Render cold starts**: The free tier spins down after 15 minutes of inactivity. The first request after sleep can take up to 30 seconds. A workaround is to add a `/health` ping cron job, but that was out of scope here.
- **No authentication**: The agent dashboard has no login gate. In production, this would require JWT-based auth middleware on the Express routes and a login screen on the frontend.

## What I'd Improve Next

With more time I'd add pagination (the table will slow down past ~500 rows), JWT authentication for agents, authorization and email/SMS notifications on status changes using a service like Twilio or Resend. I'd also add soft-delete so rejected applications aren't permanently unrecoverable, and a CSV export for batch reporting.
