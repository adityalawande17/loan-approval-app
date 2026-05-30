# Vitto Loan Portal

A full-stack loan application management system built with Node.js + Express, React (Vite), and PostgreSQL.

## 🌐 Live URLs

| Service  | URL                             |
| -------- | ------------------------------- |
| Frontend | `https://YOUR_APP.vercel.app`   |
| Backend  | `https://YOUR_APP.onrender.com` |

> **Replace the placeholders above with your actual deployed URLs after deployment.**

---

## 🏗️ Tech Stack

| Layer            | Technology                  |
| ---------------- | --------------------------- |
| Backend          | Node.js + Express           |
| Frontend         | React 18 + Vite             |
| Database         | PostgreSQL (Neon free tier) |
| Backend hosting  | Render (free tier)          |
| Frontend hosting | Vercel                      |

---

## 🚀 Local Setup (5 minutes)

### Prerequisites

- Node.js >= 18
- A free PostgreSQL database (Neon: https://neon.tech or Supabase: https://supabase.com)

### 1. Clone and set up the database

```bash
git clone https://github.com/YOUR_USERNAME/loan-portal.git
cd loan-portal
```

In your Neon / Supabase SQL editor, run:

```sql
-- contents of backend/migrations/001_init.sql
```

Or paste the file directly from `backend/migrations/001_init.sql`.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env — add your DATABASE_URL from Neon/Supabase
npm run dev
# API running at http://localhost:4000
```

### 3. Frontend

```bash
cd ../frontend
npm install
cp .env.example .env
# .env already has VITE_API_URL=http://localhost:4000
npm run dev
# App running at http://localhost:5173
```

---

## 📡 API Reference

### POST `/api/applications`

Submit a new loan application.

**Body:**

```json
{
  "name": "Ramesh Kumar",
  "mobile": "9876543210",
  "amount": 500000,
  "purpose": "Home Loan",
  "language": "Hindi"
}
```

**Response 201:**

```json
{
  "message": "Application submitted",
  "application": { "id": "uuid", "status": "pending", ... }
}
```

---

### GET `/api/applications`

Returns all applications, latest first.

**Query params:**

- `?status=pending|approved|rejected` — filter by status
- `?search=name_or_mobile` — search by name or mobile

---

### PATCH `/api/applications/:id/status`

Update an application's status.

**Body:**

```json
{ "status": "approved" }
```

---

### GET `/api/summary`

Dashboard stats.

**Response:**

```json
{
  "total": 42,
  "total_amount": 21000000,
  "pending": 10,
  "approved": 28,
  "rejected": 4
}
```

---

## 🚢 Deployment

### Database (Neon)

1. Sign up at https://neon.tech
2. Create a new project → copy the connection string
3. Run `backend/migrations/001_init.sql` in Neon's SQL editor

### Backend (Render)

1. Push `backend/` to a GitHub repo (or the whole monorepo)
2. New Web Service on https://render.com → connect your repo
3. Set **Root Directory** to `backend`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node server.js`
6. Add Environment Variables:
   - `DATABASE_URL` → your Neon connection string
   - `NODE_ENV` → `production`
   - `FRONTEND_URL` → your Vercel URL (add after deploying frontend)

### Frontend (Vercel)

1. Push `frontend/` to GitHub
2. Import project at https://vercel.com
3. Set **Root Directory** to `frontend`
4. Add Environment Variable:
   - `VITE_API_URL` → your Render backend URL (e.g. `https://loan-portal-api.onrender.com`)
5. Deploy

---

## 📁 Project Structure

```
loan-portal/
├── backend/
│   ├── migrations/
│   │   └── 001_init.sql      ← Run this first in your DB
│   ├── db.js                 ← PostgreSQL pool
│   ├── validators.js         ← Input validation
│   ├── routes.js             ← All 4 API endpoints
│   ├── server.js             ← Express app entry
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── ApplyPage.jsx       ← Loan application form
│   │   │   ├── ApplyPage.module.css
│   │   │   ├── DashboardPage.jsx   ← Agent dashboard + status update
│   │   │   └── DashboardPage.module.css
│   │   ├── App.jsx           ← Nav + page routing
│   │   ├── api.js            ← API client
│   │   ├── index.css         ← Global styles
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
│
└── README.md
```

---

## ✅ Features

- Submit loan applications (name, mobile, amount, purpose, language)
- Client-side + server-side validation
- Dashboard with stats bar (total apps, total amount, per-status counts)
- Filter by status, search by name or mobile
- Approve / Reject applications — badge updates instantly without page reload
- Color-coded language and status badges
- Mobile-responsive layout
- UUID primary keys, parameterised queries (no SQL injection)
- Environment variables — no credentials in code

---

## ⚠️ Known Issues

- Render free tier spins down after 15 minutes of inactivity — first request after sleep takes ~30 seconds
- No authentication — the dashboard is accessible to anyone with the URL (out of scope for this task)
- No authorization: Any user with the URL can view and update applications. JWT-based auth would be the next addition.

---

## 🔮 What I'd Improve Next

- Add JWT authentication and role based authorization as there are two types of users here
- Pagination for large application lists
- Email/SMS notifications on status change
- Export to CSV functionality
- Soft delete instead of permanent updates
