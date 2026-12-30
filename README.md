# AJ ASTRIX 2.0 — YUGANTAR 2027

**Official Event Management Platform & Immersive 3D Web Experience**  
Second Edition · 2027 · **AJ Institute of Engineering and Technology**

- **ASTRA** — Management Events
- **TATVA** — Technical Events
- **Theme:** Ancient Indian Culture and Civilization × Cinematic 3D × Modern Digital Experience

> **Project Status:** **Phase 0 — Project Foundation** (plus standalone **Earth-to-Yakshagana & Bharatanatyam** & moonlit **Hampi** 3D prototypes at `/`, `/earth`, `/hampi`, and festival info pages at `/events`, `/team`, `/about`, `/faq`; the Phase 0 health dashboard is at `/foundation`)  
> The monorepo architecture, tooling, TypeScript configuration, security baselines, tests, and documentation are initialized. A 21-second Earth-to-Yakshagana and Bharatanatyam WebGL 2 flight (`/` and `/earth`), a moonlit Virupaksha Hampi riverfront view (`/hampi`), and lazy-loaded festival pages (`/events`, `/team`, `/about`, `/faq` with a single-screen auto-rotating division card deck) are implemented as standalone frontend prototypes independent of the backend. Full event APIs, registrations, manual payment uploads, Brevo email automation, QR check-in, certificates, and the admin dashboard will be built across Phases 3–9.

---

## Architecture Snapshot

```text
React + Three.js Frontend (Vite)
        │  HTTPS REST + HttpOnly Cookies
        ▼
Express REST API (Node.js + TypeScript)
   ├── MongoDB Atlas   (Events, Students, Registrations, Payments, Audit Logs, Email Queue)
   ├── Cloudinary      (Private/authenticated payment receipt storage)
   └── Brevo API       (Transactional & bulk announcement emails)
```

Read [AGENTS.md](./AGENTS.md) before making any changes, and see [`docs/`](./docs/) for detailed technical specifications.

## Repository Structure

```text
astrix-2.0/
├── frontend/          # @astrix/frontend — React, Vite, R3F, Three.js, GSAP, Tailwind
├── backend/           # @astrix/backend  — Express, Mongoose, Zod, Multer, Cloudinary, Brevo, Pino
├── shared/            # @astrix/shared   — Shared TypeScript types, Zod schemas, constants
├── docs/              # Architecture, DB schema, API, Security, Email, Deployment, Roadmap
├── AGENTS.md          # Mandatory contributor & coding-agent guidelines
├── tsconfig.base.json # Shared strict TypeScript baseline
├── eslint.config.js   # Flat ESLint configuration across all workspaces
└── package.json       # npm workspaces root
```

## Prerequisites

- **Node.js** `>= 22.22.2` (CI uses Node 22 LTS; tested locally on Node v26.15.1 and npm 11.21.3)
- **Git**
- Optional (for later phases): MongoDB Atlas M0 cluster, Cloudinary account, Brevo account

> **Windows PowerShell note:** If script execution policy blocks `npm.ps1`, use `npm.cmd` and `npx.cmd` instead of `npm` and `npx`.

## Getting Started

```bash
# 1. Install all workspace dependencies
npm install

# 2. Create local environment files from safe templates
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Start shared watcher, backend API, and frontend dev server
npm run dev
```

_(On PowerShell, replace `cp` with `Copy-Item`, e.g., `Copy-Item backend/.env.example backend/.env`.)_

### Local URLs

- **Frontend — Earth-to-Yakshagana & Bharatanatyam Flight:** `http://localhost:5173/` (scroll-controlled 21-second flight from Earth through volumetric clouds over coastal Karnataka to live Yakshagana/`TATVA` and Bharatanatyam/`ASTRA` performances on water; independent of the backend API)
- **Frontend — Moonlit Hampi Riverfront:** `http://localhost:5173/hampi` (2-stop night view of Virupaksha Temple)
- **Frontend — Earth Timeline View:** `http://localhost:5173/earth` (includes seek slider)
- **Frontend — Festival Pages:** `http://localhost:5173/events` (opens the `ASTRA` Management deck directly; supports `?division=astra` / `?division=tatva` / `?division=cultural` — single-screen auto-rotating `EventDeck` carousel: 6 Management, 6 IT/Technical, and 7 Cultural `Coming Soon` cards), `/team` (sectioned portrait-card directory), `/about`, `/faq` (all lazy-loaded HTML pages independent of WebGL and the backend API, with a `Back` link to `/`)
- **Frontend — Phase 0 Status & Health Dashboard:** `http://localhost:5173/foundation`
- **Backend Health API:** `http://localhost:5000/api/health`

In Phase 0, the backend starts safely even if `MONGODB_URI`, Cloudinary, or Brevo credentials are empty and reports exact configuration status through `/api/health`. Never commit `.env` files or place private secrets in `VITE_*` variables.

## Common Scripts

| Command                | Description                                                                       |
| ---------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`          | Build `@astrix/shared`, then run shared watch, backend, and frontend concurrently |
| `npm run dev:frontend` | Start frontend Vite dev server                                                    |
| `npm run dev:backend`  | Start backend API server (`tsx watch`)                                            |
| `npm run dev:shared`   | Watch & compile `@astrix/shared`                                                  |
| `npm run build`        | Build `shared`, then `frontend` and `backend`                                     |
| `npm run typecheck`    | Build `shared` types and run `tsc --noEmit` across workspaces                     |
| `npm run lint`         | Run ESLint across the entire monorepo                                             |
| `npm run lint:fix`     | Run ESLint with auto-fix                                                          |
| `npm run format`       | Format repository files with Prettier                                             |
| `npm run format:check` | Verify formatting with Prettier                                                   |
| `npm test`             | Run Vitest suites in `shared`, `backend`, and `frontend`                          |

## Environment Configuration

See [`backend/.env.example`](./backend/.env.example), [`frontend/.env.example`](./frontend/.env.example), and [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for instructions on obtaining and configuring every variable.

- **Backend (`backend/.env`):** `NODE_ENV`, `PORT`, `MONGODB_URI`, `SESSION_SECRET`, `COOKIE_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `BREVO_API_KEY`, `EMAIL_FROM`, `EMAIL_FROM_NAME`, `FRONTEND_URL`
- **Frontend (`frontend/.env`):** `VITE_API_URL`

## Documentation Index

### Getting Started & Team Collaboration

- [docs/ONBOARDING.md](./docs/ONBOARDING.md) — Step-by-step setup guide (Windows, Linux, macOS)
- [docs/PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md) — Brand hierarchy, personas, scope & glossary
- [CONTRIBUTING.md](./CONTRIBUTING.md) — Branch strategy, commits, PRs, reviews & testing rules
- [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) — Team conduct expectations & reporting
- [docs/TEAM_ROLES.md](./docs/TEAM_ROLES.md) — Three-developer ownership & manual GitHub setup checklist
- [AGENTS.md](./AGENTS.md) — Mandatory coding standards, rules, security & 3D guidelines

### Architecture & Engineering Guides

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System design, Mermaid diagram, structure notes & ADRs
- [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) — Planned MongoDB collections, indexes & M0 sizing
- [docs/API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) — REST conventions, live `/api/health` & planned routes
- [docs/FRONTEND_GUIDE.md](./docs/FRONTEND_GUIDE.md) — React, Vite, state, API client & accessibility guide
- [docs/BACKEND_GUIDE.md](./docs/BACKEND_GUIDE.md) — Express modular architecture, errors, logging & testing
- [docs/3D_DEVELOPMENT_GUIDE.md](./docs/3D_DEVELOPMENT_GUIDE.md) — Blender pipeline, compression & performance budgets
- [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) — YUGANTAR visual direction, palette & typography tokens

### Security, Planned Systems, Operations & Planning

- [docs/SECURITY.md](./docs/SECURITY.md) — Threat model, auth/RBAC, CSRF & upload hardening
- [docs/PAYMENT_SYSTEM.md](./docs/PAYMENT_SYSTEM.md) — Planned manual payment & receipt verification flow
- [docs/EMAIL_SYSTEM.md](./docs/EMAIL_SYSTEM.md) — Planned Brevo integration, job queue & templates
- [docs/QR_CHECKIN.md](./docs/QR_CHECKIN.md) — Planned QR pass & atomic duplicate-safe check-in
- [docs/CERTIFICATE_SYSTEM.md](./docs/CERTIFICATE_SYSTEM.md) — Planned PDF certificate generation & verification
- [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) — Hosting, env vars, backups & monitoring
- [docs/DEVELOPMENT_ROADMAP.md](./docs/DEVELOPMENT_ROADMAP.md) — Phases 0–9 milestones & acceptance criteria

## Implementation Phases

0. **Repository setup and documentation** _(Current)_
1. Visual identity and design system
2. 3D homepage and website experience
3. Backend and database
4. Event management and registration
5. Payment and receipt management
6. Email automation
7. Admin dashboard
8. QR check-in and certificates
9. Testing, security and deployment
