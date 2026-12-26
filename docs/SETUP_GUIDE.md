# ARRAKIS PULSE – Setup Guide

## Prerequisites

- **Node.js** 18+ (tested on Node 22)
- **npm** 9+
- Optional: A free [Supabase](https://supabase.com) project for persistent PostgreSQL + Auth

## 1. Install Dependencies

From the `arrakis-pulse/` root directory:

```bash
npm run install:all
```

Or separately:

```bash
cd backend && npm install
cd ../frontend && npm install
```

## 2. Run Locally (Zero-Config Demo Mode)

No Supabase account is required to run and evaluate the full application. By default, the backend uses a seeded in-memory Arrakis intelligence store, and all algorithms run identically.

```bash
# Terminal 1 – Backend API (port 5000)
cd backend
npm run dev

# Terminal 2 – Frontend App (port 5173)
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

## 3. Connect Supabase PostgreSQL + Auth (Optional)

1. Create a new Supabase project.
2. Open **SQL Editor** in Supabase and run the scripts in order:
   - `database/schema.sql`
   - `database/seed.sql`
   - `database/policies.sql`
3. Copy `backend/.env.example` to `backend/.env` and set:
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
4. Copy `frontend/.env.example` to `frontend/.env` and set:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Create users in Supabase Auth and assign their roles in `public.profiles`.
6. Restart backend and frontend.

## 4. Production Build

```bash
npm run build
```

- Backend compiles to `backend/dist/` (`npm --prefix backend start`)
- Frontend compiles to `frontend/dist/`
