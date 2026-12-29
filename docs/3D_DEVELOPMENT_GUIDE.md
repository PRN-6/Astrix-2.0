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

## 8. Existing Prototypes: Earth-to-Hampi & Hampi (`src/scenes/earth/`, `src/scenes/hampi/`)

Two connected, standalone WebGL 2 prototypes are mounted independently of the backend API:

- **Earth-to-Hampi Flight (`/` via `HampiPage journey`, `/earth` via `OrbitPage`):**
  - **Files:** `frontend/src/pages/{HampiPage,OrbitPage}.tsx`, `frontend/src/styles/orbit.css`, `frontend/src/scenes/earth/{EarthScene.tsx,flight.ts,flight.test.ts,journey.ts,journey.test.ts,planet.frag}`, `frontend/public/textures/orbit/`.
  - **Rendering & Transition:** Single-pass ray-traced sphere + cloud shell shader (`planet.frag`) runs seconds 0–10 (7,800 km opening → India → cloud cover at 15.335° N, 76.46° E). Once scrolling begins, the valley (`scenes/hampi/landscape.ts`) imports and warms up behind the planet; seconds 8–10 cross-composite the Hampi aerial drone view behind receding cloud wisps, then the globe pass stops and `journey.ts` drives overhead drone arcs through second 18 (reversible).
  - **Performance & Hygiene:** Lazy-loaded modules, progressive regional texture loading, `-small` variants on narrow displays (`< 800px`) or `maxTextureSize < 8192`, DPR cap (`<= 2` desktop / `<= 1.5` compact, capped at 2.4M px), hidden-tab pause, `prefers-reduced-motion` support, `webglcontextlost` fallback, and GPU disposal on unmount.
  - **Orbit Texture Payload:** All 12 files under `frontend/public/textures/orbit/` total ~12.7 MiB (~13.3 MB). Per-session downloads are ~5.0 MiB initial + ~4.9 MiB regional on desktop (`~9.9 MiB`), or ~1.3 MiB + ~1.5 MiB on compact devices (`~2.8 MiB`). Evaluate KTX2/downscaling before combining with final fest assets.
- **Ground-Level Hampi Tour (`/hampi` via `HampiPage`):**
  - **Files:** `frontend/src/pages/HampiPage.tsx`, `frontend/src/styles/hampi.css`, `frontend/src/scenes/hampi/{HampiScene.tsx,landscape.ts,valley.ts,temples.ts,courts.ts,Masonry.ts,light.ts,wildlife.ts,tour.ts,tour.test.ts}`, `frontend/public/textures/hampi/`.
  - **Content:** Four-stop guided tour (Tungabhadra riverfront, Virupaksha & bazaar, Vittala stone chariot, Lotus Mahal & elephant stables) using shared instanced masonry meshes (`Masonry.ts`), sunset lighting with cached shadows & river reflections (`light.ts`), animated flock (`wildlife.ts`), and keyboard/drag/scroll reversible camera curves (`tour.ts`).
  - **Hampi Texture Payload:** 11 resized CC0 Poly Haven textures under `frontend/public/textures/hampi/` totaling **~2.52 MiB (~2.64 MB)**.
  - **Note on `output/hampi/`:** Local generated reference artifacts (`Hampi.glb`, PDF guide, CSV checklist) live outside the repo commit and do not drive the live web app.
