# Frontend Development Guide — `@astrix/frontend`

Practical conventions for working in `frontend/` (React + Vite + TypeScript + Tailwind CSS + Zustand + React Router + Zod). For 3D scenes and assets, see [3D_DEVELOPMENT_GUIDE.md](./3D_DEVELOPMENT_GUIDE.md). For visual tokens, see [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

---

## 1. Key Folder Conventions

| Directory                | Purpose                   | What Belongs Here                                                             |
| ------------------------ | ------------------------- | ----------------------------------------------------------------------------- |
| `src/pages/`             | Route-level shells        | Thin composition pages combining sections, features, and lazy scenes          |
| `src/sections/`          | Narrative homepage bands  | Editorial sections (About YUGANTAR, ASTRA, TATVA, Contact, Footer)            |
| `src/scenes/`            | Three.js / R3F canvases   | Lazy-loaded 3D environments (see `3D_DEVELOPMENT_GUIDE.md`)                   |
| `src/components/`        | Shared domain-agnostic UI | Buttons, modals, form fields, `ErrorBoundary`, `WebGLFallback`, loaders       |
| `src/features/<domain>/` | Vertical feature slices   | `events/`, `registration/`, `payment/`, `admin/` (components, hooks, helpers) |
| `src/services/`          | HTTP API layer            | `apiClient.ts` + typed endpoint wrappers (`eventsApi.ts`, etc.)               |
| `src/stores/`            | Client-only UI state      | Zustand stores (`appStore.ts` — nav, reduced motion, WebGL state, toasts)     |
| `src/hooks/`             | Cross-feature hooks       | e.g., `useReducedMotion`, `useWebGLSupport`, `useDebounce`                    |
| `src/utils/`             | Pure helpers              | `env.ts` (Zod-validated `VITE_*` vars), formatting helpers                    |
| `src/styles/`            | Global styles             | Tailwind entry and CSS custom properties from `DESIGN_SYSTEM.md`              |

> **Rule:** Never duplicate domain enums or validation schemas inside `frontend/src/types/`. Import them from `@astrix/shared`.

### Current Routes (Implemented)

| Route         | Page             | Notes                                                                                                                          |
| ------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `/`           | `OrbitPage`      | Standalone lazy-loaded WebGL 2 Earth flight experience (`src/scenes/earth/`, `src/styles/orbit.css`). Makes zero API requests. |
| `/foundation` | `FoundationPage` | Phase 0 brand hierarchy & live `/api/health` connectivity status dashboard.                                                    |
| `*`           | `NotFoundPage`   | Fallback 404 route.                                                                                                            |

`src/App.tsx` checks `canvas.getContext('webgl2')` (WebGL 2 required for the Earth shader) and syncs `prefers-reduced-motion` into `useAppStore`.

### Current Routes (Implemented)

| Route         | Page             | Notes                                                                                                                                      |
| ------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`           | `OrbitPage`      | Standalone lazy-loaded WebGL 2 Earth flight experience (`src/scenes/earth/`, `src/styles/orbit.css`). Makes zero API requests.             |
| `/foundation` | `FoundationPage` | Phase 0 brand hierarchy & live `/api/health` connectivity status dashboard.                                                                |
| `*`           | `NotFoundPage`   | Fallback 404 route.                                                                                                                        |

`src/App.tsx` checks `canvas.getContext('webgl2')` (WebGL 2 required for the Earth shader) and syncs `prefers-reduced-motion` into `useAppStore`.

---

## 2. State Management Boundary

Keep state in the simplest layer that fits:

- **Local component state (`useState` / `useReducer`):** Form inputs, accordion toggles, temporary dialog state.
- **Zustand (`src/stores/`):** Cross-page UI state only (reduced-motion preference, WebGL capability/fallback flag, mobile menu open state, authenticated admin UI shell state derived from `/api/auth/me`).
- **Server state (`src/services/` + feature hooks):** Events, registrations, payments, analytics, audit logs. Always display loading, empty, and error states cleanly — never invent mock fallback arrays on network errors.

---

## 3. Calling the Backend API

1. Always route HTTP requests through `src/services/apiClient.ts` (never scatter raw `fetch('http://localhost:5000/...')` calls).
2. Read the base URL exclusively from validated `env.VITE_API_URL` (`src/utils/env.ts`).
3. Include `credentials: 'include'` on requests so HttpOnly session cookies work in cross-origin deployments.
4. For state-changing admin requests (Phase 3+), attach the CSRF header specified in [SECURITY.md](./SECURITY.md).
5. Unwrap standard API envelopes (`{ success: true, data, meta }` / `{ success: false, error }`) in one place and throw typed errors so UI forms can render field-level messages reliably.
6. Support `AbortController` cancellation on route-change fetches to avoid stale state updates.

---

## 4. Forms & Validation

- Reuse Zod schemas from `@astrix/shared` for instant UX feedback (USN normalization hints, email syntax, team size bounds).
- Treat client validation as **UX only** — always handle server-side `400`/`409`/`422` validation errors (e.g., duplicate USN, event full, registration closed).
- Never calculate authoritative payment amounts or mutate payment verification statuses client-side. Display values returned by the server.
- For receipt uploads (Phase 5):
  - Show accepted file types and max size clearly before selection.
  - Provide client-side preview safely (revoke `URL.createObjectURL` on cleanup).
  - Never send receipts directly to Cloudinary from the browser; POST `FormData` to the backend endpoint.

---

## 5. Routing & Code Splitting

- Wrap heavy routes — especially **3D scenes** and **`/admin/*`** — with `React.lazy()` and `<Suspense>` so a student registering on a slow mobile connection does not download Three.js or admin chart bundles unnecessarily.
- Always guard `Canvas` subtrees with `ErrorBoundary` and `WebGLFallback`.
- Keep public route URLs stable and shareable (e.g., `/events`, `/events/:slug`, `/register/:slug`, `/status`).

---

## 6. Styling & Accessibility

- Use design tokens defined in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) via CSS custom properties and Tailwind utility classes.
- Avoid arbitrary inline hex colors scattered across components.
- Accessibility baseline:
  - Semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, proper heading hierarchy).
  - Visible keyboard focus rings (`focus-visible:`).
  - Explicit `<label htmlFor>` associations and `aria-describedby` for form error messages.
  - Respect `prefers-reduced-motion: reduce` for GSAP and CSS transitions as well as 3D scenes.
  - Minimum contrast ratio `4.5:1` for body text and `3:1` for large text / interactive boundaries.

---

## 7. Environment Variable Safety

- Frontend environment variables MUST start with `VITE_`.
- Everything in `VITE_*` is compiled into public browser JavaScript and visible to anyone.
- **Allowed:** `VITE_API_URL` (and future non-secret flags/analytics IDs if approved).
- **Strictly Forbidden:** MongoDB URIs, Cloudinary API keys/secrets, Brevo keys, session secrets, admin credentials.

---

## 8. Testing Frontend Code

- Framework: **Vitest + jsdom + React Testing Library**.
- Test behavior as a user interacts with it (`getByRole`, `getByLabelText`, `findByText`) rather than implementation details or internal Zustand internals.
- Stub `apiClient` or `fetch` with deterministic fixtures — never hit live backend/cloud services in unit tests.
- Every interactive flow must cover: loading state, success state, API error state, and empty/fallback state.
- For Playwright/E2E journeys (scheduled in Phase 8), verify core registration works even when WebGL is blocked.

---

## 9. Common Frontend Pitfalls

| Pitfall                                      | Correct Pattern                                               |
| -------------------------------------------- | ------------------------------------------------------------- |
| Importing Node-only packages in `src/`       | Keep shared code browser-safe in `@astrix/shared`             |
| Leaving `console.log` debugging lines        | Remove before PR; ESLint checks apply                         |
| Hardcoding event names, fees, or dates       | Fetch from `GET /api/events` (Phase 4+)                       |
| Coupling business rules inside JSX           | Extract logic to feature hooks/services or `@astrix/shared`   |
| Storing auth JWT in `localStorage`           | Rely on backend HttpOnly session cookies + `GET /api/auth/me` |
| Blocking registration UI behind WebGL canvas | Render DOM routes independently of WebGL initialization       |
