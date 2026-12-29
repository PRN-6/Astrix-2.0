# Development Roadmap — AJ ASTRIX 2.0 · YUGANTAR 2027

Each phase has explicit objectives, deliverables, dependencies, and acceptance criteria. Do not skip testing or security gates to rush into later phases.

## Phase Overview

| Phase | Name                               | Status      | Primary Lead (Proposed) |
| ----- | ---------------------------------- | ----------- | ----------------------- |
| 0     | Repository setup and documentation | **Current** | All (Dev 1 lead)        |
| 1     | Visual identity and design system  | Planned     | Dev 1 & Dev 3           |
| 2     | 3D homepage and website experience | Planned     | Dev 1 (3D) & Dev 3 (UI) |
| 3     | Backend and database               | Planned     | Dev 2                   |
| 4     | Event management and registration  | Planned     | Dev 2 & Dev 3           |
| 5     | Payment and receipt management     | Planned     | Dev 2 & Dev 3           |
| 6     | Email automation                   | Planned     | Dev 2                   |
| 7     | Admin dashboard                    | Planned     | Dev 3 & Dev 2           |
| 8     | QR check-in and certificates       | Planned     | Dev 2 & Dev 3           |
| 9     | Testing, security and deployment   | Planned     | All (Dev 1 coord.)      |

```mermaid
flowchart LR
    P0["Phase 0: Setup & Docs"] --> P1["Phase 1: Visual Identity"]
    P1 --> P2["Phase 2: 3D & Public Site"]
    P0 --> P3["Phase 3: Backend & DB"]
    P3 --> P4["Phase 4: Events & Registration"]
    P4 --> P5["Phase 5: Payments & Receipts"]
    P5 --> P6["Phase 6: Email Automation"]
    P6 --> P7["Phase 7: Admin Dashboard"]
    P7 --> P8["Phase 8: QR & Certificates"]
    P2 --> P9["Phase 9: Test, Security & Deploy"]
    P8 --> P9
```

_(Phases 1–2 and Phase 3 can advance cleanly in parallel once Phase 0 is approved.)_

---

## Phase Details

### Phase 0 — Repository Setup & Documentation _(Current)_

- **Objective:** Establish a maintainable, secure, 3-developer-ready monorepo with zero premature fest feature code.
- **Deliverables:** npm workspaces (`shared`, `frontend`, `backend`), strict TypeScript, ESLint/Prettier, Vitest setup, `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, 17 technical docs under `docs/`, `.github/` templates & CI workflows, `.env.example` templates, `vercel.json` / `.vercelignore` frontend publishing config, and minimal runnable entrypoints (`/api/health` + `/foundation`). _(Note: standalone Earth-to-Yakshagana and moonlit Hampi WebGL 2 prototypes are mounted at `/`, `/earth`, and `/hampi`; see [ARCHITECTURE.md](./ARCHITECTURE.md#hampi-environment) and [3D_DEVELOPMENT_GUIDE.md](./3D_DEVELOPMENT_GUIDE.md#8-existing-prototypes-earth-to-yakshagana--hampi-srcscenesearth-srcscenesyakshagana-srcsceneshampi).)_
- **Dependencies:** None.
- **Acceptance Criteria:** Dependencies install cleanly; `npm run build`, `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm test` pass; frontend and backend start locally; GitHub Actions workflows validate cleanly.

### Phase 1 — Visual Identity & Design System

- **Objective:** Lock visual direction, accessibility contrast, typography, and 3D scene blueprints before building UI or assets.
- **Deliverables:** Approved ancient-stone/sandstone/copper CSS tokens, licensed display/body/Devanagari (`युगांतर`)/mono font pairing, mobile-first wireframes for public + registration + admin views, 3D chapter storyboard, Blender GLB asset inventory & budgets.
- **Dependencies:** Phase 0.
- **Acceptance Criteria:** Tokens committed under `frontend/src/styles/`; body text contrast verified `≥ 4.5:1`; all 3 developers approve wireframes and asset budgets.

### Phase 2 — 3D Homepage & Website Experience

- **Objective:** Deliver the signature YUGANTAR 2027 civilization-inspired 3D experience alongside accessible public editorial sections.
- **Deliverables:** Lazy-loaded Three.js / R3F environment (Draco/KTX2 compressed GLB assets), GSAP + ScrollTrigger camera choreography, `prefers-reduced-motion` support, `webglcontextlost` fallback (`WebGLFallback`), public About / ASTRA / TATVA / Contact / Footer sections.
- **Dependencies:** Phase 1.
- **Acceptance Criteria:** Meets desktop/mobile FPS and asset-size budgets in `docs/3D_DEVELOPMENT_GUIDE.md`; core content and navigation remain 100% usable with WebGL disabled.

### Phase 3 — Backend & Database

- **Objective:** Establish MongoDB Atlas connectivity, core security models, and role-based authentication.
- **Deliverables:** Mongoose connection lifecycle, strict fail-fast production env validation, `admins` / `sessions` / `audit_logs` schemas, password hashing (Argon2id or `crypto.scrypt`), HttpOnly cookie sessions, CSRF protection, RBAC middleware, login/logout/me/change-password endpoints, safe CLI `SUPER_ADMIN` seed script.
- **Dependencies:** Phase 0.
- **Acceptance Criteria:** Supertest integration tests verify `401`/`403`, CSRF failure, logout revocation, rate limits, password redaction, and login failure audit logs.

### Phase 4 — Event Management & Registration

- **Objective:** Enable backend-driven event management and race-safe individual/team registrations keyed by student USN.
- **Deliverables:** Shared Zod contracts in `@astrix/shared`, `events` / `students` / `registrations` models with partial unique multikey index `(eventId, memberUsns)`, public event APIs, admin event CRUD, server-computed fees, atomic capacity checks, frontend event listing/detail/registration/status flows.
- **Dependencies:** Phase 1 (UI layouts), Phase 3 (auth & DB).
- **Acceptance Criteria:** Concurrency tests prove duplicate USNs (individual, same-team, cross-team) return `409 Conflict`; client-supplied fees are ignored; registration works without WebGL.

### Phase 5 — Payment & Receipt Management

- **Objective:** Implement manual payment verification with private/authenticated receipt storage and strict integrity guarantees.
- **Deliverables:** `payments` model, payment instructions API, Multer memory buffer + MIME/magic-byte validation, private Cloudinary server-side upload adapter, short-lived signed URL generator, atomic `PENDING → VERIFIED | REJECTED` transitions + audit logs, frontend instructions & receipt upload/resubmission flow.
- **Dependencies:** Phase 4.
- **Acceptance Criteria:** Spoofed/oversized files rejected; receipts never stored as permanently public URLs; upload never yields `VERIFIED`; concurrent admin clicks handled safely; rejection reason mandatory.

### Phase 6 — Email Automation

- **Objective:** Automate transactional notifications and consented bulk announcements without blocking HTTP APIs.
- **Deliverables:** Replaceable `EmailQueue` interface, MongoDB-backed `email_jobs` & `email_campaigns` worker (atomic claim, lane priority, retry backoff, stale-lock recovery, idempotency keys, graceful shutdown), Brevo adapter, 7 HTML + plain-text escaped templates, signed unsubscribe endpoint.
- **Dependencies:** Phase 5.
- **Acceptance Criteria:** Mocked Brevo tests verify retry backoff, dead-letter tracking, idempotency deduplication, HTML escaping, unsubscribe skipping, and clean `SIGTERM` shutdown.

### Phase 7 — Admin Dashboard

- **Objective:** Give organizers a role-protected interface for analytics, participant lookup, receipt review, announcements, and audits.
- **Deliverables:** Lazy-loaded `/admin` UI + protected backend APIs covering KPI overview, event CRUD, USN/participant search, FIFO pending payment queue, signed receipt viewer modal, approve/reject UX, bulk announcement composer (`202 Accepted`), formula-safe CSV export, audit log viewer, `SUPER_ADMIN` user management.
- **Dependencies:** Phase 3, Phase 5, Phase 6.
- **Acceptance Criteria:** RBAC and `EVENT_MANAGER` event scoping verified in backend & frontend tests; admin bundle code-split from public pages.

### Phase 8 — QR Check-In & Certificates

- **Objective:** Support fast, duplicate-proof venue check-in and verifiable digital participation/winner certificates (see [QR_CHECKIN.md](./QR_CHECKIN.md) & [CERTIFICATE_SYSTEM.md](./CERTIFICATE_SYSTEM.md)).
- **Deliverables:** `checkin_tickets` model, opaque hashed QR pass issued upon `PAYMENT_VERIFIED`, mobile-friendly `/admin/checkin` scanner + manual USN fallback, `certificates` model, async PDF generator (`pdf-lib` recommended), public non-PII `GET /api/certificates/verify/:certificateCode` endpoint & verification page.
- **Dependencies:** Phase 7.
- **Acceptance Criteria:** Simultaneous scan tests prove atomic single check-in (`200` then `409 ALREADY_CHECKED_IN`); certificates prevent duplicates and never leak student PII on public verification.

### Phase 9 — Testing, Security & Deployment

- **Objective:** Harden, profile, launch, and monitor the platform reliably through the entire fest.
- **Deliverables:** Playwright E2E registration-to-verification suite (with WebGL disabled path), full security review (CSP, CSRF, cookies, rate limits, secret scan, `npm audit`), real mid-range mobile & WCAG accessibility audit, production Atlas/Cloudinary/Brevo/Vercel/Node host provisioning, Brevo SPF/DKIM/DMARC verification, custom domain TLS, load test, `mongodump` restore drill, uptime/dead-letter alerts.
- **Dependencies:** Phase 2, Phase 8.
- **Acceptance Criteria:** Zero high/critical security findings; E2E & CI green; production `/api/health` shows DB + integrations connected; backup restore verified; admin dry-run completed.

---

## Actionable Task Backlog

> **Assignment Policy:** Tasks reference proposed role slots from [TEAM_ROLES.md](./TEAM_ROLES.md) and remain **Unassigned** until real GitHub usernames are confirmed.

### Milestone 0 — Repository Setup & Documentation

| ID    | Title                                     | Responsible Module    | Dependencies | Priority | Assignee   |
| ----- | ----------------------------------------- | --------------------- | ------------ | -------- | ---------- |
| M0-01 | Initialize monorepo & workspace configs   | Root / All workspaces | None         | P0       | Unassigned |
| M0-02 | Publish 17 planned technical docs & rules | `docs/`, `AGENTS.md`  | M0-01        | P0       | Unassigned |
| M0-03 | Set up GitHub templates & CI workflows    | `.github/`, root docs | M0-01        | P0       | Unassigned |
| M0-04 | Complete manual GitHub repo settings      | GitHub Settings       | M0-03        | P0       | Unassigned |

### Milestones 1–9 — High-Level Deliverable Tracks

| Milestone | Key Backlog Items                                                                                                                    | Dependencies        | Priority |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------- | -------- |
| **M1**    | M1-01 Design tokens & Devanagari typography · M1-02 Wireframes (public, registration, admin) · M1-03 3D storyboard & GLB budgets     | M0-01               | P0–P1    |
| **M2**    | M2-01 Hero 3D gateway scene (Draco/KTX2) · M2-02 GSAP ScrollTrigger camera · M2-03 WebGL fallback & editorial shell                  | M1-02, M1-03        | P0–P1    |
| **M3**    | M3-01 Atlas connection & strict prod env · M3-02 `admins`/`sessions`/`audit_logs` & hashing · M3-03 Cookie auth, CSRF & RBAC         | M0-01               | P0       |
| **M4**    | M4-01 Shared Zod contracts · M4-02 Event model & APIs · M4-03 Duplicate-safe registration engine · M4-04 Event/registration UI       | M1-02, M3-03        | P0       |
| **M5**    | M5-01 Magic-byte check & private Cloudinary adapter · M5-02 Payment model & verify/reject APIs · M5-03 Receipt upload UI             | M4-03, M4-04        | P0       |
| **M6**    | M6-01 `EmailQueue` & MongoDB worker · M6-02 Brevo adapter & 7 templates · M6-03 Domain triggers & unsubscribe                        | M5-02               | P0       |
| **M7**    | M7-01 Admin APIs (stats, CSV, audits, users) · M7-02 Lazy `/admin` UI & receipt viewer · M7-03 Bulk campaigns & dead-letter UI       | M3-03, M5-02, M6-03 | P0–P1    |
| **M8**    | M8-01 `checkin_tickets` & atomic scan API · M8-02 Gate scanner UI & fallback · M8-03 `certificates`, PDF worker & public verify page | M7-02               | P1       |
| **M9**    | M9-01 Playwright E2E suite · M9-02 Security/audit/CSP pass · M9-03 Mobile/3D/WCAG audit · M9-04 Prod infra, DNS & restore drill      | M2-03, M8-03        | P0–P1    |
