# Developer Onboarding Guide — AJ ASTRIX 2.0 · YUGANTAR 2027

Follow this guide from top to bottom to go from a fresh laptop to running the full monorepo locally and submitting your first Pull Request.

**Estimated time:** 15–25 minutes.

---

## 1. Understand the Project

Before installing anything, spend 10 minutes reading:

1. [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) — Brand hierarchy (`AJ ASTRIX 2.0`, `YUGANTAR`, `ASTRA`, `TATVA`), target users, and v1 scope.
2. [../AGENTS.md](../AGENTS.md) — Mandatory coding, security, database, API, and 3D performance rules.
3. [TEAM_ROLES.md](./TEAM_ROLES.md) — How the three-developer team splits ownership and coordinates PRs.

---

## 2. Understand the Architecture

This is an **npm workspaces monorepo** using native ESM (`"type": "module"`) and strict TypeScript:

- `shared/` (`@astrix/shared`) — Canonical types, enums, constants, and Zod validation schemas consumed by both apps (compiled to `dist/`).
- `frontend/` (`@astrix/frontend`) — React 19 + Vite + TypeScript + Tailwind CSS v4 + Zustand + React Router + Three.js / React Three Fiber + GSAP.
- `backend/` (`@astrix/backend`) — Express 5 + TypeScript + Mongoose 9 + Zod + Multer + Cloudinary + Brevo + Pino.

**Key rule:** The frontend **never** connects directly to MongoDB, Cloudinary secrets, or Brevo. All business rules live in `backend/`. For the full diagram and ADRs, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## 3. Install Prerequisites

| Tool        | Required Version                                                                                                                                                                        | Check Command                         |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| **Node.js** | `>= 22.22.2` (or `>= 24.15.0` / `>= 26.0.0`) — required by `vitest` & `jsdom` in `package-lock.json` (note: root `engines` currently declares `>=20.0.0`; tested locally on `v26.15.1`) | `node -v`                             |
| **npm**     | `>= 10.0.0` (ships with Node.js)                                                                                                                                                        | `npm -v` (or `npm.cmd -v` on Windows) |
| **Git**     | Latest stable                                                                                                                                                                           | `git --version`                       |
| **Editor**  | VS Code recommended (extensions: ESLint, Prettier, Tailwind CSS IntelliSense)                                                                                                           | —                                     |

Optional tools (needed only when working on specific phases):

- **Blender** (for `3D` assets — see [3D_DEVELOPMENT_GUIDE.md](./3D_DEVELOPMENT_GUIDE.md))
- Free accounts on **MongoDB Atlas**, **Cloudinary**, and **Brevo** (Phases 3–6 only; **not** required for Phase 0 local startup)

### Windows PowerShell Execution Policy Note

If PowerShell prints `running scripts is disabled on this system` when running `npm` or `npx`, you have two safe options:

1. **No policy change (works immediately):** Use `npm.cmd` and `npx.cmd` instead of `npm` and `npx`.
2. **Allow local/signed scripts for your user only (optional):**
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
   ```

---

## 4. Clone the Repository

Replace `<ORG_OR_OWNER>` and `<REPO_NAME>` with the real GitHub repository URL once created.

**Linux / macOS (Bash/Zsh):**

```bash
git clone https://github.com/<ORG_OR_OWNER>/<REPO_NAME>.git
cd <REPO_NAME>
git checkout develop
```

**Windows (PowerShell):**

```powershell
git clone https://github.com/<ORG_OR_OWNER>/<REPO_NAME>.git
Set-Location <REPO_NAME>
git checkout develop
```

_(If `develop` has not been created yet during initial setup, stay on `main` — see [TEAM_ROLES.md §5](./TEAM_ROLES.md#5-manual-github-repository-configuration-checklist).)_

---

## 5. Configure Environment Variables

Copy the safe template files to local `.env` files. **Never commit `.env` files.**

**Linux / macOS:**

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**Windows (PowerShell):**

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

For Phase 0 local development:

- Keep `frontend/.env` with `VITE_API_URL=http://localhost:5000/api`.
- You may leave `MONGODB_URI`, Cloudinary, and Brevo keys empty in `backend/.env` — the server still boots and reports exact configuration status at `/api/health`.
- When working on Phases 3–6, follow [DEPLOYMENT.md §2](./DEPLOYMENT.md#2-environment-variables-reference) for obtaining dev-only credentials (never use production credentials locally).

---

## 6. Install Dependencies

Run once from the **repository root** (do not run separate `npm install` commands inside `frontend/` or `backend/` — workspaces manage one shared lockfile):

**Linux / macOS:**

```bash
npm install
```

**Windows (PowerShell):**

```powershell
npm.cmd install
```

---

## 7. Start the Frontend & Backend

### Option A — Start Everything Together (Recommended)

Compiles `@astrix/shared` first, then starts the shared TypeScript watcher, backend API, and frontend Vite dev server together:

**Linux / macOS:**

```bash
npm run dev
```

**Windows (PowerShell):**

```powershell
npm.cmd run dev
```

### Option B — Start Services in Separate Terminals

First build `@astrix/shared` once so both workspaces resolve its exports:

**Linux / macOS:**

```bash
# Terminal 1 (shared package watch)
npm run build:shared && npm run dev:shared

# Terminal 2 (backend API)
npm run dev:backend

# Terminal 3 (frontend Vite dev server)
npm run dev:frontend
```

**Windows (PowerShell):**

```powershell
# Terminal 1 (shared package watch)
npm.cmd run build:shared; if ($LASTEXITCODE -eq 0) { npm.cmd run dev:shared }

# Terminal 2 (backend API)
npm.cmd run dev:backend

# Terminal 3 (frontend Vite dev server)
npm.cmd run dev:frontend
```

### Verify Local URLs

- **Frontend:** `http://localhost:5173`
- **Backend Health API:** `http://localhost:5000/api/health` (returns HTTP `200` with JSON status)

---

## 8. Run Tests, Linting, Type Checks & Build

Run all commands from the repository root (swap `npm` → `npm.cmd` on Windows PowerShell if needed):

```bash
# Run all workspace tests (builds @astrix/shared first)
npm test

# Run individual workspace tests
npm run test:shared
npm run test:backend
npm run test:frontend

# Type-check all workspaces
npm run typecheck

# Lint & check formatting
npm run lint
npm run format:check

# Auto-fix lint/formatting issues
npm run lint:fix
npm run format

# Production build (shared -> frontend -> backend)
npm run build
```

---

## 9. Create a Feature Branch

Follow the naming rules in [../CONTRIBUTING.md §2](../CONTRIBUTING.md#2-branch-naming-conventions):

**Linux / macOS & Windows (Git commands are identical):**

```bash
git checkout develop
git pull origin develop
git checkout -b feat/your-short-task-name
```

Make focused commits following Conventional Commits:

```bash
git status
git add <specific-files>
git commit -m "feat(events): add event detail route skeleton"
```

---

## 10. Submit a Pull Request

1. Before pushing, run local quality checks:
   ```bash
   npm run format:check
   npm run lint
   npm run typecheck
   npm run build
   npm test
   ```
   _(On Windows PowerShell with restricted script policy, use `npm.cmd`.)_
2. Push your branch:
   ```bash
   git push -u origin feat/your-short-task-name
   ```
3. Open a Pull Request on GitHub targeting **`develop`**:
   - Complete every applicable item in `.github/pull_request_template.md`.
   - Use a Conventional Commit PR title (validated automatically by CI).
   - Attach screenshots/recordings for any UI or 3D changes.
   - Request review from a teammate (see [TEAM_ROLES.md](./TEAM_ROLES.md)).
4. Wait for all CI checks to pass and address review comments, then squash-and-merge.

---

## 11. Troubleshooting Quick Reference

| Issue                                           | Fix                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `npm.ps1 cannot be loaded` on Windows           | Use `npm.cmd` / `npx.cmd`, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`                             |
| Cannot find module `@astrix/shared`             | Run `npm run build:shared` from the repository root                                                                 |
| Port `5000` or `5173` already in use            | Stop the conflicting process or change `PORT` in `backend/.env` (update `VITE_API_URL` in `frontend/.env` to match) |
| Frontend cannot reach backend API (CORS error)  | Verify `FRONTEND_URL=http://localhost:5173` (no trailing slash) in `backend/.env` and restart the backend           |
| ESLint or Prettier flags files you didn't touch | Run `npm run format` only on your changed files, or check branch sync with `develop`                                |
| `backend/.env` accidentally staged              | Run `git restore --staged backend/.env` immediately — never commit `.env` files                                     |
