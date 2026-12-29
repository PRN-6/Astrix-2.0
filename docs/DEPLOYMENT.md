# Deployment Guide — AJ ASTRIX 2.0 · YUGANTAR 2027

> **Important:** Hosting provider pricing and free-tier quotas change frequently. Always verify current plan limits (sleep policies, bandwidth, memory, email send caps, build minutes) immediately before selecting production tiers.

## 1. Deployment Topology

| Component                     | Target Platform                                                               | Notes                                                                                                                 |
| ----------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Frontend (`@astrix/frontend`) | **Vercel**                                                                    | Static Vite build (`dist/`), SPA rewrite rule to `index.html`, global CDN                                             |
| Backend (`@astrix/backend`)   | **Node.js-compatible host** (e.g., Render, Railway, Fly.io, VPS/DigitalOcean) | Must support long-lived Express server + background email worker loop without unexpected cold sleeps during fest peak |
| Database                      | **MongoDB Atlas**                                                             | M0 Free Tier initially; upgrade to Flex/M10 if CPU/connections/backups require it near fest launch                    |
| Image Storage                 | **Cloudinary**                                                                | Authenticated/private folder for payment receipts; separate folder for public event banners                           |
| Email Delivery                | **Brevo**                                                                     | Verified custom sender domain with SPF/DKIM/DMARC                                                                     |
| Source Control & CI           | **GitHub** (+ GitHub Actions in Phase 8)                                      | Protected `main` branch with lint, typecheck, test, build gates                                                       |

## 2. Environment Variables Reference

### 2.1 Backend (`backend/.env`)

| Variable                | Required In     | How to Obtain / Configure                                                                                                           |
| ----------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`              | All             | `development`, `test`, or `production`                                                                                              |
| `PORT`                  | All             | Default `5000`; hosting provider injects automatically in prod                                                                      |
| `MONGODB_URI`           | Phase 3+ / Prod | MongoDB Atlas -> Connect -> Drivers (Node.js) connection string; restrict Network Access IP allowlist cleanly                       |
| `SESSION_SECRET`        | Phase 3+ / Prod | Generate locally: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`                                        |
| `COOKIE_SECRET`         | Phase 3+ / Prod | Separate 48-byte random hex string from `SESSION_SECRET`                                                                            |
| `CLOUDINARY_CLOUD_NAME` | Phase 5+ / Prod | Cloudinary Console -> Dashboard                                                                                                     |
| `CLOUDINARY_API_KEY`    | Phase 5+ / Prod | Cloudinary Console -> Settings -> API Keys (scoped key recommended)                                                                 |
| `CLOUDINARY_API_SECRET` | Phase 5+ / Prod | Cloudinary Console -> Settings -> API Keys (**server only**)                                                                        |
| `BREVO_API_KEY`         | Phase 6+ / Prod | Brevo -> SMTP & API -> API Keys (v3 transactional key, **server only**)                                                             |
| `EMAIL_FROM`            | Phase 6+ / Prod | Verified sender email address in Brevo                                                                                              |
| `EMAIL_FROM_NAME`       | All             | `AJ ASTRIX 2.0`                                                                                                                     |
| `FRONTEND_URL`          | All             | Exact origin(s), comma-separated (e.g., `http://localhost:5173` locally, `https://yugantar.example.com` in prod; no trailing slash) |
| `EMAIL_WORKER_ENABLED`  | Phase 6+        | `false` until Phase 6 worker implemented; `true` when active                                                                        |

### 2.2 Frontend (`frontend/.env`)

| Variable       | Required In | Notes                                                                                                                                                               |
| -------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL` | All         | Base URL ending in `/api` (e.g., `http://localhost:5000/api` locally, `https://api.yugantar.example.com/api` in prod). **Never put secrets in `VITE_*` variables.** |

## 3. Local Development Setup

```bash
# 1. Install dependencies (use npm.cmd on Windows PowerShell if scripts disabled)
npm install

# 2. Copy environment templates
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Start shared watcher + backend API + frontend Vite dev server
npm run dev
```

Local URLs:

- Frontend: `http://localhost:5173`
- Backend Health: `http://localhost:5000/api/health`

## 4. Production Configuration Checklist (Phase 9)

### Custom Domain & Cookies

- Prefer **same-site subdomains**:
  - Frontend: `https://<fest-domain>`
  - Backend API: `https://api.<fest-domain>`
- This allows `HttpOnly; Secure; SameSite=Lax` cookies, avoiding third-party cookie blocking in modern browsers.
- Configure Vercel DNS + API host TLS certificates before launch.

### CORS & Proxy Trust

- Set `FRONTEND_URL` to exact production origin(s) — never `*`.
- When running behind a reverse proxy (Render/Railway/Fly/Nginx), configure Express `app.set('trust proxy', 1)` accurately so `express-rate-limit` and `Secure` cookies read the real client IP/protocol.

### MongoDB Atlas Security & Backups

- Create a dedicated least-privilege DB user (never Atlas admin).
- Store separate databases for dev, staging, and production.
- M0 does **not** include automated point-in-time cloud backups — **schedule periodic `mongodump` exports** (stored encrypted off-repo) before and during the registration window! Upgrade to a paid tier with automated snapshots if fest budget permits.

### Build Commands (Monorepo)

- **Vercel (Frontend):** Root directory = repo root (or install at root), Build command = `npm run build:shared && npm run build:frontend`, Output directory = `frontend/dist`. Add SPA fallback rewrite (`/* -> /index.html`).
- **Node Host (Backend):** Build command = `npm run build:shared && npm run build:backend`, Start command = `npm run start -w @astrix/backend`.

### Monitoring & Incident Response

- Configure uptime probe targeting `GET /api/health` (alert on non-200 or `database.state !== 'connected'`).
- Stream structured Pino JSON logs to the host log drain; alert on spikes in `5xx`, `429`, `DEAD_LETTER` email jobs, or repeated failed admin logins.
- Keep a documented rollback procedure (revert Vercel deployment + redeploy prior backend commit; ensure schema migrations remain backward-compatible).
- Verify no `.env` files, source maps with sensitive data, or debug endpoints are exposed in production builds.
