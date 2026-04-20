# SCRIMS (Smart Campus Resource & Issue Management System)

Full-stack MERN app: **React 18 (Vite) + Node/Express + MongoDB (Mongoose)**, with JWT access tokens and httpOnly refresh cookies, role-based access, and a “Scholastic Monolith / Civic Navy” UI aligned with the provided Stitch HTML (`stitch_scrims_resource_management_portal` in this repo).

## Prerequisites

- Node.js 20+
- MongoDB Atlas URI or local MongoDB

## Quick start

### 1. Backend (`server/`)

```bash
cd server
cp .env.example .env
# Edit .env — set MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET, CLIENT_URL (e.g. http://localhost:5173)
npm install
npm run seed
npm run dev
```

API base: `http://localhost:5000/api`

### 2. Frontend (`client/`)

```bash
cd client
cp .env.example .env
# Optional: VITE_API_URL=http://localhost:5000 — leave empty if using Vite proxy to /api
npm install
npm run dev
```

Open `http://localhost:5173`.

## Default seed (KJCOEMR)

`npm run seed` **clears** all collections (including **SystemSettings**), then loads **K J College of Engineering & Management Research (KJCOEMR), Pune**: system settings, **21 users** (principal, faculty, maintenance, students), **20 campus resources**, **10 bookings**, **10 issues**, maintenance logs, and notifications.

| Role | Example email | Password |
|------|----------------|----------|
| Admin | principal.kjcoemr@kjei.edu.in | Admin@1234 |
| Faculty | nikita.kulkarni@kjei.edu.in | Faculty@1234 |
| Maintenance | rajesh.pawar.maint@kjei.edu.in | Maint@1234 |
| Student | sargam.puram@student.kjei.edu.in | Student@1234 |

Self-signup (`/signup`) can still create additional student, faculty, or staff accounts.

### If login returns 401 (“Invalid…”)

- **`POST /api/auth/refresh-token` 401** in the browser console is normal before you’ve logged in (there is no refresh cookie yet).
- **`POST /api/auth/login` 401** usually means wrong email/password, **wrong role pill**, or the DB wasn’t seeded: run `npm run seed` in `server/` using the **same** `MONGO_URI` as `npm run dev`.
- If you open the app as **`http://127.0.0.1:5173`** but `CLIENT_URL` is only `http://localhost:5173`, cookies can misbehave. Use one hostname consistently, or set both: `CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173`.

## Project layout

- `server/` — Express API, Mongoose models (booking overlap + issue/resource hooks), uploads under `uploads/`, served at `/uploads`
- `client/` — React Router, TanStack Query, Axios (refresh interceptor), Tailwind design tokens, pages mapped to Stitch layouts

## Production notes

- Set `NODE_ENV=production`, `secure` cookies, and HTTPS.
- Point `CLIENT_URL` to the deployed SPA origin for CORS + cookies.

## Deployment checklist (quick)

### Backend (Render/Railway/Fly or any Node host)

1. Deploy `server/` as a Node service.
2. Set start command to `npm start`.
3. Add env vars from `server/.env.example`:
   - required: `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`
   - recommended: `NODE_ENV=production`
4. Ensure MongoDB Atlas allows your host IP/network.
5. Verify health endpoint: `GET /api/health`.

### Frontend (Vercel/Netlify or static host)

1. Deploy `client/` as a Vite static app.
2. Build command: `npm run build`.
3. Publish directory: `dist`.
4. Set `VITE_API_URL` to backend origin only (for example `https://api.example.com`), not `/api`.
5. After deploy, log in once and verify authenticated API calls succeed with cookies enabled.

### Security before going live

- Rotate any secrets that were ever committed (`MONGO_URI`, JWT secrets, Cloudinary keys).
- Keep `.env` files out of git (already ignored).
- Use HTTPS only in production.
