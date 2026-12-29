## Summary

<!-- What does this PR change and why? Link related issue(s), e.g. `Closes #12`. -->

Closes #

## Change Type

- [ ] `feat` — New feature
- [ ] `fix` — Bug fix
- [ ] `docs` — Documentation update
- [ ] `refactor` — Code restructuring (no behavior change)
- [ ] `test` — Tests added or updated
- [ ] `chore` — Tooling, CI, config, or dependencies
- [ ] `hotfix` — Urgent production fix (targets `main`)

## Affected Workspaces / Modules

- [ ] `shared/` (`@astrix/shared`)
- [ ] `frontend/` (UI / routing / state / registration / admin)
- [ ] `frontend/` (3D scenes / assets / shaders)
- [ ] `backend/` (API / models / services / queue / middleware)
- [ ] `.github/` (CI workflows / templates)
- [ ] `docs/` / root config

## How It Works & Key Decisions

<!-- Briefly explain the approach, notable trade-offs, or migrations. -->

## How to Test Locally

<!-- Exact steps/commands for a reviewer to verify this PR. -->

1.
2.
3.

## Visual Verification (Required for UI / 3D Changes)

<!-- Attach screenshots or screen recordings. Mark N/A for backend/docs-only PRs. -->

- Desktop viewport:
- Mobile viewport:
- Reduced motion / WebGL fallback (if 3D touched):

## Checklist

### Code Quality & Safety

- [ ] PR title follows Conventional Commits (`feat(scope): imperative summary`)
- [ ] Read and followed [AGENTS.md](../AGENTS.md) rules
- [ ] No `.env` files, secrets, real student PII, or payment receipts committed
- [ ] No `console.log`, unused code, or stray `dist/` build artifacts committed
- [ ] Business rules & authorization enforced server-side (never trusting client fee/role/status)

### Verification

- [ ] `npm run format:check` passes (or N/A)
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] `npm run build` passes
- [ ] `npm test` passes (new/updated tests cover this change)

### Documentation

- [ ] Relevant files in `docs/` updated (schema, API, env vars, scripts, security, or roadmap), or confirmed no doc changes needed
- [ ] Breaking changes clearly described (if any)

### 3D Performance Check (if applicable)

- [ ] Assets optimized (GLB + Draco / KTX2 as appropriate) and within budget in `docs/3D_DEVELOPMENT_GUIDE.md`
- [ ] Scene is lazy-loaded and disposes resources on unmount
- [ ] Registration / content remains usable without WebGL
