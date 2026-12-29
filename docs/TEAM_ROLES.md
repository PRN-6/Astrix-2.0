# Team Roles & GitHub Setup — AJ ASTRIX 2.0 · YUGANTAR 2027

Operating guide for a **three-developer engineering team**. All handles and assignments below are **placeholders** until confirmed by the team.

---

## 1. Three-Developer Role Matrix

| Role Slot                                        | Placeholder Handle         | Primary Ownership                                                                                                                                                 | Secondary / Backup Reviewer                                   |
| ------------------------------------------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Developer 1 — Tech Lead / Backend & Platform** | `@<DEV_1_GITHUB_USERNAME>` | `backend/`, MongoDB schema, Auth/RBAC, Payments, Cloudinary, Brevo queue, CI/CD, Deployment, `docs/SECURITY.md`                                                   | `shared/`, Admin API integration                              |
| **Developer 2 — Frontend & Admin UI**            | `@<DEV_2_GITHUB_USERNAME>` | `frontend/` UI architecture, routing, Zustand, `apiClient`, events/registration/payment forms, Admin Dashboard UI, `docs/DESIGN_SYSTEM.md`                        | `shared/`, Accessibility & E2E tests                          |
| **Developer 3 — Creative & 3D Experience**       | `@<DEV_3_GITHUB_USERNAME>` | `frontend/src/scenes/`, `frontend/src/sections/`, `frontend/public/models/` & `textures/`, GSAP ScrollTrigger, asset optimization, `docs/3D_DEVELOPMENT_GUIDE.md` | `DESIGN_SYSTEM.md`, responsive visual polish & WebGL fallback |

> **Bus-Factor Rule:** No critical subsystem may be understood by only one person. Pair-review every PR touching `shared/`, `auth/`, `payments/`, `uploads/`, `.github/`, or `scenes/` performance budgets.

---

## 2. How the Three Developers Work in Parallel Without Blocking

1. **Contract-First Handoffs:**
   - Before building a feature UI + API simultaneously, Developers 1 & 2 agree on the endpoint in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) and shared Zod schemas/types in `@astrix/shared` via a tiny contract PR merged to `develop`.
   - Frontend may develop UI state against typed contract interfaces locally (unit-test mocks only — **never** commit fake operational APIs claiming backend integration is live).
2. **Decoupled 3D Track:**
   - Developer 3 develops scenes under `frontend/src/scenes/` behind lazy imports and `WebGLFallback`, so Developer 2 can build `/events`, `/register`, and `/admin` in parallel without merge conflicts or GPU bottlenecks.
3. **Clear File Boundaries:**
   - Avoid parallel edits to `package-lock.json` unless coordinated; announce dependency additions in team chat before opening PRs.

---

## 3. Team Cadence (Suggested)

- **Async Check-in (daily or every 2 days):** What merged, what you're opening a PR for next, any blockers.
- **Sprint Planning / Sync (weekly, 30–45 min):** Pull P0/P1 tasks from [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) onto the GitHub Project board, verify milestone dates, confirm external dependencies (college UPI info, event rules sheet, Blender asset delivery).
- **PR Review SLA:** Aim for first review within **24 hours** so teammates stay unblocked.
- **Pre-Release Checkpoint:** Before merging `develop` → `main` for a milestone, all three devs test their surface end-to-end on staging.

---

## 4. Suggested GitHub Issue Labels

Create these labels in GitHub (`Issues` → `Labels`) for consistent triage:

- **Type:** `bug`, `enhancement`, `documentation`, `refactor`, `test`, `chore`, `security`
- **Priority:** `priority:P0`, `priority:P1`, `priority:P2`, `priority:P3`
- **Area:** `area:shared`, `area:frontend`, `area:3d`, `area:backend`, `area:payments`, `area:email`, `area:admin`, `area:devops`
- **Status:** `triage`, `blocked`, `good-first-task`, `needs-review`

---

## 5. Manual GitHub Repository Configuration Checklist

These steps require **Repository Admin** access on GitHub and cannot be completed purely through committed files:

1. **Create Remote & Push Initial Branches**
   - Create GitHub repository `<ORG_OR_OWNER>/<REPO_NAME>` (keep **Private** until ready to publish, especially before security review).
   - Push `main`, then create and push `develop` from `main`:
     ```bash
     git branch -M main
     git remote add origin https://github.com/<ORG_OR_OWNER>/<REPO_NAME>.git
     git push -u origin main
     git checkout -b develop
     git push -u origin develop
     ```
2. **Invite Collaborators & Confirm Usernames**
   - Add Developer 2 and Developer 3 with `Write` permissions (or team roles).
   - Replace `<DEV_1_GITHUB_USERNAME>`, `<DEV_2_GITHUB_USERNAME>`, `<DEV_3_GITHUB_USERNAME>` in [../.github/CODEOWNERS](../.github/CODEOWNERS) and uncomment the active lines.
   - Replace `<ORG_OR_OWNER>` / `<REPO_NAME>` in [../.github/ISSUE_TEMPLATE/config.yml](../.github/ISSUE_TEMPLATE/config.yml).
   - Replace contact placeholders in [../CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) and [SECURITY.md](./SECURITY.md).
3. **Configure Branch Protection Rules (`Settings` → `Branches` or `Rulesets`)**
   - For **`main`**:
     - Require Pull Request before merging (2 approvals recommended; dismiss stale reviews on new push).
     - Require review from Code Owners (enable **after** uncommenting real usernames in `CODEOWNERS`).
     - Require status checks to pass (select all CI jobs from `.github/workflows/ci.yml`).
     - Block force pushes and branch deletions.
     - Restrict merge methods to **Merge commit** (for `develop` → `main` releases; squash for `hotfix/*`).
   - For **`develop`**:
     - Require Pull Request before merging (minimum 1 approval; dismiss stale reviews).
     - Require status checks to pass (all CI jobs green).
     - Block force pushes and branch deletions.
     - Enable **Squash and merge** as default; check **Automatically delete head branches**.
4. **Configure Repository Security**
   - Enable **Dependabot alerts** and **Secret scanning** + **Push protection** (under `Settings` → `Code security`).
   - Enable **Private vulnerability reporting** if available on your plan.
5. **Configure GitHub Secrets (Later — Phases 3–9 Only)**
   - CI tests in `.github/workflows/ci.yml` do **NOT** require production secrets.
   - Never add real MongoDB/Cloudinary/Brevo credentials to PR-accessible CI workflows; configure deployment secrets strictly in Vercel / your Node hosting provider (and GitHub Environments with required reviewers if adding automated deploy jobs in Phase 9).
6. **Create GitHub Milestones & Project Board**
   - Create milestones matching Phases 0–9 in [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md).
   - Set up a Kanban board (`Backlog` → `Ready` → `In Progress` → `In Review` → `Done`).
7. **Set Default Base Branch (Optional)**
   - Keep `main` as default for clean README visibility, or set `develop` temporarily if all PRs target `develop` (document your choice clearly if changed).
