# Development Roadmap — AJ ASTRIX 2.0 · YUGANTAR 2027

Each phase has explicit entry/exit criteria. Do not skip testing or security gates to rush into later phases.

## Phase Overview

```text
Phase 0 (Foundation) [CURRENT]
   -> Phase 1 (Visual Identity & Scene Plan)
      -> Phase 2 (3D Experience & Scroll Narrative)
   -> Phase 3 (Backend Foundation & Auth/RBAC)
      -> Phase 4 (Events & Individual/Team Registration)
         -> Phase 5 (Manual Payments & Cloudinary Receipts)
            -> Phase 6 (Brevo Email Automation & Queue)
               -> Phase 7 (Admin Dashboard & Analytics)
                  -> Phase 8 (Testing, Security & Performance Audit)
                     -> Phase 9 (Production Deployment & Launch)
```

_(Phases 1–2 and Phase 3 can advance cleanly in parallel once Phase 0 is complete.)_

---

## Phase 0 — Project Foundation _(Current)_

- **Goals:** Monorepo initialization, workspace tooling, strict TypeScript, ESLint/Prettier, Vitest setup, `AGENTS.md`, `README.md`, technical docs, safe `.env.example` templates, minimal runnable frontend & backend entrypoints (`/api/health`).
- **Exit Criteria:** `npm run build`, `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm test` pass cleanly; frontend and backend start locally and communicate via `/api/health`.

## Phase 1 — Visual Identity & Experience Design

- **Goals:** Design system (ancient stone, sandstone, terracotta, copper, parchment palette — no generic neon/AI gradients), typography pairing (display serif/inscription feel + highly legible UI sans + optional Devanagari glyph support for `युगांतर`), responsive layout wireframes, ASTRA & TATVA section architecture, 3D scene storyboard, Blender asset checklist & triangle/texture budgets.
- **Exit Criteria:** Approved design tokens in `frontend/src/styles/`, wireframes for public + registration + admin views, 3D asset budget sheet.

## Phase 2 — 3D Experience & Public Website Shell

- **Goals:** Lazy-loaded Three.js / R3F environment (Hampi-inspired monumental courtyard/gopuram progression), GSAP + ScrollTrigger camera choreography, Draco/KTX2 asset loading, lighting & DPR budgets, `prefers-reduced-motion` support, graceful WebGL fallback, public ASTRA/TATVA narrative pages.
- **Exit Criteria:** Target smooth frame rates on mid-range laptop and mobile; full usability with WebGL disabled; no blocking startup asset bundle.

## Phase 3 — Backend Foundation & Authentication

- **Goals:** MongoDB Atlas dev connection, fail-fast production env validation, Mongoose core models (`admins`, `sessions`, `audit_logs`), password hashing (Argon2id or scrypt), HttpOnly cookie sessions, CSRF protection, RBAC middleware, login/logout/me endpoints, initial CLI seed script for creating `SUPER_ADMIN` safely.
- **Exit Criteria:** Integration tests verifying auth, revocation, CSRF, RBAC enforcement, rate limits, and audit logging.

## Phase 4 — Events & Registration Engine

- **Goals:** `events`, `students`, and `registrations` models with duplicate-preventing compound partial unique multikey index, public event listing/detail APIs, admin event CRUD, reusable individual & configurable team registration service (server-side fee, window, team bounds, capacity checks), frontend Event Discovery & Registration flows.
- **Exit Criteria:** Unit & concurrency integration tests proving duplicate USN prevention (same individual, same team, cross-team race), capacity limits, and strict fee integrity.

## Phase 5 — Manual Payments & Cloudinary Receipt Uploads

- **Goals:** `payments` model, payment instruction API, Multer memory upload + magic-byte validation, Cloudinary private/authenticated server-side upload adapter, short-lived signed receipt URL generator, atomic admin verify/reject transitions with audit log, frontend receipt upload flow.
- **Exit Criteria:** Tests verifying fake extensions/oversized files rejected, receipts never publicly accessible, upload never yields `VERIFIED`, and state transitions audited.

## Phase 6 — Email Automation & Background Queue

- **Goals:** `EmailQueue` interface, MongoDB-backed queue implementation (`email_jobs`, `email_campaigns`), worker loop with atomic claim / retry backoff / stale lock recovery / rate limiting / dead-letter tracking, Brevo adapter, responsive HTML + plain-text templates, consent & signed unsubscribe flow.
- **Exit Criteria:** Queue tests with mocked Brevo adapter covering retries, idempotency deduplication, unsubscribe skipping, lane prioritization, and graceful shutdown.

## Phase 7 — Admin Dashboard

- **Goals:** Protected `/admin` route tree (lazy-loaded), overview KPIs, event-wise & payment breakdowns, participant & USN search, event CRUD UI, receipt viewer modal (signed temporary URLs), verify/reject workflow with mandatory rejection reason, bulk email campaign composer, sanitized CSV export, audit log viewer, `SUPER_ADMIN` user management.
- **Exit Criteria:** RBAC-verified UI & API integration tests for every admin role (`SUPER_ADMIN`, `ADMIN`, `EVENT_MANAGER`).

## Phase 8 — Testing, Security & Performance Hardening

- **Goals:** Playwright end-to-end tests (discovery -> individual/team registration -> receipt upload -> admin verify -> email job queued), full security review (headers, CSP, cookies, CSRF, CSV escaping, secret scan, dependency audit), mobile & low-end device profiling, WCAG accessibility check, SEO/meta tags, GitHub Actions CI pipeline.
- **Exit Criteria:** Zero high/critical security vulnerabilities, passing CI suite, verified Lighthouse/WebGL/fallback performance budgets.

## Phase 9 — Production Deployment & Fest Operations

- **Goals:** Provision production Atlas/Cloudinary/Brevo/Vercel/Node host, verify custom sender DNS (SPF/DKIM/DMARC), configure custom domain subdomains & TLS, load-test registration spike, dry-run backups & rollback, monitor health/logs/email dead-letters, launch!
- **Exit Criteria:** Live smoke test passed, alerts active, manual backup run verified, admin training completed.

---

## Actionable Task Backlog

> **Assignment Policy:** All tasks are intentionally **Unassigned** until the three developers confirm GitHub usernames and module ownership in [TEAM_ROLES.md](./TEAM_ROLES.md). Track live progress via GitHub Issues & Milestones mirroring this table.
>
> **Priority Legend:** `P0` Critical launch blocker · `P1` Important milestone deliverable · `P2` Enhancement / polish

### Milestone 0 — Project Foundation

| ID    | Title                                     | Description                                                                                                                                     | Responsible Module    | Dependencies | Acceptance Criteria                                                                          | Priority | Assignee   |
| ----- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ------------ | -------------------------------------------------------------------------------------------- | -------- | ---------- |
| M0-01 | Initialize monorepo & workspace configs   | Set up npm workspaces (`shared`, `frontend`, `backend`), strict TS, ESLint, Prettier, Vitest, `.env.example`, and minimal runnable entrypoints. | Root / All workspaces | None         | `build`, `typecheck`, `lint`, `format:check`, and `test` pass; `/api/health` responds `200`. | P0       | Unassigned |
| M0-02 | Publish team collaboration & CI baseline  | Add `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.github/` templates, `CODEOWNERS` template, onboarding guide, and GitHub Actions CI.              | `.github/`, `docs/`   | M0-01        | Relative doc links resolve; CI workflows match actual scripts; no secrets committed.         | P0       | Unassigned |
| M0-03 | Complete manual GitHub repo configuration | Push `main` & `develop`, invite team, populate `CODEOWNERS`, enable branch protection, labels, and milestones.                                  | GitHub Settings       | M0-02        | Protected `main` & `develop` require PR review + passing CI; usernames confirmed.            | P0       | Unassigned |

### Milestone 1 — Visual Identity & Scene Plan

| ID    | Title                                                     | Description                                                                                                                      | Responsible Module             | Dependencies | Acceptance Criteria                                                               | Priority | Assignee   |
| ----- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------ | --------------------------------------------------------------------------------- | -------- | ---------- |
| M1-01 | Finalize design tokens & Devanagari typography            | Validate WCAG contrast for colors in `DESIGN_SYSTEM.md`, select & license display/body/Devanagari/mono fonts, commit CSS tokens. | `frontend/src/styles/`         | M0-01        | Tokens implemented as CSS vars; contrast ratios verified `≥ 4.5:1` for body copy. | P0       | Unassigned |
| M1-02 | Produce wireframes for public, registration & admin views | Design mobile-first layouts for homepage, ASTRA/TATVA catalog, event detail, registration, payment upload, and admin screens.    | Design / `docs/`               | M1-01        | Reviewed by all 3 developers; maps cleanly to API envelopes & fields.             | P1       | Unassigned |
| M1-03 | Storyboard 3D chapters & asset budget sheet               | Define camera chapters, Blender asset inventory, triangle/draw-call/GLB size targets, and fallback key-art stills.               | `docs/3D_DEVELOPMENT_GUIDE.md` | M1-02        | Every planned `.glb` has target size/poly budget and owner role.                  | P1       | Unassigned |

### Milestone 2 — 3D Experience & Public Website Shell

| ID    | Title                                            | Description                                                                                                            | Responsible Module                                   | Dependencies | Acceptance Criteria                                                                    | Priority | Assignee   |
| ----- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------- | -------- | ---------- |
| M2-01 | Build lazy-loaded hero 3D temple gateway scene   | Import Draco/KTX2-compressed hero `.glb`, configure baked-first lighting, DPR caps, and clean disposal.                | `frontend/src/scenes/`                               | M1-03        | Hero GLB within budget; lazy chunk separated from `/register` & `/admin`.              | P1       | Unassigned |
| M2-02 | Implement GSAP ScrollTrigger camera choreography | Link scroll progress ref to damped camera movement without frame-level React re-renders; clean up triggers on unmount. | `frontend/src/scenes/`, `frontend/src/sections/`     | M2-01        | Smooth 60 FPS desktop / 30–60 FPS mobile; respects `prefers-reduced-motion`.           | P1       | Unassigned |
| M2-03 | Deliver WebGL fallback & public editorial shell  | Build About YUGANTAR, ASTRA, TATVA, Contact, Footer sections plus robust `webglcontextlost` fallback.                  | `frontend/src/sections/`, `frontend/src/components/` | M1-02        | Site & navigation remain 100% usable with WebGL disabled or hardware acceleration off. | P0       | Unassigned |

### Milestone 3 — Backend Foundation & Authentication

| ID    | Title                                                  | Description                                                                                                                                    | Responsible Module                                     | Dependencies | Acceptance Criteria                                                                             | Priority | Assignee   |
| ----- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------ | ----------------------------------------------------------------------------------------------- | -------- | ---------- |
| M3-01 | Wire MongoDB Atlas dev connection & fail-fast prod env | Enable Mongoose connection pooling (`maxPoolSize`), strict production Zod env checks, and health readiness reporting.                          | `backend/src/config/`                                  | M0-01        | App fails fast in `production` if secrets missing; `/api/health` reflects live DB state.        | P0       | Unassigned |
| M3-02 | Implement admin models, password hashing & seed CLI    | Add `admins`, `sessions`, and `audit_logs` models; implement Argon2id or `crypto.scrypt`; create safe CLI seed script for first `SUPER_ADMIN`. | `backend/src/models/`, `backend/src/modules/auth/`     | M3-01        | Passwords never returned or logged; raw session tokens never stored in MongoDB.                 | P0       | Unassigned |
| M3-03 | Build cookie session auth, CSRF & RBAC middleware      | Implement `/api/auth/{login,logout,me,change-password}`, CSRF verification, strict login rate limiter, and `requireRole` / event-scope guards. | `backend/src/modules/auth/`, `backend/src/middleware/` | M3-02        | Supertest verifies `401`, `403`, CSRF failure, logout revocation, and login failure audit logs. | P0       | Unassigned |

### Milestone 4 — Events & Registration Engine

| ID    | Title                                                          | Description                                                                                                                                                | Responsible Module                                                     | Dependencies        | Acceptance Criteria                                                                               | Priority | Assignee   |
| ----- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------- | -------- | ---------- |
| M4-01 | Shared event & registration Zod contracts                      | Define event, student, individual/team registration schemas and USN/email normalizers in `@astrix/shared`.                                                 | `shared/`                                                              | M0-01               | Unit tests cover normalization, team size bounds, and invalid USN/email rejection.                | P0       | Unassigned |
| M4-02 | Implement Event models & public/admin Event APIs               | Add `events` model + indexes; implement public `GET /api/events`, `GET /api/events/:slug`, and admin CRUD routes.                                          | `backend/src/modules/events/`                                          | M3-03, M4-01        | Only `PUBLISHED` events appear publicly; admin writes audited; pagination capped at 100.          | P0       | Unassigned |
| M4-03 | Implement Registration engine with duplicate & capacity guards | Add `students` and `registrations` models with partial unique multikey index `(eventId, memberUsns)`; server-side fee calculation & atomic capacity check. | `backend/src/modules/registrations/`                                   | M4-02               | Concurrency tests prove duplicate USNs (same/cross-team) return `409`; client fee values ignored. | P0       | Unassigned |
| M4-04 | Build Event Discovery & Registration frontend flows            | Build `/events`, `/events/:slug`, `/register/:slug` (dynamic individual/team member inputs), and `/status` lookup page.                                    | `frontend/src/features/events/`, `frontend/src/features/registration/` | M1-02, M4-02, M4-03 | Works without WebGL; renders live validation errors (`409`, closed, full) cleanly.                | P0       | Unassigned |

### Milestone 5 — Manual Payments & Cloudinary Receipts

| ID    | Title                                                             | Description                                                                                                                          | Responsible Module                                      | Dependencies | Acceptance Criteria                                                                               | Priority | Assignee   |
| ----- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------- | -------- | ---------- |
| M5-01 | Implement receipt validation & private Cloudinary adapter         | Multer memory buffer, size cap, MIME + magic-byte inspection, authenticated Cloudinary upload, and short-lived signed URL generator. | `backend/src/modules/uploads/`, `backend/src/services/` | M3-01, M4-01 | Spoofed executables/HTML/SVGs rejected; no permanent public receipt URLs stored or returned.      | P0       | Unassigned |
| M5-02 | Build payment instructions, submission & admin verify/reject APIs | Implement `payments` model, instructions route, receipt upload (`PENDING` only), atomic verify/reject transitions + audit logs.      | `backend/src/modules/payments/`                         | M4-03, M5-01 | Upload never sets `VERIFIED`; concurrent admin clicks handled safely; rejection reason mandatory. | P0       | Unassigned |
| M5-03 | Build payment instructions & receipt upload UI                    | Show server-computed fee, official UPI/bank instructions, UTR input, preview, progress, and resubmission flow on rejection.          | `frontend/src/features/payment/`                        | M4-04, M5-02 | Displays `PENDING` status clearly after upload; rejects bad types/sizes early with helpful text.  | P0       | Unassigned |

### Milestone 6 — Email Automation & Background Queue

| ID    | Title                                                 | Description                                                                                                                                                                     | Responsible Module                                          | Dependencies | Acceptance Criteria                                                                          | Priority | Assignee   |
| ----- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------- | -------- | ---------- |
| M6-01 | Build replaceable `EmailQueue` & MongoDB worker loop  | Implement `email_jobs` & `email_campaigns` models, atomic claim, lane priority, retry backoff, stale-lock recovery, idempotency keys, and graceful shutdown.                    | `backend/src/queues/`, `backend/src/workers/`               | M3-01        | Tests verify deduplication, retry backoff, dead-letter transition, and clean `SIGTERM` stop. | P0       | Unassigned |
| M6-02 | Integrate Brevo adapter & 7 HTML/text email templates | Build escaped templates (`REGISTRATION_RECEIVED`, `PAYMENT_RECEIPT_RECEIVED`, `PAYMENT_VERIFIED`, `PAYMENT_REJECTED`, `EVENT_REMINDER`, `TEAM_UPDATE`, `GENERAL_ANNOUNCEMENT`). | `backend/src/modules/email/`, `backend/src/services/`       | M6-01        | Mocked Brevo tests prove HTML escaping, plain-text fallback, and no secret leakage.          | P0       | Unassigned |
| M6-03 | Wire domain triggers & consent/unsubscribe endpoint   | Enqueue transactional emails from registration/payment flows; add signed `POST /api/email/unsubscribe` + opt-in checks for announcements.                                       | `backend/src/modules/email/`, `registrations/`, `payments/` | M5-02, M6-02 | Unsubscribed students skipped at send time; transactional receipts still delivered.          | P0       | Unassigned |

### Milestone 7 — Admin Dashboard

| ID    | Title                                                                    | Description                                                                                                                                      | Responsible Module             | Dependencies        | Acceptance Criteria                                                                            | Priority | Assignee   |
| ----- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------ | ------------------- | ---------------------------------------------------------------------------------------------- | -------- | ---------- |
| M7-01 | Build protected admin APIs (analytics, CSV, audits, users)               | Implement overview aggregations, participant/USN search, formula-safe streaming CSV export, audit log viewer, and `SUPER_ADMIN` user management. | `backend/src/modules/admin/`   | M3-03, M5-02, M6-03 | RBAC & `EVENT_MANAGER` scoping verified via Supertest; CSV cells starting with `=+-@` escaped. | P0       | Unassigned |
| M7-02 | Build lazy-loaded `/admin` UI (overview, events, participants, payments) | Build login screen, KPI overview, event CRUD, USN search, FIFO payment queue, signed receipt viewer modal, approve/reject UX.                    | `frontend/src/features/admin/` | M1-02, M7-01        | Bundle split from public pages; respects role visibility & handles expired sessions cleanly.   | P0       | Unassigned |
| M7-03 | Build bulk announcement composer, dead-letter retry & audit UI           | Allow `ADMIN`/`SUPER_ADMIN` to queue consented campaigns (`202 Accepted`), monitor delivery stats, retry failed jobs, and browse audit logs.     | `frontend/src/features/admin/` | M6-03, M7-02        | Campaign progress displays queued/sent/failed accurately; `EVENT_MANAGER` blocked.             | P1       | Unassigned |

### Milestone 8 — Testing, Security & Performance Hardening

| ID    | Title                                                      | Description                                                                                                                                  | Responsible Module                  | Dependencies | Acceptance Criteria                                                                              | Priority | Assignee   |
| ----- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------ | ------------------------------------------------------------------------------------------------ | -------- | ---------- |
| M8-01 | Add Playwright E2E registration & admin verification tests | Automate student discovery → individual/team registration → receipt upload → admin login → verify → queued email check (with WebGL off too). | Root / `frontend/` E2E              | M7-02        | E2E suite passes against local/staging mocks with zero live creds.                               | P0       | Unassigned |
| M8-02 | Conduct security review, CSP tuning & dependency audit     | Verify Helmet CSP, CORS, CSRF, cookies, rate limits, secret scanning, and `npm audit`; fix all high/critical issues.                         | `backend/`, `frontend/`, `.github/` | M7-03        | Security checklist in `docs/SECURITY.md` signed off; zero high/critical findings.                | P0       | Unassigned |
| M8-03 | Profile 3D/mobile performance & WCAG accessibility         | Test real mid-range phones & laptops, optimize chunks/models, run keyboard & screen-reader pass, add SEO/meta tags.                          | `frontend/`                         | M2-03, M4-04 | Meets budgets in `docs/3D_DEVELOPMENT_GUIDE.md` & accessibility baseline in `FRONTEND_GUIDE.md`. | P1       | Unassigned |

### Milestone 9 — Production Deployment & Fest Operations

| ID    | Title                                                       | Description                                                                                                              | Responsible Module           | Dependencies | Acceptance Criteria                                                                         | Priority | Assignee   |
| ----- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------- | ------------ | ------------------------------------------------------------------------------------------- | -------- | ---------- |
| M9-01 | Provision prod Atlas, Cloudinary, Brevo, Vercel & Node host | Set prod env vars, restrict Atlas IP allowlist, verify Brevo SPF/DKIM/DMARC, configure same-site custom domain TLS.      | Infra / `docs/DEPLOYMENT.md` | M8-02        | Production `/api/health` returns `200` with DB connected and integrations configured.       | P0       | Unassigned |
| M9-02 | Dry-run backups, rollback, load test & alerts               | Simulate registration spike, test `mongodump` restore, configure uptime/error/dead-letter alerts, and train fest admins. | Ops / `docs/DEPLOYMENT.md`   | M9-01        | Restore verified on staging DB; rollback steps timed; admins complete dry-run verification. | P0       | Unassigned |

# Development Roadmap — AJ ASTRIX 2.0 · YUGANTAR 2027

Each phase has explicit entry/exit criteria. Do not skip testing or security gates to rush into later phases.

## Phase Overview

```text
Phase 0 (Foundation) [CURRENT]
   -> Phase 1 (Visual Identity & Scene Plan)
      -> Phase 2 (3D Experience & Scroll Narrative)
   -> Phase 3 (Backend Foundation & Auth/RBAC)
      -> Phase 4 (Events & Individual/Team Registration)
         -> Phase 5 (Manual Payments & Cloudinary Receipts)
            -> Phase 6 (Brevo Email Automation & Queue)
               -> Phase 7 (Admin Dashboard & Analytics)
                  -> Phase 8 (Testing, Security & Performance Audit)
                     -> Phase 9 (Production Deployment & Launch)
```

_(Phases 1–2 and Phase 3 can advance cleanly in parallel once Phase 0 is complete.)_

---

## Phase 0 — Project Foundation _(Current)_

- **Goals:** Monorepo initialization, workspace tooling, strict TypeScript, ESLint/Prettier, Vitest setup, `AGENTS.md`, `README.md`, technical docs, safe `.env.example` templates, minimal runnable frontend & backend entrypoints (`/api/health`).
- **Exit Criteria:** `npm run build`, `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm test` pass cleanly; frontend and backend start locally and communicate via `/api/health`.

## Phase 1 — Visual Identity & Experience Design

- **Goals:** Design system (ancient stone, sandstone, terracotta, copper, parchment palette — no generic neon/AI gradients), typography pairing (display serif/inscription feel + highly legible UI sans + optional Devanagari glyph support for `युगांतर`), responsive layout wireframes, ASTRA & TATVA section architecture, 3D scene storyboard, Blender asset checklist & triangle/texture budgets.
- **Exit Criteria:** Approved design tokens in `frontend/src/styles/`, wireframes for public + registration + admin views, 3D asset budget sheet.

## Phase 2 — 3D Experience & Public Website Shell

- **Goals:** Lazy-loaded Three.js / R3F environment (Hampi-inspired monumental courtyard/gopuram progression), GSAP + ScrollTrigger camera choreography, Draco/KTX2 asset loading, lighting & DPR budgets, `prefers-reduced-motion` support, graceful WebGL fallback, public ASTRA/TATVA narrative pages.
- **Exit Criteria:** Target smooth frame rates on mid-range laptop and mobile; full usability with WebGL disabled; no blocking startup asset bundle.

## Phase 3 — Backend Foundation & Authentication

- **Goals:** MongoDB Atlas dev connection, fail-fast production env validation, Mongoose core models (`admins`, `sessions`, `audit_logs`), password hashing (Argon2id or scrypt), HttpOnly cookie sessions, CSRF protection, RBAC middleware, login/logout/me endpoints, initial CLI seed script for creating `SUPER_ADMIN` safely.
- **Exit Criteria:** Integration tests verifying auth, revocation, CSRF, RBAC enforcement, rate limits, and audit logging.

## Phase 4 — Events & Registration Engine

- **Goals:** `events`, `students`, and `registrations` models with duplicate-preventing compound partial unique multikey index, public event listing/detail APIs, admin event CRUD, reusable individual & configurable team registration service (server-side fee, window, team bounds, capacity checks), frontend Event Discovery & Registration flows.
- **Exit Criteria:** Unit & concurrency integration tests proving duplicate USN prevention (same individual, same team, cross-team race), capacity limits, and strict fee integrity.

## Phase 5 — Manual Payments & Cloudinary Receipt Uploads

- **Goals:** `payments` model, payment instruction API, Multer memory upload + magic-byte validation, Cloudinary private/authenticated server-side upload adapter, short-lived signed receipt URL generator, atomic admin verify/reject transitions with audit log, frontend receipt upload flow.
- **Exit Criteria:** Tests verifying fake extensions/oversized files rejected, receipts never publicly accessible, upload never yields `VERIFIED`, and state transitions audited.

## Phase 6 — Email Automation & Background Queue

- **Goals:** `EmailQueue` interface, MongoDB-backed queue implementation (`email_jobs`, `email_campaigns`), worker loop with atomic claim / retry backoff / stale lock recovery / rate limiting / dead-letter tracking, Brevo adapter, responsive HTML + plain-text templates, consent & signed unsubscribe flow.
- **Exit Criteria:** Queue tests with mocked Brevo adapter covering retries, idempotency deduplication, unsubscribe skipping, lane prioritization, and graceful shutdown.

## Phase 7 — Admin Dashboard

- **Goals:** Protected `/admin` route tree (lazy-loaded), overview KPIs, event-wise & payment breakdowns, participant & USN search, event CRUD UI, receipt viewer modal (signed temporary URLs), verify/reject workflow with mandatory rejection reason, bulk email campaign composer, sanitized CSV export, audit log viewer, `SUPER_ADMIN` user management.
- **Exit Criteria:** RBAC-verified UI & API integration tests for every admin role (`SUPER_ADMIN`, `ADMIN`, `EVENT_MANAGER`).

## Phase 8 — Testing, Security & Performance Hardening

- **Goals:** Playwright end-to-end tests (discovery -> individual/team registration -> receipt upload -> admin verify -> email job queued), full security review (headers, CSP, cookies, CSRF, CSV escaping, secret scan, dependency audit), mobile & low-end device profiling, WCAG accessibility check, SEO/meta tags, GitHub Actions CI pipeline.
- **Exit Criteria:** Zero high/critical security vulnerabilities, passing CI suite, verified Lighthouse/WebGL/fallback performance budgets.

## Phase 9 — Production Deployment & Fest Operations

- **Goals:** Provision production Atlas/Cloudinary/Brevo/Vercel/Node host, verify custom sender DNS (SPF/DKIM/DMARC), configure custom domain subdomains & TLS, load-test registration spike, dry-run backups & rollback, monitor health/logs/email dead-letters, launch!
- **Exit Criteria:** Live smoke test passed, alerts active, manual backup run verified, admin training completed.
