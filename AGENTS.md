# AGENTS.md — AJ ASTRIX 2.0 · YUGANTAR 2027

> **MANDATORY:** Every human contributor and coding agent MUST read this file completely before modifying code, dependencies, schemas, or documentation in this repository.

## 1. Project Overview

- **Project Codename:** `YUGANTAR` (`युगांतर`)
- **Official Fest Identity:** `AJ ASTRIX 2.0` (Second Edition · 2027)
- **Institution:** AJ Institute of Engineering and Technology
- **Theme:** Ancient Indian Culture and Civilization × Cinematic 3D × Modern Digital Experience
- **Event Divisions:**
  - **ASTRA** — Management events
  - **TATVA** — Technical events

This repository is a production-oriented **event management platform**, not a static landing page. It combines:

1. An immersive, progressive 3D public web experience (React + Three.js + React Three Fiber + GSAP).
2. Backend-driven event discovery and management.
3. Individual and configurable team registrations keyed by student USN with duplicate prevention.
4. Manual payment verification workflow with private/authenticated receipt storage in Cloudinary.
5. Transactional and bulk email delivery via Brevo using a MongoDB-backed job queue.
6. A role-protected administrative dashboard with analytics, receipt review, CSV exports, and audit logs.

**Current Phase:** Phase 0 (Project Foundation). Do not build fake APIs, placeholder payment success paths, fake email sends, or premature production 3D scenes before their scheduled phase.

## 2. Technology Stack

| Layer    | Technologies                                                                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo | npm workspaces (`shared`, `frontend`, `backend`), Node.js ESM (`"type": "module"`)                                                                              |
| Shared   | TypeScript (strict), Zod, shared domain types & constants (`@astrix/shared`)                                                                                    |
| Frontend | React, Vite, TypeScript, Three.js, React Three Fiber, React Three Drei, GSAP + ScrollTrigger, Tailwind CSS, Zustand, React Router, Zod                          |
| Backend  | Node.js, Express.js, TypeScript, MongoDB, Mongoose, Zod, Multer, Cloudinary SDK, Brevo API, Helmet, CORS, Cookie Parser, Express Rate Limit, Pino (`pino-http`) |
| Testing  | Vitest, Supertest (backend API), Testing Library + jsdom (frontend components)                                                                                  |
| Quality  | ESLint (flat config + `typescript-eslint`), Prettier, TypeScript strict checking                                                                                |

Exact installed version ranges live in the workspace `package.json` files and `package-lock.json`.

## 3. Repository Structure

```text
astrix-2.0/
├── frontend/
│   ├── public/          # Static assets: models/, textures/, images/, fonts/
│   └── src/
│       ├── components/  # Reusable UI primitives, ErrorBoundary, WebGLFallback
│       ├── scenes/      # Three.js / R3F 3D scenes (lazy-loaded)
│       ├── sections/    # Editorial / narrative page sections
│       ├── pages/       # Route-level pages
│       ├── features/    # Domain modules: events/, registration/, payment/, admin/
│       ├── hooks/       # Custom React hooks
│       ├── services/    # API clients (never direct DB or secret-bearing calls)
│       ├── stores/      # Zustand client-side state
│       ├── types/       # Frontend-only types (domain types come from @astrix/shared)
│       ├── utils/       # Pure helpers & Vite env validation
│       ├── styles/      # Global Tailwind CSS and design tokens
│       └── test/        # Test setup helpers
├── backend/
│   └── src/
│       ├── config/      # Env validation, Pino logger, MongoDB lifecycle
│       ├── modules/     # auth, users, events, registrations, payments, uploads, email, admin
│       ├── middleware/  # Error handler, 404, auth/RBAC, validation, rate limiters
│       ├── models/      # Mongoose schemas & indexes
│       ├── services/    # Cross-module external adapters (Cloudinary, Brevo)
│       ├── queues/      # Replaceable queue abstraction (MongoDB-backed initially)
│       ├── workers/     # Background job processors (email delivery)
│       ├── routes/      # Express route aggregation & mounting
│       ├── utils/       # AppError, pure helpers
│       └── types/       # Express augmentations & backend-only types
├── shared/
│   └── src/
│       ├── types/       # Canonical domain enums & API response envelopes
│       ├── schemas/     # Shared Zod validation schemas
│       └── constants/   # Brand constants, upload limits, allowed MIME types
├── docs/                # Architecture, schema, API, security, email, deployment, roadmap
├── AGENTS.md
├── README.md
└── package.json
```

## 4. Coding Standards

1. **TypeScript Strict Mode:** Keep `strict: true` and `noUncheckedIndexedAccess: true` inherited from `tsconfig.base.json`. Do not introduce `any`, `@ts-ignore`, or unsafe casts without a documented justification.
2. **ESM Imports:** All workspaces use `"type": "module"`. In `shared/src/` and `backend/src/`, write explicit `.js` extensions on relative imports for native NodeNext compatibility (e.g. `import { AppError } from './utils/AppError.js';`).
3. **Single Responsibility & Size Discipline:** Avoid giant components or god-services. Keep business logic out of React components and Express route handlers.
4. **Minimal Dependencies:** Do not add packages without verifying need, bundle/runtime impact, license, and Node/React compatibility.
5. **Formatting & Linting:** Run `npm run format:check`, `npm run lint`, and `npm run typecheck` before finishing a task.
6. **Honesty Principle:** Never stub a payment verification, receipt upload, database query, or email dispatch with hardcoded success responses while claiming it is operational. Return honest status/errors (`501 Not Implemented` or explicit `unconfigured` states) until implemented.
7. **Windows Note:** In PowerShell environments where script execution is restricted, use `npm.cmd` and `npx.cmd` instead of `npm` / `npx`.

## 5. Frontend Rules

- **Domain Separation:** Keep server data fetching in `services/` and feature hooks; keep client UI state (navigation, reduced motion, WebGL fallback, UI modals) in Zustand (`stores/`).
- **Environment Safety:** Only `VITE_*` variables may be read in frontend code, validated via `src/utils/env.ts`. **Never** put MongoDB URIs, Cloudinary API secrets, Brevo API keys, or session secrets in `VITE_*` variables.
- **Credentials & Cookies:** All authenticated API requests must send `credentials: 'include'` via `apiClient.ts` so HttpOnly cookies work seamlessly.
- **No Trusting Client Authority:** Never compute authoritative registration fees, assign admin roles, or mark payments `VERIFIED` on the client. Display server-returned totals and statuses.
- **Design Direction:** Ancient Indian temple architecture, Hampi-inspired monumental geometry, stone carvings, manuscripts, copper plates, and restrained geometric patterns. Avoid generic mythology-game clichés, excessive neon, AI-style gradient washes, or generic SaaS card grids.
- **Graceful Degradation:** Registration, event browsing, and the admin dashboard MUST remain fully usable even when WebGL is disabled, fails, or is unsupported.
- **Accessibility:** Honor `prefers-reduced-motion`, semantic HTML landmarks, keyboard navigation, and accessible form error states.

## 6. Backend Rules

- **Layered Modular Architecture:** Inside each `src/modules/<domain>/`, organize cleanly into:
  - `<domain>.routes.ts` — route definitions, middleware wiring
  - `<domain>.controller.ts` — HTTP request/response adaptation only
  - `<domain>.service.ts` — business rules, authorization invariants, transactions
  - `<domain>.validation.ts` — Zod schemas (reusing `@astrix/shared` where applicable)
- **Server Authority:** Recompute all registration fees, team size eligibility, capacity limits, registration windows, and state transitions strictly on the server from MongoDB state.
- **Centralized Error Handling:** Throw `AppError` (with appropriate HTTP status, stable error code, and safe public message). Let `errorHandler.ts` format all error responses and hide stack traces in production.
- **Structured Logging:** Use Pino (`config/logger.ts`), never `console.log` in application code. Never log passwords, cookies, tokens, receipts, API keys, or full payment payloads.
- **Async Non-Blocking APIs:** Enqueue emails via the job queue; never block registration/payment HTTP requests waiting on Brevo bulk email delivery.
- **Graceful Shutdown:** Ensure any new DB connections, background workers, or timers clean up on `SIGINT`/`SIGTERM`.

## 7. Database Conventions (MongoDB / Mongoose)

- **Collections:** Use explicit plural lowercase collection names via Mongoose options where appropriate; keep timestamps enabled (`timestamps: true`).
- **Identifiers & Keys:** Never rely on display names as unique identifiers. Normalize USNs (`trim().toUpperCase()`) and emails (`trim().toLowerCase()`) before querying or persisting.
- **No Binary Storage in MongoDB:** Receipt images and event media belong in Cloudinary; store only Cloudinary metadata (`publicId`, `resourceType`, `deliveryType`, `format`, `bytes`, timestamps).
- **Duplicate Prevention:** Enforce uniqueness with compound database indexes (not just application-level `findOne` checks that race under concurrent requests).
- **Concurrency & Capacity:** Use atomic updates or transactions (Atlas replica set supports multi-document transactions on M0) when checking event capacity and creating registrations/payments.
- **M0 Free Tier Awareness:** Avoid unbounded embedded arrays inside documents, keep indexes lean, paginate every admin list query, and apply TTL/retention policies only where safe (never delete financial/audit records automatically without approval).
- **Schema Changes:** Update `docs/DATABASE_SCHEMA.md` whenever models or indexes change.

## 8. API Conventions

- **Base Path:** `/api` (versioning strategy documented in `docs/API_DOCUMENTATION.md`).
- **Content Type:** JSON by default (`express.json` body limit enforced); `multipart/form-data` strictly for validated upload routes.
- **Standard Success Envelope:** `{ success: true, data: ..., meta?: ... }` (or clean health check documented in `API_DOCUMENTATION.md`).
- **Standard Error Envelope:** `{ success: false, error: { code: string, message: string, details?: unknown } }`.
- **Pagination:** Use `?page=1&limit=20` with hard server-side maximums (e.g., `limit <= 100`).
- **Filtering & Sorting:** Whitelist allowed sort and filter fields; never pass raw `req.query` into Mongoose `.find()` or `.sort()`.
- **HTTP Status Codes:** Use accurate semantics (`200`, `201`, `202` for queued async jobs, `400`, `401`, `403`, `404`, `409` duplicate/state conflict, `413` payload too large, `415` unsupported media type, `422` semantic validation, `429` rate limit, `500`).

## 9. Security Rules (Non-Negotiable)

1. **Secrets Management:** Load secrets exclusively from environment variables in `backend/src/config/env.ts`. Never commit `.env` files or log secrets.
2. **Input Validation & Mass Assignment:** Validate `body`, `params`, and `query` with Zod `.strict()` (or explicit allowlisted DTO projection) before passing data to services or Mongoose.
3. **Authentication & Sessions:** Hash passwords with Argon2id (or documented alternative in `docs/SECURITY.md`). Use `HttpOnly`, `Secure` (in production), `SameSite` cookies. Rotate/revoke sessions on logout and privilege changes.
4. **CSRF Protection:** Apply explicit CSRF defenses for state-changing cookie-authenticated requests (see `docs/SECURITY.md`).
5. **Authorization (RBAC):** Enforce `SUPER_ADMIN`, `ADMIN`, and `EVENT_MANAGER` checks on every protected backend endpoint. UI hiding is not authorization.
6. **File Uploads:** Validate file extension, MIME type, **and** magic bytes server-side; enforce strict size caps; store receipts as `authenticated` / private assets in Cloudinary; serve receipts to authorized admins only via short-lived signed URLs.
7. **Payment Integrity:** Uploading a receipt sets payment status to `PENDING`, **never** `VERIFIED`. Only authorized admins can transition `PENDING -> VERIFIED | REJECTED`, recorded atomically with an immutable audit log entry.
8. **HTTP Hardening:** Keep Helmet enabled, CORS restricted to explicit configured origin(s), rate limiting active on all routes (stricter on auth, uploads, registration, and bulk email triggers).

## 10. 3D Experience & Performance Rules

- **Budget First:** Target smooth rendering on ordinary modern laptops and mid-range mobile devices, not only high-end GPUs.
- **Asset Optimization:** Author Blender assets cleanly, export GLB/GLTF with **Draco** geometry compression and **KTX2 / BasisU** textures where appropriate.
- **Lazy & Progressive Loading:** Never load all 3D scenes/models at initial boot. Code-split routes and scenes with `React.lazy` and `Suspense`, loading below-the-fold or secondary scenes on demand.
- **Draw Calls & Lighting:** Prefer baked lighting/lightmaps, instancing, merged static geometry, and minimal real-time shadow maps. Avoid unnecessary physics engines and heavy multi-pass post-processing.
- **Resolution & Battery Hygiene:** Cap DPR sensibly (`dpr={[1, 2]}` or adaptive lower on mobile), pause/throttle rendering when tabs are hidden or scenes are off-screen, and dispose geometries/materials/textures cleanly on unmount.
- **Reduced Motion & WebGL Fallback:** Detect `prefers-reduced-motion` and WebGL context loss (`webglcontextlost`). Always provide static/editorial fallback views so core fest info and registration remain unaffected.

## 11. Testing Requirements

- Write tests alongside every feature before declaring it complete.
- **Shared:** Zod schema edge cases (normalization, invalid USN, team size bounds).
- **Backend:** Unit tests for business rules + Supertest integration tests for APIs, RBAC, duplicate registration concurrency, payment state transitions, upload MIME/magic-byte rejection, rate limits, and email queue retry/dedupe behavior.
- **Frontend:** Component tests for forms/flows, WebGL fallback, error states, and Playwright/E2E registration journeys in Phase 8.
- **Test Data Hygiene:** Never use real student data, real payment receipts, production MongoDB clusters, or live Brevo/Cloudinary credentials in automated tests.

## 12. Git Workflow

- **Default Branch:** `main` (keep runnable and green).
- **Feature Branches:** `feat/<phase-or-domain>`, `fix/<issue>`, `docs/<topic>`, `chore/<task>`.
- **Commit Messages:** Use Conventional Commits (`chore: initialize Phase 0 monorepo`, `feat(events): add event listing endpoint`, `fix(payments): prevent duplicate receipt upload`).
- **Pre-Commit Discipline:** Inspect `git status` and `git diff` to ensure no `.env`, receipt files, `dist/`, or debug artifacts are staged. Run lint, typecheck, and relevant tests.

## 13. Documentation Requirements

- Update the relevant doc in `docs/` whenever you change:
  - Architecture or major dependencies → `docs/ARCHITECTURE.md`
  - Mongoose models or indexes → `docs/DATABASE_SCHEMA.md`
  - REST endpoints, payloads, or error codes → `docs/API_DOCUMENTATION.md`
  - Auth, uploads, CORS, cookies, or secrets → `docs/SECURITY.md`
  - Manual payment flow, receipts, or verification → `docs/PAYMENT_SYSTEM.md`
  - Brevo templates, queue logic, or consent flow → `docs/EMAIL_SYSTEM.md`
  - QR passes, gate check-in, or certificates → `docs/QR_CHECKIN.md`, `docs/CERTIFICATE_SYSTEM.md`
  - Hosting, env vars, backups, or CI/CD → `docs/DEPLOYMENT.md`
  - Phase milestones or completion status → `docs/DEVELOPMENT_ROADMAP.md`
  - Team ownership, onboarding, or workflow → `docs/TEAM_ROLES.md`, `docs/ONBOARDING.md`, `CONTRIBUTING.md`
- For every major feature delivered, explain: what was implemented, why it is needed, affected files, how it works, and how to test it.
