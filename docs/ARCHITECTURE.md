# System Architecture — AJ ASTRIX 2.0 · YUGANTAR 2027

## 1. System Overview

AJ ASTRIX 2.0 (YUGANTAR 2027) is built as a modular client-server monorepo with a strict trust boundary between the public browser client and the authoritative backend API.

> **Status:** The Phase 0 foundation includes the frontend shell, an Earth-to-Yakshagana and Bharatanatyam flight at `/` and `/earth`, the riverfront view at `/hampi`, and the `GET /api/health` endpoint. The health dashboard remains available at `/foundation`. Both scenes run independently of the backend.

```mermaid
flowchart TB
    Users["Students / Visitors / Admins"]
    Frontend["React + Vite + Three.js Frontend\n(Vercel — planned Phases 1–2, 4–8)"]
    API["Express 5 REST API\n(Node.js Host — Helmet, CORS, Rate Limit, Auth/RBAC, Zod, Pino)"]
    Mongo[("MongoDB Atlas\n(Data, Email Queue, Audit Logs)")]
    Cloudinary[("Cloudinary\n(Private Authenticated Receipts)")]
    Brevo["Brevo API\n(Transactional & Bulk Email)"]

    Users -->|HTTPS| Frontend
    Frontend -->|HTTPS REST + HttpOnly Cookies| API
    API -->|Mongoose| Mongo
    API -->|Server-Side Upload & Signed URLs| Cloudinary
    API -->|Background Worker| Brevo
```

**Core trust invariant:** The frontend never connects directly to MongoDB, Cloudinary secrets, or Brevo. All business rules (pricing, capacity, duplicates, team constraints, RBAC, and payment status transitions) live exclusively in the backend.

### Directory Structure Adjustments (vs. Generic Starter Template)

The repository uses a slightly refined layout for better domain cohesion and zero unused folders:

- **Backend:** Domain code lives under `backend/src/modules/<domain>/` (`routes`, `validation`, `controller`, `service`) instead of global `controllers/` folders, keeping related code together across a 3-developer team. Middleware uses singular `backend/src/middleware/`.
- **Frontend:** Uses `scenes/` (lazy-loaded Three.js/R3F), `sections/` (editorial narrative bands), `services/` (typed HTTP clients instead of generic `lib/`), `utils/` (pure helpers & env validation), and `public/{models,textures,images,fonts}/` for static/3D assets. Empty `layouts/`, `routes/`, and `assets/` directories are deferred until Phase 1/2 actually introduces files for them.

## 2. Monorepo Workspace Layout

The repository uses **npm workspaces** with native ESM (`"type": "module"`):

- **`@astrix/shared` (`shared/`)** — Single source of truth for canonical TypeScript enums/interfaces, shared Zod schemas, API response envelopes, and domain constants (brand names, upload limits, allowed MIME types). Compiled to `dist/` with declaration files (`.d.ts`) so both Node (`backend`) and Vite (`frontend`) consume standard ESM exports cleanly.
- **`@astrix/frontend` (`frontend/`)** — React + Vite SPA combining Three.js / React Three Fiber scenes (lazy-loaded in Phase 2) with standard accessible HTML routes for discovery, registration, payment submission, and admin management.
- **`@astrix/backend` (`backend/`)** — Modular Express API structured by domain (`auth`, `users`, `events`, `registrations`, `payments`, `uploads`, `email`, `admin`), backed by Mongoose, a replaceable email job queue abstraction, and background worker processing.

## 3. Frontend Architecture

- **Routing & Code Splitting:** React Router handles public pages, event details, registration flows, and `/admin/*`. Heavy 3D scenes (`src/scenes/`) and the admin dashboard bundle will be dynamically imported via `React.lazy` so initial page loads stay fast and registration works without downloading 3D assets.
- **3D Rendering Isolation:** Canvas rendering sits behind an `ErrorBoundary` and WebGL capability/context-loss detection (`WebGLFallback.tsx`). All user-facing forms, navigation, and event listings render in semantic HTML DOM layers.
- **State Separation:**
  - Client/UI state (reduced-motion preference, WebGL fallback state, modal/nav state) → **Zustand** (`src/stores/`).
  - Server/API data → typed fetch service (`src/services/apiClient.ts`) and feature-level hooks (`src/features/*`).

### Hampi environment

At `/hampi`, `frontend/src/pages/HampiPage.tsx` lazy-loads `frontend/src/scenes/hampi/HampiScene.tsx`. Both camera positions focus on one landmark, the Virupaksha gateway at night. The first looks across the Tungabhadra and the second moves closer. The composition uses artistic proportions.

Only `/hampi` uses `landscape.ts`. The valley and gateway in `valley.ts` and `temples.ts` share instanced meshes from `Masonry.ts`. The shader in `lampLight.glsl` lights the stonework and `lamps.ts` adds flickering points along the steps. The moon, sky and river reflections come from `light.ts`. On the direct route, `tour.ts` controls the reversible camera path and adjusts framing for narrow screens. Rendering pauses in hidden tabs. Reduced motion turns off ambient movement and easing. If WebGL or asset loading fails, the same navigation provides written descriptions.

Textures under `frontend/public/textures/hampi` are resized CC0 assets from Poly Haven. The scene combines [Industrial Sunset Pure Sky](https://polyhaven.com/a/industrial_sunset_puresky), [Old Sandstone 02](https://polyhaven.com/a/old_sandstone_02), [Stone Floor](https://polyhaven.com/a/stone_floor), [Cliff Side](https://polyhaven.com/a/cliff_side), [Rocky Terrain](https://polyhaven.com/a/rocky_terrain) and [Sandstone Blocks 05](https://polyhaven.com/a/sandstone_blocks_05). The separate `output/hampi/Hampi.glb` snapshot contains grouped geometry, embedded materials, a static water plane and four cameras for editing. Changes to this file do not update the website.

To check the tour, run `npm run dev:frontend` and open `/hampi`. Scroll both ways, select a stop in Locations, use the left and right arrows, drag sideways and double-click to recenter. Check portrait framing and reload with WebGL disabled. Run `npm run test:frontend` for route, fallback and camera tests.

### Loading the 3D scenes

`components/LoadingEarth.tsx` draws a small rotating Earth above a progress bar. `components/globeProjection.ts` maps the existing land texture onto a sphere without opening a second WebGL context. The globe pauses in hidden tabs and stays still for reduced motion. Each required scene texture counts as one step. The first rendered frame completes the bar and dismisses the loader. Assistive technology receives the current percentage and loading step. Regional detail and the two dancers still load progressively. Check with a cold cache on a narrow and wide screen, then verify that the overlay fades away and the scene accepts scroll input.

### Earth to Yakshagana and Bharatanatyam

`frontend/src/pages/HampiPage.tsx` uses `scenes/earth/EarthScene.tsx` for the home page and displays the official college logo (`frontend/public/images/college-logo.webp`, 494 × 118 transparent WebP) alongside a single square burger menu button in the header (removing the old text button, fullscreen toggle, and bottom-right tour controls on `/`; `/hampi` retains its ground-tour controls). Clicking the burger button opens a full-screen navigation overlay (`dialog.site-menu`) with rectangular boxes linking directly to `/events`, `/team`, `/about`, and `/faq` (with `Register` disabled as `Coming soon` until registration APIs ship), directional open **and close** slide animations (`Events`/`Team`/`FAQ` left, `About`/`Register` right; `420ms` `data-closing` exit on `×`, `Escape`, or navigation; disabled under `prefers-reduced-motion`), a single-screen non-scrolling `2 × 3` layout on mobile, and a footer showing **`2.0`** on `/` (or `Fly from Earth` on `/hampi`). Text across `/`, `/hampi`, `/earth`, and `/foundation` uses cohesive CSS entrance choreography (`cubic-bezier(0.22, 1, 0.36, 1)` in `hampi.css`, `orbit.css`, and `globals.css`) gated on `[data-ready]` so reveals play after the loader dismisses, with full `prefers-reduced-motion` opt-out. The opening frame displays the stacked **`AJ-ASTRIX` / `2027`** lockup (self-hosted SIL OFL `Teko` variable WOFF2 at `frontend/public/fonts/teko-latin.woff2`, ~15 KB, preloaded in `frontend/index.html`) without an eyebrow label. Once loaded, an interruptible two-step smooth auto-flight handles downward scroll, upward swipe, or `ArrowDown`/`PageDown`/`Space`: 9.5 seconds from the top (`scrollY <= 8%`) to the Yakshagana stage, then 4.2 seconds from the Yakshagana stop (`±6%` of `firstStage / endTime`, after a 550 ms landing cooldown) to Bharatanatyam (interruptible by scrolling up or using chapter controls; disabled under `prefers-reduced-motion`). The intermediate `SOUTH ASIA` / `India` overlay caption is hidden during the live 3D flight while staying accessible in the menu and fallback view. The first performance replaces `Yakshagana` with an inline golden SVG **`TATVA`** lotus emblem, wordmark, and **`EXPLORE • EXPRESS • EVOLVE`** tagline (`src/components/DivisionMarks.tsx`; upper-right on desktop and portrait/mobile) plus bottom-left stage CTA buttons (`Technical Events` → `/events?division=tatva` and `Cultural Events` → `/events?division=cultural`). On mobile/tablet widths, the scroll hint stays centered at the bottom middle on `/`, with `SCROLL TO EXPLORE` / `SCROLL BACK UP` stacked underneath the mouse icon on all viewports. The bottom-left footer readout displays **`AJ-ASTRIX 2.0`** across every chapter on `/` (and in the `FestivalPage` footer). A full-height right-edge altimeter HUD (`KM`/`M` readout, live coordinates from `flight.ts`, and 41-tick vertical ruler) stays hidden until scrolling begins (`time > 0.05`), hides automatically once altitude reaches `1 M` (`km <= 0.0015`) or at the end of the flight, and updates DOM refs directly with zero React re-renders. The final Bharatanatyam chapter hides the `TAMIL NADU` / `Bharatanatyam` title caption during live 3D playback (retained in the fallback view), renders the bottom-left CTA buttons (`Management Events` → `/events?division=astra` and `Cultural Events` → `/events?division=cultural`), and displays the inline golden SVG **`ASTRA`** emblem, wordmark, and **`DREAM • COMPETE • CONQUER`** tagline (`src/components/DivisionMarks.tsx`; right side on desktop, upper-right on portrait/mobile). Both `/`, `/hampi`, and `/earth` wrap scene loading in `components/LoadingScreen.tsx`, reporting real texture progress (`0/3` global maps on Earth, `0/11` textures on Hampi) with a 12-second slow-connection announcement for screen readers and immediate bypass on WebGL failure. Lazy-loaded HTML festival pages (`/events` single-screen auto-rotating `EventDeck` with 6 Management, 6 IT/Technical, and 7 Cultural `Coming Soon` cards, `/team` portrait-card directory, `/about`, and `/faq`) run independently of WebGL and the backend API under `src/pages/festival/`. The alternate `/earth` interface in `OrbitPage.tsx` adds a timeline slider. Both use the same reversible 21-second scroll timeline. `flight.ts` handles the first ten seconds, from the orbital sunrise through India's night lights and into blue cloud. `journey.ts` controls the transition and straight descent. It limits travel speed and eases the camera toward that position in small time steps so the lens slows before reversing. Reduced motion maps the scroll position directly and disables idle movement. Rendering pauses in hidden tabs.

Once scrolling begins, the renderer imports the Yakshagana stage and warms up its materials behind the planet. It holds at full cloud cover if the assets are still loading. From 5.6 to 10 seconds, `cloudPath.ts` drives a reversible descent through the volume in `cloudBank.frag`. The shader integrates density, light and transmission along each ray using a seeded 3D noise texture. `cloudBank.ts` caps the resolution and uses 32 samples on compact displays or 44 on larger ones. Sustained slow frames reduce the resolution of the cloud volume independently of the character and globe. While the camera is stationary the volume refreshes at most 20 times per second for wind motion.

`planet.frag` filters the resulting light and opacity and adds fine strands of moisture at three depths. Full mist at eight seconds hides the change from the globe to the overhead drone camera. Gaps in the lower clouds expose a live performance through the same canvas. Both the volume and planet passes stop at ten seconds. Scrolling back uses the same camera path and cached scene.

Seconds ten through fifteen follow a straight approach in `journey.ts`. The camera descends from the clouds over the fire ring to frame the performer at water level. Scrolling controls the camera in both directions. The dance continues when scrolling stops unless reduced motion is enabled.

`scenes/yakshagana/stage.ts` loads the supplied reference photograph from `public/images/yakshagana.png`. The mesh sections in `costume.ts` sample specific areas of that photograph for the crown, costume, hands and face. The UV coordinates depend on this image. `rig.ts` interpolates the garment outlines, `hands.ts` builds separate curved fingers around each palm, and `foot.ts` models the arch and toes with a dedicated skin shader, nail highlights and shading beneath the ankle bells. Both performers use `scenes/performer/face.ts` for facial depth and `light.glsl` for blinks, skin shading and metal highlights. `dance.ts` animates the joints and solves knee positions from the hips and ankles. `skirt.ts` draws two fabric layers in one mesh. `silk.vert` lifts the pleats with each knee and delays the motion of the hem by sampling an earlier pose. `silk.frag` shades the brocade, lining and gold thread. The embroidered trouser trim follows the moving knee folds and a red band spans the joint. `ornaments.ts` groups the crown finials, ruby settings, gold trim, cuffs and ankle bells by joint for instanced rendering. A second camera reflects the moving performer and flames in the pool. `pool.frag` distorts the reflection with surface waves and wakes timed to the steps. `flame.frag` and `smoke.frag` combine animated noise with details from the same photograph.

Automatic travel ends at Yakshagana at 15 seconds. Further scrolling keeps the camera and foot positions centered. The two performers approach a shared gesture before the handoff. `journey.ts` controls the pose blend, heat and transfer in both directions. `scenes/bharatanatyam/ignition.ts` applies fire directly to each dancer's materials, including the skinned mesh, silk pleats and instanced jewellery. `spread.ts` bakes a shared texture of ignition times for the skirt, sash, sleeves and crown. The shader distorts the patch boundaries along the fabric and samples burning areas below each point to form rising flame tips. Scroll position determines the reveal, while the clock keeps the flames moving when paused. Both rigs and the reflection use the same projected coordinates, with a wider overlap at the wrists. The crown stays at full scale throughout. To check the effect, scroll slowly between the two performances, pause at the wrists and reverse direction. The glow should remain on the figures. The water reflects the performers. The background fire, smoke and sparks remain independent of the transition.

The Tamil Nadu scene uses the supplied 712 × 772 water photograph at `public/images/bharatanatyam.png`. The renderer loads the photograph and `scenes/bharatanatyam/dancer.ts` during the approach to Yakshagana. The 2.5D rig in `anatomy.ts` uses shallow skinned surfaces facing the stage camera. A continuous mesh from the jasmine through the face, neck and waist prevents gaps during head tilts. `limbs.ts` blends the elbows, wrists, fingers and ankles. The folded sleeve samples cloth from beneath the wrist so the bangles follow the forearm alone. Both soles compensate for hip movement. The separate pleated surface in `fan.ts` retains the photographed gold border and trails the weight shift. Both performers share the water, camera and reflection pass. `stage.ts` tracks ankle positions for contact shadows in `pool.frag`.

Check the lifted knee and supporting foot on both sides of the Yakshagana step. Scroll through the change, then watch the full 7.4-second Bharatanatyam phrase. Check the jaw and collar through the head tilt, the folded arm as it lifts, the fingers, the hem above the ankle bells and both feet at the waterline. The mesh connectivity, pose loop, hem and foot contact checks live in `scenes/bharatanatyam/dancer.test.ts`.

The Three.js fragment shader in `planet.frag` traces perspective rays against a sphere and an elevated cloud shell. It approximates atmospheric scattering, ocean reflection, cloud shadows and lens flare in one pass. The maps in `frontend/public/textures/orbit` supply surface data. Narrow displays and GPUs with smaller texture limits use reduced-resolution variants.

- Night emission uses [NASA Earth Observatory Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) with a contrast-adjusted light mask.
- After the first frame, the scene loads NASA GIBS [Blue Marble shaded relief and bathymetry](https://gibs.earthdata.nasa.gov/twms/epsg4326/all/BlueMarble_ShadedRelief_Bathymetry/) for 59–99° E and 0–40° N, plus regional VIIRS Black Marble lights. The camera turns toward India and aims at coastal Karnataka near 12.87° N, 74.88° E.
- The daytime surface and clouds use resized [Solar System Scope textures](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The shader adjusts color and combines cloud samples at several scales.

Run `npm run build:shared`, `npm run test:frontend` and `npm run dev:frontend`. Check the opening at 7,800 km, India at five seconds, the cloud passage at eight seconds, the fire ring at ten seconds and the full dancer at fifteen seconds. Pause and watch both feet stamp the water. At 18 seconds check that the burn stays on the figure and the camera remains fixed. Check that Bharatanatyam appears at the same waterline by 21 seconds. Scroll back to TATVA. Reverse and seek with the timeline. Check portrait layout, reduced motion and the retry message when WebGL 2 is unavailable.

## 4. Backend Modular Architecture

Each module under `backend/src/modules/<domain>/` follows a clear separation of concerns:

1. **Routes:** HTTP verbs, path params, auth/RBAC middleware, rate limiters, upload middleware.
2. **Validation:** Zod schemas verifying `body`, `params`, and `query` strictly before execution.
3. **Controller:** Thin adapter translating validated input into service calls and formatting standard HTTP responses.
4. **Service:** Pure business logic, database queries/transactions, state transition guards, audit logging, and enqueueing background jobs.
5. **Models (`src/models/`):** Mongoose schemas, compound unique indexes, and lean projection rules.
6. **External Services (`src/services/`):** Cloudinary adapter and Brevo email adapter, isolated behind interfaces for deterministic unit testing.
7. **Queue & Workers (`src/queues/`, `src/workers/`):** Replaceable `JobQueue` interface with a MongoDB-backed implementation initially, keeping HTTP API latency decoupled from email provider availability.

### Request Lifecycle Pipeline

1. Request enters Express app (`createApp()` in `src/app.ts`).
2. `pino-http` attaches correlation/request ID and structured logging (with secret redaction).
3. `helmet` applies hardened HTTP security headers.
4. `cors` validates `Origin` against strict allowlist with `credentials: true`.
5. Baseline `express-rate-limit` throttles abusive traffic (stricter per-route limiters added in Phases 3–6).
6. `express.json({ limit })` and `cookie-parser` parse bounded payloads and cookies.
7. Domain router executes validation, auth/RBAC, controller, and service logic.
8. Unmatched routes hit `notFound.ts`; thrown errors hit centralized `errorHandler.ts`.

## 5. Manual Payment Verification Flow

```text
Student selects event
  -> Backend validates window, eligibility, team bounds, capacity
  -> Backend computes authoritative fee from Event document
  -> Registration created (status: AWAITING_PAYMENT)
  -> Student sees official payment instructions (UPI / bank)
  -> Student submits receipt image (multipart/form-data)
  -> Backend validates size, MIME type, and magic bytes (Multer memory buffer)
  -> Backend uploads to Cloudinary as authenticated/private asset
  -> Payment record created/updated (status: PENDING) + Receipt metadata saved
  -> Transactional email job queued ("Payment Receipt Received")
  -> Admin views receipt via short-lived signed Cloudinary URL
  -> Admin approves (VERIFIED) or rejects (REJECTED + reason)
  -> Atomic update + immutable AuditLog entry + email job queued
```

## 6. Architecture Decision Records (ADRs)

| ID      | Decision                                                                   | Trade-off                                                                                                     | Rationale / Recommendation                                                                                                                                                                                                                                                                                 |
| ------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ADR-001 | **npm workspaces** instead of pnpm/Turborepo                               | Fewer caching/task-graph optimizations than Turborepo/pnpm                                                    | Ships with Node.js (zero extra global installs), keeps Phase 0 simple, single lockfile, native support on Vercel & Node hosts. Revisit only if CI build times become slow.                                                                                                                                 |
| ADR-002 | **Compiled `@astrix/shared` ESM (`dist/`)** with NodeNext `.js` imports    | Requires building `shared` before `frontend`/`backend` typecheck/build (`npm run dev` handles this via watch) | Eliminates ESM/CJS runtime friction on Node 26 and Vite without complex bundler hacks in production Node execution.                                                                                                                                                                                        |
| ADR-003 | **MongoDB-backed Email Queue** (behind replaceable interface)              | Less throughput/features than Redis + BullMQ                                                                  | Zero extra infrastructure/hosting cost initially while providing atomic job claiming, retries, backoff, idempotency keys, and delivery logs. Swap to BullMQ later if fest scale demands it.                                                                                                                |
| ADR-004 | **Manual Payment Verification** initially                                  | Requires admin review latency; no instant gateway webhook                                                     | Matches fest operational needs with zero gateway fees. Schema includes `provider`/`transactionRef` extension points if a gateway (e.g. Razorpay) is added later.                                                                                                                                           |
| ADR-005 | **Backend-mediated Cloudinary uploads (authenticated/private)**            | Uses backend memory/bandwidth transiently for receipt files (~2–5 MB max)                                     | Guarantees API secrets stay private, enforces magic-byte validation before storage, and ensures receipts are never exposed on permanently public URLs.                                                                                                                                                     |
| ADR-006 | **Password hashing deferred to Phase 3 (`argon2` vs `scrypt`/`bcryptjs`)** | Not yet wired in Phase 0                                                                                      | Avoids installing unused native build dependencies on Windows/Node 26 during Phase 0. **Recommendation:** Benchmark `argon2` (`argon2id`) on target Node host; fallback to Node's built-in `crypto.scrypt` with safe N/r/p parameters if native compilation is problematic (zero extra native dependency). |
| ADR-007 | **Separate MongoDB Session Store / Cookie Auth** vs JWT in `localStorage`  | Requires explicit CORS + SameSite/CSRF configuration across frontend/backend origins                          | HttpOnly Secure cookies protect admin sessions from XSS token theft and allow instant server-side session revocation.                                                                                                                                                                                      |
| ADR-008 | **React + Vite + R3F SPA** instead of Next.js                              | Public marketing pages are client-rendered unless prerendered                                                 | Matches required stack (React + Vite + Three.js/R3F + separate Express REST API) cleanly; add lightweight meta tags / static prerendering in Phase 8 if SEO needs arise.                                                                                                                                   |
| ADR-009 | **Graceful Phase 0 Health Boot** (optional DB URI in `dev`/`test`)         | Server can start locally without MongoDB configured                                                           | Allows Phase 0 verification without provisioning live cloud credentials. Production (`NODE_ENV=production`) will strictly fail fast when required secrets are missing.                                                                                                                                     |
