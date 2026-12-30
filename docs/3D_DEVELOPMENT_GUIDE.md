# 3D Development Guide — AJ ASTRIX 2.0 · YUGANTAR 2027

Engineering standards for the Three.js / React Three Fiber / Drei / GSAP experience inside `frontend/src/scenes/` and `frontend/public/models/`. Visual identity rules live in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

> **Principle:** The 3D experience should feel like stepping into an ancient civilization — **and** run smoothly on ordinary student laptops and mid-range phones without blocking event registration.

---

## 1. Asset Pipeline (Blender → Web)

1. **Authoring in Blender:**
   - Use **real-world scale** (`1 Blender unit = 1 meter`) with transforms applied (`Ctrl+A` → Scale & Rotation).
   - Set clean object pivots (base-center for pillars/gopurams/props so placement on terrain is predictable).
   - Name meshes clearly (`gopuram_main_stone`, `pillar_colonnade_a`, `lamp_brass_01`) — avoid `Cube.047`.
   - Join static non-interactive geometry sharing the same material to minimize draw calls.
   - Keep raw `.blend` source files **outside** `frontend/public/` (e.g., shared cloud Drive / design repo; `.gitignore` already excludes `*.blend1`/`*.blend2` backups). Commit only finalized optimized `.glb` assets under `frontend/public/models/`.
2. **Export Format & Compression:**
   - Export as **binary glTF (`.glb`)** with Y-up enabled.
   - Apply **Draco** mesh compression for heavy carved stonework / architectural meshes (remember to bundle/host the Draco decoder locally or verify offline loading — avoid flaky external CDNs if possible).
   - Apply **KTX2 / BasisU** texture compression (`ETC1S` for albedo/roughness, `UASTC` for normal maps) to reduce GPU VRAM usage dramatically on mobile devices.
   - Pack metallic/roughness/AO into ORM channel maps where helpful.
3. **Recommended Optimization Tools:** `gltf-transform` CLI, Blender glTF 2.0 exporter, `ktx` tools (verify license & availability before installing).

---

## 2. Performance Budgets (Target Baseline)

Measure against these budgets before merging any new scene or model PR:

| Metric                                  | Desktop Target                    | Mobile Target                 |
| --------------------------------------- | --------------------------------- | ----------------------------- |
| Initial Hero GLB payload (compressed)   | ≤ 3–4 MB                          | ≤ 2 MB (or lower-tier LOD)    |
| Total lazy-loaded 3D assets (full site) | ≤ 10–12 MB                        | ≤ 5–6 MB                      |
| Visible triangles per frame             | ≤ 250k (ideal ≤ 150k)             | ≤ 80k–120k                    |
| Draw calls per frame                    | ≤ 60 (ideal ≤ 40)                 | ≤ 30                          |
| Texture resolution                      | 1K–2K max (shared atlases)        | 512–1K max                    |
| Dynamic real-time shadow lights         | 1 directional max (prefer baked!) | 0–1 (or blob/baked shadows)   |
| Post-processing passes                  | Minimal / off unless justified    | Off by default                |
| Frame pacing target                     | 60 FPS on modern integrated GPU   | 30–60 FPS on mid-range mobile |

If an asset exceeds a budget, justify the trade-off in the PR description with measured frame times and file sizes.

---

## 3. Scene Architecture & Progressive Loading

- **One scene per route/chapter** under `frontend/src/scenes/`: lazy-load with `React.lazy` + `<Suspense>` so secondary scenes never download during initial boot.
- **Keep DOM independent:** Navigation, hero text fallback, event cards, and registration forms render in HTML DOM outside the WebGL `<Canvas>`.
- **Preloading discipline:** Preload only the hero asset required immediately above the fold; defer secondary models until user scrolls near the trigger or navigates to that section.
- **Instancing:** Use `<Instances>` / `THREE.InstancedMesh` for repeating temple pillars, steps, lamps, stone blocks, or drifting dust motes.
- **Baked lighting first:** Bake ambient occlusion and warm sunlight bounces in Blender where feasible instead of stacking expensive real-time lights and `EffectComposer` passes.
- **Device pixel ratio:** Cap DPR conservatively (`dpr={[1, 1.75]}` or adaptive `dpr={[1, 1.5]}` on mobile / `PerformanceMonitor` downgrade).

---

## 4. Camera Choreography & GSAP ScrollTrigger

- Drive scroll-linked camera paths using normalized progress refs mutated inside `useFrame` — **never trigger React `setState` on every scroll tick or frame**.
- Always clean up GSAP timelines and ScrollTrigger instances inside `useEffect` / `gsap.context(() => { ... }, containerRef)` return cleanup.
- Smooth damping (`THREE.MathUtils.damp` / frame-rate-independent delta clamping `Math.min(delta, 0.05)`) ensures consistent motion across 60 Hz, 120 Hz, and slower displays.
- Respect `prefers-reduced-motion: reduce`: switch to instant chapter jumps or gentle static framing with zero disorienting fly-throughs.

---

## 5. Memory Hygiene & Context Loss

1. Manually dispose imperatively created `BufferGeometry`, `Material`, `Texture`, and `WebGLRenderTarget` instances on unmount.
2. Call `useGLTF.clear(url)` when unloading large one-off scenes permanently (e.g., exiting landing into `/admin`).
3. Listen for `webglcontextlost` and `webglcontextrestored` on the WebGL canvas; transition gracefully to `WebGLFallback.tsx` on unrecoverable loss.
4. Pause or switch `frameloop` (`demand` where static) when the scene is off-screen or the browser tab is hidden (`document.hidden`).
5. Never import heavy Three.js packages into `/admin` or `/register` bundles — verify with Vite build chunk output (`npm run build`).

---

## 6. Mandatory Testing & PR Checklist for 3D Work

Before requesting review on a 3D PR, manually test and note results in the PR:

- [ ] Desktop Chrome/Edge (integrated GPU / throttled CPU if possible) — FPS & draw calls checked.
- [ ] Mobile viewport (`390×844` responsive emulation + real phone when available) — layout & readable HUD.
- [ ] `prefers-reduced-motion: reduce` enabled — motion calms appropriately.
- [ ] WebGL disabled / hardware acceleration off — `WebGLFallback` renders cleanly and navigation/registration still work.
- [ ] Navigate away and back multiple times — verify no duplicate ScrollTriggers or rising GPU memory.
- [ ] Model file size and compressed texture stats noted in PR description.
- [ ] Zero copyrighted/unlicensed third-party 3D models committed without documented license attribution.

---

## 7. Anti-Patterns to Avoid

- Running physics engines (`rapier`, `cannon`) for purely decorative camera experiences.
- Heavy bloom, chromatic aberration, or excessive glowing neon particles (conflicts with both performance and [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)).
- Loading uncompressed 50 MB `.glb` or 4K PNG textures directly from `public/`.
- Putting React forms inside WebGL HTML portals when normal DOM overlays are cleaner and more accessible.

---

## 8. Existing Prototypes: Earth-to-Yakshagana & Bharatanatyam, and Hampi (`src/scenes/earth/`, `src/scenes/yakshagana/`, `src/scenes/bharatanatyam/`, `src/scenes/hampi/`)

Standalone WebGL 2 prototypes mounted independently of the backend API:

- **Earth-to-Yakshagana & Bharatanatyam Flight (`/` via `HampiPage journey`, `/earth` via `OrbitPage`):**
  - **Files:** `frontend/src/pages/{HampiPage,OrbitPage}.tsx`, `frontend/src/components/DivisionMarks.tsx`, `frontend/src/styles/orbit.css`, `frontend/src/scenes/earth/{EarthScene.tsx,flight.ts,flight.test.ts,journey.ts,journey.test.ts,cloudBank.ts,cloudBank.frag,cloudPath.ts,planet.frag}`, `frontend/public/textures/orbit/`.
  - **Rendering & Transition:** Single-pass ray-traced sphere + cloud shell shader (`planet.frag`) runs seconds 0–10 (7,800 km opening → India → coastal Karnataka near `12.87° N, 74.88° E`). From seconds 5.6 to 10, `cloudPath.ts` drives a volumetric descent through `cloudBank.frag` (seeded 3D noise; 32 samples compact / 44 desktop; max 20 Hz stationary refresh). Full mist at second 8 hides the transition into the Yakshagana stage, then `journey.ts` arcs down to water level by second 15 and transitions via a camera-locked, reversible per-material fire spread and shared gesture handoff into the Bharatanatyam stage by second 21.
  - **Performance & Hygiene:** Lazy-loaded modules, progressive regional texture loading, `-small` variants below `800px` or `maxTextureSize < 8192`, DPR cap (`<= 2` desktop / `<= 1.5` compact, capped at 2.4M px), hidden-tab pause, `prefers-reduced-motion` support, `webglcontextlost` fallback, and GPU disposal on unmount.
  - **Orbit Texture Payload:** 12 files under `frontend/public/textures/orbit/` (~12.7 MiB total; ~5.0 MiB initial + ~4.9 MiB regional desktop, ~1.3 MiB + ~1.5 MiB compact). Evaluate KTX2/downscaling before combining with final fest assets.
- **Shared Performer Shading (`src/scenes/performer/`):**
  - **Files:** `face.ts`, `light.glsl`, `geometry.test.ts`.
  - **Details:** Provides shallow facial relief (`face.ts`) and shared blinks, skin shading, and metal highlights (`light.glsl`) consumed by both the Yakshagana and Bharatanatyam rigs.
- **Yakshagana Performance Stage (`src/scenes/yakshagana/`):**
  - **Files:** `stage.ts`, `rig.ts`, `costume.ts`, `foot.ts`, `hands.ts`, `skirt.ts`, `silk.{vert,frag}`, `ornaments.ts`, `dance.ts`, `dance.test.ts`, `pool.frag`, `flame.frag`, `smoke.frag`, and `frontend/public/images/yakshagana.png` (~1.97 MiB / 2.07 MB).
  - **Details:** Samples UV regions from `yakshagana.png` for crown, costume, hands, and face; builds interpolated garment outlines (`rig.ts`), curved fingers (`hands.ts`), and arched feet with tapered toes (`foot.ts`); animates joints with inverse-kinematic knee solving (`dance.ts`), two-layer pleated silk skirt (`skirt.ts`, `silk.{vert,frag}`), and instanced gold ornaments (`ornaments.ts`); renders mirrored pool reflections with step-timed ripples and ankle contact shadows (`pool.frag`), fire ring (`flame.frag`), and smoke (`smoke.frag`).
- **Bharatanatyam Stage (`src/scenes/bharatanatyam/`):**
  - **Files:** `dancer.ts`, `dancer.test.ts`, `anatomy.ts`, `limbs.ts`, `fan.ts`, `ignition.ts`, `spread.ts`, `spread.test.ts`, and `frontend/public/images/bharatanatyam.png` (~812 KiB / 831 KB).
  - **Details:** Lazy-loaded during the approach to Yakshagana and blended cleanly on the same camera, foot positions, and reflection pass (`stage.ts`). Uses a skinned mesh (`anatomy.ts`, `limbs.ts`), dynamic pleated silk fan (`fan.ts`), and a pre-baked shared ignition-time `DataTexture` (`spread.ts`, `ignition.ts`) that burns directly across each dancer's materials, silk pleats, and instanced jewellery during the reversible gesture handoff (crown held at full scale, wider overlap at the wrists).
- **Festival Division Image Asset:** `frontend/public/images/astra-temple.png` (~2.14 MiB / 2.24 MB), used on the lazy-loaded `/events` `EventDeck` track cards (consider compressing to WebP/AVIF alongside `yakshagana.png` and `bharatanatyam.png` during Phase 8 performance tuning).
- **Moonlit Hampi Riverfront (`/hampi` via `HampiPage`):**
  - **Files:** `frontend/src/pages/HampiPage.tsx`, `frontend/src/styles/hampi.css`, `frontend/src/scenes/hampi/{HampiScene.tsx,landscape.ts,valley.ts,temples.ts,courts.ts,Masonry.ts,lamps.ts,lampLight.glsl,light.ts,wildlife.ts,tour.ts,tour.test.ts}`, `frontend/public/textures/hampi/`.
  - **Details:** Focused 2-stop night view of Virupaksha gateway across the Tungabhadra (`tour.ts`), flickering stone step lamps (`lamps.ts`, `lampLight.glsl`), moonlit reflections (`light.ts`), and 11 resized CC0 Poly Haven textures (~2.52 MiB / 2.64 MB).
  - **Header Brand Asset:** `frontend/public/images/college-logo.webp` (`494 × 118` transparent WebP, ~12.4 KB), displayed in `HampiPage.tsx`.
  - **Loading, Title, Auto-Flight, Menu & Altimeter UI:** `LoadingScreen.tsx` (`styles/loading.css`) reports real texture progress (`0/3` Earth global maps, `0/11` Hampi maps) with immediate WebGL-fallback bypass and a 12 s slow-network announcement for screen readers. A small rotating Earth sits above a bar that fills when the first frame is ready. Opening `/` shows the stacked **`AJ-ASTRIX` / `2027`** lockup in self-hosted `Teko` (`frontend/public/fonts/teko-latin.woff2`, ~15 KB, preloaded), triggers an interruptible two-step smooth auto-flight (9.5 s to Yakshagana on the first downward scroll/swipe/key near the top, then 4.2 s to Bharatanatyam on the next downward input after a 550 ms cooldown; disabled under `prefers-reduced-motion`), hides the intermediate `India` and final `TAMIL NADU` / `Bharatanatyam` title captions during live 3D playback (retained in fallback view), reuses the inline SVG **`TATVA`** lotus and **`ASTRA`** emblem from `src/components/DivisionMarks.tsx` (right side on desktop, upper-right on portrait/mobile), renders bottom-left stage CTA links (`Technical Events`/`Management Events` and `Cultural Events`), centers the scroll hint on mobile, uses a square burger button opening a full-screen animated boxed menu linking directly to `/events`, `/team`, `/about`, and `/faq` (with `Register` disabled as `Coming soon`, mirrored open/close animations, `2.0` footer mark on `/`, `2 × 3` single-screen on mobile), plays cohesive CSS text entrances across all routes after `[data-ready]`, and reveals a full-height right-edge altimeter HUD (41 ticks, live `KM`/`M` & coordinates from `EarthScene`) once scrolling begins (`time > 0.05`), hiding it automatically once altitude reaches `1 M` (`km <= 0.0015`) or at the end of the flight.
  - **Local Reference Artifacts:** `output/hampi/` (`Hampi.glb`, PDF guide, CSV checklist) and the duplicate root PNGs are excluded from Git and do not drive the live web app.
