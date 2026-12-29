# Project Overview — AJ ASTRIX 2.0 · YUGANTAR 2027

This document gives any new developer, designer, or coordinator the **product context** behind the repository. For system internals, see [ARCHITECTURE.md](./ARCHITECTURE.md). For engineering rules, see [../AGENTS.md](../AGENTS.md).

---

## 1. Identity & Brand Hierarchy

Always preserve this hierarchy across UI copy, emails, meta tags, and documentation:

| Term                 | Meaning                                                     | Usage                                                            |
| -------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------- |
| **AJ ASTRIX 2.0**    | Official fest identity (Second Edition · 2027)              | Legal/official headers, sender name, admin portal, certificates  |
| **YUGANTAR (युगांतर)** | Experiential theme & 2027 edition name ("change of an era") | Hero experience, storytelling, visual identity                   |
| **ASTRA**            | Management events division                                  | Event category enum `ASTRA`, navigation filter, division section |
| **TATVA**            | Technical events division                                   | Event category enum `TATVA`, navigation filter, division section |

**Institution:** AJ Institute of Engineering and Technology  
**Theme:** Ancient Indian Culture and Civilization × Cinematic 3D × Modern Digital Experience

---

## 2. Why This Exists

AJ ASTRIX 2.0 is **not** a static brochure website. It is a unified event management platform designed to:

1. Deliver a memorable, civilization-inspired 3D digital experience that represents the fest identity without sacrificing usability or mobile performance.
2. Centralize event discovery, rules, schedules, and registration capacity inside a single backend-driven platform (no stale hardcoded posters or Google Form spreadsheets).
3. Eliminate duplicate registrations and team mismatches using server-enforced USN normalization and MongoDB constraints.
4. Provide an auditable manual payment verification pipeline with private receipt storage and automated notifications.
5. Equip fest organizers with a role-protected dashboard for verification, participant lookup, CSV exports, analytics, and consented bulk announcements.

---

## 3. Target Users

| Persona                             | Primary Goals                                                                                                                  | Key Platform Surfaces                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| **Visitor / Prospective Student**   | Explore YUGANTAR, browse ASTRA & TATVA events, inspect rules/fees/schedules                                                    | Public 3D intro, editorial sections, `/events`, `/events/:slug`                        |
| **Participant / Team Leader**       | Register individually or with a team, view server-calculated fee, upload payment receipt, receive confirmations & check status | Registration flow, payment instructions & receipt upload, status lookup, email updates |
| **Event Manager** (`EVENT_MANAGER`) | Monitor registrations and payment status for assigned events only                                                              | Scoped admin dashboard, participant search, read-only receipt review                   |
| **Core Fest Admin** (`ADMIN`)       | Manage events, verify/reject payments, export CSVs, send announcements, view audit logs                                        | Full operational admin dashboard                                                       |
| **Super Admin** (`SUPER_ADMIN`)     | All `ADMIN` powers plus admin account lifecycle, role assignment, and event deletion                                           | Admin user management & full system controls                                           |

---

## 4. Scope Boundaries (v1 Launch)

### In Scope

- Progressive 3D public experience with reduced-motion and non-WebGL fallbacks.
- Database-backed event catalog (`ASTRA` & `TATVA`).
- Individual and configurable team registrations with USN duplicate prevention.
- Manual payment workflow (UPI/bank instructions → receipt upload → `PENDING` → admin `VERIFIED` / `REJECTED`).
- Private/authenticated receipt storage via Cloudinary with short-lived signed admin URLs.
- Transactional emails and consented bulk announcements via Brevo + MongoDB-backed job queue.
- Role-protected admin dashboard with analytics, CSV export, and immutable audit logs.
- QR check-in passes and duplicate-proof venue scanning _(Planned — Phase 8, see [QR_CHECKIN.md](./QR_CHECKIN.md))_.
- Digital PDF certificate generation and public non-PII verification _(Planned — Phase 8, see [CERTIFICATE_SYSTEM.md](./CERTIFICATE_SYSTEM.md))_.

### Out of Scope for v1 (Future Extensions)

- Automated payment gateway checkout & webhooks (Razorpay/Stripe) — schema stays extensible.
- Live judging/leaderboard scoring portal.
- Multi-edition CMS or white-label multi-college tenancy.

---

## 5. End-to-End User Journeys

1. **Discover → Register → Pay → Confirm**
   - Student enters the site (3D or fallback) → browses `ASTRA`/`TATVA` → reads rules & team limits → submits individual or team form → receives registration code + official payment instructions + "Registration Received" email → pays externally → uploads receipt screenshot → receives "Payment Receipt Received" email → awaits manual review → receives "Payment Verified" (or "Rejected" with reason & resubmission path).
2. **Admin Verification**
   - Admin logs in (HttpOnly session cookie) → opens pending payment queue (FIFO) → requests short-lived signed receipt URL → cross-checks UTR and amount against fest bank/UPI statement → approves or rejects (reason mandatory) → audit log records action → transactional email queued automatically.
3. **Bulk Announcement**
   - Admin composes announcement filtered by event/category/status → system verifies explicit consent & unsubscribe status → queues individual jobs asynchronously → returns `202 Accepted` → background worker sends throttled batches via Brevo.

---

## 6. Glossary

| Term             | Definition                                                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| **USN**          | University Seat Number (normalized uppercase identifier for duplicate prevention across an event).                   |
| **UTR**          | Unique Transaction Reference number shown on a UPI/bank transfer receipt.                                            |
| **RBAC**         | Role-Based Access Control (`SUPER_ADMIN`, `ADMIN`, `EVENT_MANAGER`).                                                 |
| **ADR**          | Architecture Decision Record (tracked in [ARCHITECTURE.md](./ARCHITECTURE.md#6-architecture-decision-records-adrs)). |
| **Draco / KTX2** | Geometry and GPU texture compression formats used to keep 3D GLB assets fast over mobile networks.                   |

---

## 7. Documentation Map

| Question You Have                                  | Read                                                 |
| -------------------------------------------------- | ---------------------------------------------------- |
| How do I set up the repo locally?                  | [ONBOARDING.md](./ONBOARDING.md)                     |
| What are the engineering & security rules?         | [../AGENTS.md](../AGENTS.md)                         |
| How do branches, commits, PRs, and reviews work?   | [../CONTRIBUTING.md](../CONTRIBUTING.md)             |
| Who owns which area & what GitHub settings remain? | [TEAM_ROLES.md](./TEAM_ROLES.md)                     |
| How is the system architected?                     | [ARCHITECTURE.md](./ARCHITECTURE.md)                 |
| What collections, fields, and indexes exist?       | [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)           |
| What REST endpoints & envelopes are defined?       | [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)       |
| How do I build frontend features?                  | [FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md)             |
| How do I build backend modules & tests?            | [BACKEND_GUIDE.md](./BACKEND_GUIDE.md)               |
| How do I author & optimize 3D scenes?              | [3D_DEVELOPMENT_GUIDE.md](./3D_DEVELOPMENT_GUIDE.md) |
| What are the visual design tokens & brand rules?   | [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)               |
| What security controls are mandatory?              | [SECURITY.md](./SECURITY.md)                         |
| How does manual payment verification work?         | [PAYMENT_SYSTEM.md](./PAYMENT_SYSTEM.md)             |
| How does Brevo + the email job queue work?         | [EMAIL_SYSTEM.md](./EMAIL_SYSTEM.md)                 |
| How are QR tickets & check-in designed?            | [QR_CHECKIN.md](./QR_CHECKIN.md)                     |
| How are PDF certificates & verification designed?  | [CERTIFICATE_SYSTEM.md](./CERTIFICATE_SYSTEM.md)     |
| How do we deploy & monitor production?             | [DEPLOYMENT.md](./DEPLOYMENT.md)                     |
| What are the milestones & actionable tasks?        | [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md)   |
