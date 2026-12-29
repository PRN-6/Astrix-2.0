# Team Roles & GitHub Setup — AJ ASTRIX 2.0 · YUGANTAR 2027

Operating guide for a **three-developer engineering team**. Roles and placeholder handles below are **proposed and configurable** until confirmed by the team.

---

## 1. Three-Developer Role Matrix (Proposed)

| Role Slot                            | Placeholder Handle         | Primary Ownership                                                                                                                                                                   | Secondary / Backup Reviewer                          |
| ------------------------------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Developer 1 — Project Lead**       | `@<DEV_1_GITHUB_USERNAME>` | Overall architecture, 3D experience (`frontend/src/scenes/`, `public/models/` & `textures/`), visual identity, homepage (later phase), integration, code reviews, deployment coord. | `shared/`, `.github/`, `docs/DEPLOYMENT.md`          |
| **Developer 2 — Backend Developer**  | `@<DEV_2_GITHUB_USERNAME>` | `backend/`, MongoDB schema, APIs, auth/RBAC, registration, payment verification, Cloudinary, Brevo queue, backend security, QR/certificates backend                                 | `shared/`, `docs/SECURITY.md`, Admin API integration |
| **Developer 3 — Frontend Developer** | `@<DEV_3_GITHUB_USERNAME>` | Public website UI (later phase), event listing, registration interface, payment upload UI, Admin Dashboard UI, API integration, responsive design & accessibility                   | `shared/`, `docs/DESIGN_SYSTEM.md`, E2E tests        |

> **Bus-Factor Rule:** No critical subsystem may be understood by only one person. Pair-review every PR touching `shared/`, `auth/`, `payments/`, `uploads/`, `.github/`, or `scenes/` performance budgets.

---

## 2. How the Three Developers Work in Parallel Without Blocking

1. **Contract-First Handoffs:**
   - Before building a feature UI + API simultaneously, Developers 2 & 3 agree on the endpoint in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) and shared Zod schemas/types in `@astrix/shared` via a tiny contract PR merged to `develop`.
   - Frontend may develop UI state against typed contract interfaces locally (unit-test mocks only — **never** commit fake operational APIs claiming backend integration is live).
2. **Decoupled 3D Track:**
   - Developer 1 develops 3D scenes under `frontend/src/scenes/` behind lazy imports and `WebGLFallback`, so Developer 3 can build `/events`, `/register`, and `/admin` in parallel without merge conflicts or GPU bottlenecks.
3. **Clear File Boundaries:**
   - Avoid parallel edits to `package-lock.json` unless coordinated; announce dependency additions in team chat before opening PRs.
   - Avoid modifying another developer's module without coordination.

---

## 3. Team Cadence (Suggested)

- **Async Check-in (daily or every 2 days):** What merged, what you're opening a PR for next, any blockers.
- **Sprint Planning / Sync (weekly, 30–45 min):** Pull tasks from [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) onto the GitHub Project board, verify milestone dates, confirm external inputs (college UPI details, event rules sheet, Blender asset delivery).
- **PR Review SLA:** Aim for first review within **24 hours** so teammates stay unblocked.
- **Pre-Release Checkpoint:** Before merging `develop` → `main` for a milestone, all three developers test their surface end-to-end on staging.

---

## 4. Suggested GitHub Issue Labels

Create these labels in GitHub (`Issues` → `Labels`) for consistent triage:

- **Type:** `bug`, `enhancement`, `documentation`, `refactor`, `test`, `chore`, `security`
- **Priority:** `priority:P0`, `priority:P1`, `priority:P2`, `priority:P3`
- **Area:** `area:shared`, `area:frontend`, `area:3d`, `area:backend`, `area:payments`, `area:email`, `area:admin`, `area:qr-certs`, `area:devops`
- **Status:** `triage`, `blocked`, `good-first-task`, `needs-review`

---

## 5. Manual GitHub Repository Configuration Checklist

These steps require **Repository Admin** access on GitHub and **cannot** be completed from local repository files:

1. **Create & Push the `develop` Branch** (`main` is already pushed to `https://github.com/PRN-6/Astrix2.0.git`):
   ```bash
   git checkout -b develop
   git push -u origin develop
   ```
2. **Invite Collaborators & Confirm Usernames**
   - Add Developer 2 and Developer 3 with `Write` permissions under `Settings` → `Collaborators`.
   - Replace `<DEV_1_GITHUB_USERNAME>`, `<DEV_2_GITHUB_USERNAME>`, `<DEV_3_GITHUB_USERNAME>` in [../.github/CODEOWNERS](../.github/CODEOWNERS) and uncomment the active lines.
   - Replace contact placeholders in [../CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) and [SECURITY.md](./SECURITY.md).
3. **Configure Branch Protection Rules (`Settings` → `Branches` or `Rulesets`)**
   - For **`main`**:
     - Require Pull Request before merging (2 approvals recommended; dismiss stale reviews on new push).
     - Require review from Code Owners (enable **after** uncommenting real usernames in `CODEOWNERS`).
     - Require status checks to pass (select all CI jobs from `.github/workflows/ci.yml` + `Validate PR Title & Hygiene`).
     - Block force pushes and branch deletions.
     - Restrict merge methods to **Merge commit** (`develop` → `main` releases) or squash (`hotfix/*`).
   - For **`develop`**:
     - Require Pull Request before merging (minimum 1 approval; dismiss stale reviews).
     - Require status checks to pass (all CI jobs green).
     - Block force pushes and branch deletions.
     - Enable **Squash and merge** as default; check **Automatically delete head branches**.
4. **Configure Repository Security**
   - Enable **Dependabot alerts**, **Secret scanning**, and **Push protection** (`Settings` → `Code security`).
   - Enable **Private vulnerability reporting** if available on your plan.
5. **Configure GitHub Secrets (Later — Phases 3–9 Only)**
   - CI checks in `.github/workflows/ci.yml` do **NOT** require production secrets.
   - Never expose real MongoDB/Cloudinary/Brevo credentials to PR-triggered CI workflows; configure deployment secrets strictly in Vercel / your Node hosting provider (or GitHub Environments with required reviewers if adding automated deploy jobs in Phase 9).
6. **Create GitHub Milestones & Project Board**
   - Create milestones matching Phases 0–9 in [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md).
   - Set up a Kanban board (`Backlog` → `Ready` → `In Progress` → `In Review` → `Done`).
7. **Keep `main` Public-Safe / Private Until Ready**
   - Keep repository visibility **Private** during active development until security review (Phase 9) clears it if you intend to open-source later.
