# Contributing to AJ ASTRIX 2.0 — YUGANTAR 2027

Welcome to the three-developer engineering team for **AJ ASTRIX 2.0 (YUGANTAR 2027)**.
Before writing code, read [AGENTS.md](./AGENTS.md) and [docs/ONBOARDING.md](./docs/ONBOARDING.md).

This document is the single source of truth for **branching, commits, pull requests, reviews, testing, and merging**. Architecture, coding conventions, and security rules live in [AGENTS.md](./AGENTS.md) and `docs/`.

---

## 1. Branch Strategy

We use a two-long-lived-branch model to keep deployments predictable while allowing three developers to integrate continuously:

| Branch    | Purpose                                          | Direct Pushes                       | Deploys / Status            |
| --------- | ------------------------------------------------ | ----------------------------------- | --------------------------- |
| `main`    | Stable, demo-ready, production-candidate code    | **Blocked** (PR + CI + review only) | Production / release target |
| `develop` | Shared integration branch for completed features | **Blocked** (PR + CI + review only) | Staging / team integration  |

> **Note:** During initial setup, if `develop` has not yet been created on GitHub, the repository maintainer creates it from `main` (see manual GitHub setup checklist in [docs/TEAM_ROLES.md](./docs/TEAM_ROLES.md)). All day-to-day feature PRs target `develop`. Release PRs merge `develop` → `main`.

---

## 2. Branch Naming Conventions

Always branch from an up-to-date `develop` (or `main` strictly for urgent `hotfix/*` fixes):

```text
<type>/<short-kebab-description>
```

Allowed prefixes:

- `feat/<scope>` — New functionality (e.g., `feat/events-api`, `feat/hero-gopuram-scene`)
- `fix/<scope>` — Bug fixes (e.g., `fix/duplicate-usn-race`, `fix/mobile-nav-overflow`)
- `docs/<scope>` — Documentation-only changes (e.g., `docs/onboarding-windows`)
- `refactor/<scope>` — Internal restructuring without behavior change (e.g., `refactor/api-client-errors`)
- `test/<scope>` — Adding or fixing tests (e.g., `test/payment-state-machine`)
- `chore/<scope>` — Build, tooling, CI, dependencies (e.g., `chore/ci-cache-tuning`)
- `hotfix/<scope>` — Critical fix branched from `main` and cherry-picked/merged back to `develop`

Optional issue prefix is encouraged when tracking on GitHub Issues:

```text
feat/42-event-detail-page
fix/57-receipt-mime-check
```

---

## 3. Commit Message Conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<optional-scope>): <imperative summary in lowercase>
```

Rules:

- Keep the subject line **≤ 72 characters**, no trailing period.
- Use imperative mood: `add`, `fix`, `update`, `remove`, `refactor` (not `added`, `fixed`).
- Use clear scopes matching workspace/domain names: `shared`, `frontend`, `backend`, `3d`, `auth`, `events`, `registrations`, `payments`, `uploads`, `email`, `admin`, `ci`, `docs`, `deps`.
- Add a commit body when a change introduces non-obvious trade-offs, migrations, or breaking changes (`BREAKING CHANGE: ...`).

Examples:

```text
feat(events): add published event listing endpoint
fix(payments): enforce atomic pending-to-verified transition
feat(3d): lazy-load temple gateway scene with webgl fallback
docs(onboarding): clarify powershell npm.cmd usage
chore(ci): cache npm dependencies in github actions
```

---

## 4. Before You Open a Pull Request

Run these local checks from the repository root (on Windows PowerShell with restricted execution policy, use `npm.cmd`):

1. Sync with `develop` (`git fetch origin` and rebase or merge `origin/develop`).
2. Inspect `git status` and `git diff` — ensure **no `.env` files, payment receipts, `dist/` outputs, secrets, or stray debug logs** are staged.
3. Run repository checks matching CI:
   - Lint (`npm run lint`)
   - Formatting (`npm run format:check`)
   - Type checking (`npm run typecheck`)
   - Build (`npm run build`)
   - Tests (`npm test`)
4. Update the relevant file in `docs/` if your change modifies schemas, endpoints, env vars, architecture, or scripts (see [AGENTS.md §13](./AGENTS.md#13-documentation-requirements)).

---

## 5. Pull Request Requirements

- Use the provided [PR template](./.github/pull_request_template.md) and complete every applicable section.
- Target **`develop`** for normal work; target **`main`** only for release PRs or `hotfix/*` PRs.
- Keep PRs focused and reviewable (aim for **< 400 net changed lines**, excluding generated lockfiles/assets). Split large features into stacked or sequential PRs.
- Link related GitHub Issue(s) using `Closes #<number>` when the PR completes them.
- Attach **screenshots or short screen recordings** for UI or 3D visual changes (include mobile viewport and WebGL-fallback state when relevant).
- **Draft PRs:** Open early as Draft when you want architectural feedback before finishing implementation.
- **No self-merging** without approval on protected branches.

---

## 6. Code Review Requirements

- **Minimum approvals:** At least **1 approving review** from another team member before merging into `develop`; **2 approvals** (or 1 approval + Tech Lead sign-off) recommended for releases into `main`.
- **Code ownership:** Changes touching security-critical paths (auth, payments, uploads, RBAC, `.github/`, `shared/`) require review from the designated owner once usernames are populated in [`.github/CODEOWNERS`](./.github/CODEOWNERS).
- **Reviewer expectations:**
  - Verify server-side authority (fees, team bounds, RBAC, status transitions).
  - Verify no secrets, public receipt URLs, or unvalidated `req.query`/`req.body` inputs slip in.
  - Check performance impacts for 3D code (asset sizes, draw calls, disposal, lazy loading).
  - Distinguish blocking feedback (`blocking:` / request changes) from optional polish (`nit:`).
  - Respond to reviews within **24 hours** during active sprints.
- **Author expectations:** Resolve every conversation thread (fix or reply with rationale). Re-request review after pushing requested changes.

---

## 7. Testing Requirements

Every PR changing runtime behavior must include or update automated tests:

| Change Area                         | Minimum Required Testing                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `shared/` schemas or helpers        | Vitest unit tests covering valid, normalized, and boundary/invalid inputs                                          |
| `backend/` business logic or routes | Unit tests + Supertest integration tests (happy path, validation failure, auth/RBAC, conflict/edge cases)          |
| `backend/` uploads, payments, email | Magic-byte/size rejection, invalid state transitions, retry/idempotency tests (using mocks, never live creds)      |
| `frontend/` UI components / flows   | Testing Library component tests including error and loading states; WebGL fallback where applicable                |
| `frontend/` 3D scenes               | Manual visual check on desktop + mobile viewport (plus reduced motion & WebGL disabled fallback), documented in PR |
| `docs/` only                        | Verify all relative Markdown links resolve and commands match `package.json` scripts                               |

Never commit real student USNs, personal emails, phone numbers, UPI receipts, or production credentials in test fixtures.

---

## 8. Merge Strategy

| Merge Direction                     | Strategy                                                           | Why                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Feature/fix/docs branch → `develop` | **Squash and merge**                                               | Keeps `develop` history clean (one atomic Conventional Commit per PR). PR title MUST follow Conventional Commits. |
| `develop` → `main` (release)        | **Create a merge commit** (or fast-forward tag)                    | Preserves release history and makes hotfix back-porting and release notes straightforward.                        |
| `hotfix/*` → `main`                 | **Squash and merge**, then cherry-pick or merge `main` → `develop` | Urgent fix lands cleanly in production and stays synchronized with `develop`.                                     |

After merging, delete the remote feature branch (enable **Automatically delete head branches** in GitHub repo settings).

---

## 9. Reporting Issues & Questions

- Bug report → `.github/ISSUE_TEMPLATE/bug_report.yml`
- Feature request → `.github/ISSUE_TEMPLATE/feature_request.yml`
- Documentation gap → `.github/ISSUE_TEMPLATE/documentation.yml`
- **Security vulnerabilities:** Do **NOT** open a public issue. Report privately to the project lead / faculty coordinator (see [docs/SECURITY.md](./docs/SECURITY.md)).
