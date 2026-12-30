# Frontend Development Guide — `@astrix/frontend`

Practical conventions for working in `frontend/` (React + Vite + TypeScript + Tailwind CSS + Zustand + React Router + Zod). For 3D scenes and assets, see [3D_DEVELOPMENT_GUIDE.md](./3D_DEVELOPMENT_GUIDE.md). For visual tokens, see [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

---

## 1. Key Folder Conventions

| Directory                | Purpose                   | What Belongs Here                                                               |
| ------------------------ | ------------------------- | ------------------------------------------------------------------------------- |
| `src/pages/`             | Route-level shells        | Thin composition pages combining sections, features, and lazy scenes            |
| `src/sections/`          | Narrative homepage bands  | Editorial sections (About YUGANTAR, ASTRA, TATVA, Contact, Footer)              |
| `src/scenes/`            | Three.js / R3F canvases   | Lazy-loaded 3D environments (see `3D_DEVELOPMENT_GUIDE.md`)                     |
| `src/components/`        | Shared domain-agnostic UI | Buttons, modals, form fields, `ErrorBoundary`, `WebGLFallback`, `LoadingScreen` |
| `src/features/<domain>/` | Vertical feature slices   | `events/`, `registration/`, `payment/`, `admin/` (components, hooks, helpers)   |
| `src/services/`          | HTTP API layer            | `apiClient.ts` + typed endpoint wrappers (`eventsApi.ts`, etc.)                 |
| `src/stores/`            | Client-only UI state      | Zustand stores (`appStore.ts` — nav, reduced motion, WebGL state, toasts)       |
| `src/hooks/`             | Cross-feature hooks       | e.g., `useReducedMotion`, `useWebGLSupport`, `useDebounce`                      |
| `src/utils/`             | Pure helpers              | `env.ts` (Zod-validated `VITE_*` vars), formatting helpers                      |
| `src/styles/`            | Global styles             | Tailwind entry and CSS custom properties from `DESIGN_SYSTEM.md`                |

> **Rule:** Never duplicate domain enums or validation schemas inside `frontend/src/types/`. Import them from `@astrix/shared`.

### Current Routes (Implemented)

| Route         | Page             | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`           | `HampiPage`      | (`journey` prop) Default 21-second Earth-to-Yakshagana & Bharatanatyam flight (`src/scenes/earth/`, lazy `src/scenes/yakshagana/`, `src/scenes/bharatanatyam/`, shared `src/scenes/performer/`). Zero API requests.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `/hampi`      | `HampiPage`      | Moonlit 2-stop Virupaksha riverfront view (`src/scenes/hampi/`, `src/styles/hampi.css`). Zero API requests.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `/earth`      | `OrbitPage`      | Alternate Earth-to-Yakshagana & Bharatanatyam flight interface with a keyboard-accessible timeline seek slider.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/events`     | `FestivalPage`   | Lazy-loaded single-screen (`100dvh`, footer hidden) event deck (`EventDeck.tsx`). Opens `ASTRA` (`Management`) directly at `/events` and switches via `?division=astra` (6 cards), `?division=tatva` (6 IT cards), or `?division=cultural` (7 cards) tabs (`Back` returns to `/`). Cards display `Coming Soon` previews with keyboard, swipe, arrow, and 3.2 s left-to-right auto-rotation (pauses on hover, focus, hidden tab, or `prefers-reduced-motion`; `maxVisible` is `2` for even counts and `3` for odd counts via `data-offset='-4'/'4'`). No API calls (`Warmup.tsx` remains on disk but is currently unmounted). |
| `/team`       | `FestivalPage`   | Lazy-loaded sectioned portrait-card directory (`src/pages/festival/Team.tsx` + `teamData.ts`) styled in the gold/basalt theme with vertical accent bars, monogram fallbacks (drop real photos into `frontend/public/images/team/`), confirmed `HOD` entries, and `To be announced` sections for upcoming teams.                                                                                                                                                                                                                                                                                                              |
| `/about`      | `FestivalPage`   | Lazy-loaded Yugantar story and Yakshagana/Bharatanatyam portrait switcher (`src/pages/festival/About.tsx`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `/faq`        | `FestivalPage`   | Lazy-loaded searchable participant FAQ accordion (`src/pages/festival/FAQ.tsx`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `/foundation` | `FoundationPage` | Phase 0 brand hierarchy & live `/api/health` connectivity status dashboard.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `*`           | `NotFoundPage`   | Fallback 404 route (links back to `/foundation`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

`src/App.tsx` checks `canvas.getContext('webgl2')` (WebGL 2 required for the 3D scenes), syncs `prefers-reduced-motion` into `useAppStore`, and lazy-loads `src/pages/festival/FestivalPage.tsx` (`src/styles/festival.css`) for the routes defined in `src/pages/festival/routes.ts`. `FestivalPage` renders a shared top-left `Back` link (`.fest-back-bar`) to `/` on `/team`, `/about`, and `/faq` (skipped on `/events`, which provides its own `Back` link in `.deck-topbar`) and shows **`AJ-ASTRIX 2.0`** in its footer. `HampiPage.tsx` displays the official AJIET lockup (`frontend/public/images/college-logo.webp`) and a square burger button opening a full-screen boxed navigation overlay linking directly to `/events`, `/team`, `/about`, and `/faq` (with `Register` disabled as `Coming soon`, mirrored directional open/close animations via `data-closing`, single-screen `2 × 3` grid on mobile, and gold `2.0` footer mark on `/`). On `/`, it opens with the stacked **`AJ-ASTRIX` / `2027`** title (self-hosted `Teko` WOFF2), triggers an interruptible two-step smooth auto-flight — 9.5 s from the top to the Yakshagana stage, then 4.2 s on the next downward scroll/swipe/key (after a 550 ms cooldown) to Bharatanatyam — hides the intermediate `India` and final `TAMIL NADU` / `Bharatanatyam` title captions during live 3D playback (retaining them in fallback view), reuses the golden SVG emblems from `src/components/DivisionMarks.tsx` (`TatvaLotus` on Yakshagana and `AstraEmblem` on Bharatanatyam), renders bottom-left stage CTA links (`Technical Events` → `/events?division=tatva` or `Management Events` → `/events?division=astra`, plus `Cultural Events` → `/events?division=cultural`), displays **`AJ-ASTRIX 2.0`** in the bottom-left footer readout across every chapter, centers the scroll hint on mobile (label stacked under the mouse icon on all viewports), reveals a full-height right-edge altimeter HUD once scrolling starts (`time > 0.05`) and hides it automatically once altitude hits `1 M` (`km <= 0.0015`) or at the end of the flight, and uses `LoadingScreen.tsx` to show texture and first-frame progress with a thin bar beneath a rotating Earth. All routes share cohesive CSS text entrance animations (`hampi.css`, `orbit.css`, `globals.css`) gated on `[data-ready]` and disabled under `prefers-reduced-motion`.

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

| Pitfall                                      | Correct Pattern                                                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Importing Node-only packages in `src/`       | Keep shared code browser-safe in `@astrix/shared`                                                                  |
| Leaving `console.log` debugging lines        | Remove before PR; ESLint checks apply (only the intentional boot greeting in `src/main.tsx` uses a scoped disable) |
| Hardcoding event names, fees, or dates       | Fetch from `GET /api/events` (Phase 4+)                                                                            |
| Coupling business rules inside JSX           | Extract logic to feature hooks/services or `@astrix/shared`                                                        |
| Storing auth JWT in `localStorage`           | Rely on backend HttpOnly session cookies + `GET /api/auth/me`                                                      |
| Blocking registration UI behind WebGL canvas | Render DOM routes independently of WebGL initialization                                                            |
