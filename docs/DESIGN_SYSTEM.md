# Design System — AJ ASTRIX 2.0 · YUGANTAR 2027

> **Status:** Foundational visual direction and proposed Phase 1 token baseline. Final colors, typography licensing, and UI mockups will be confirmed during **Phase 1 (Visual Identity)** before full homepage implementation.

---

## 1. Aesthetic Philosophy

**Ancient Indian Civilization × Cinematic 3D × Modern Digital Craft**

The interface should feel like stepping across a sunlit stone courtyard carved in Hampi — tactile, monumental, quiet, and deliberate.

### Visual Inspirations

- Monumental **Gopuram** silhouettes, pillared _mandapas_, and stepped _pushkarini_ geometry.
- Weathered Deccan granite, warm sandstone relief carvings, and chiselled inscriptions.
- **Copper plates (_tāmra-patra_)**, royal seals, and ancient palm-leaf manuscript grids.
- Restrained sacred geometry (lotus grids, stepped diamond _shikhara_ frames, hairline borders).

### Explicit Anti-Patterns (Do NOT Use)

- Generic neon cyan/magenta "cyberpunk" glows or glassmorphic SaaS card grids.
- AI-style purple/blue gradient washes and floating random pill cards.
- Cartoonish mythology-game tropes or cluttered ornamental borders that harm legibility.
- Decorative Devanagari glyphs used as unreadable background noise — Devanagari text (`युगांतर`) must be accurate, intentional, and legible.

---

## 2. Proposed Color Palette (CSS Custom Properties)

> Verify exact WCAG AA contrast ratios (`≥ 4.5:1` for body text, `≥ 3:1` for large headings/UI controls) against final rendered backgrounds during Phase 1.

| Role                    | Token Name              | Proposed Hex | Inspiration / Usage                               |
| ----------------------- | ----------------------- | ------------ | ------------------------------------------------- |
| Primary Surface (Dark)  | `--color-basalt-950`    | `#12100E`    | Deep temple sanctum shadow, hero backdrop         |
| Elevated Surface        | `--color-basalt-900`    | `#1C1814`    | Panels, navigation drawer, footer                 |
| Stone Surface           | `--color-granite-800`   | `#2B251F`    | Hairline containers, muted chips                  |
| Warm Light Surface      | `--color-parchment-100` | `#F1E8D8`    | Manuscript-inspired light editorial bands & forms |
| Primary Ink (on Dark)   | `--color-sand-100`      | `#EDE3D2`    | Headings and readable body text on dark stone     |
| Secondary Ink (on Dark) | `--color-sand-400`      | `#B0A18B`    | Captions, metadata, timestamps                    |
| Primary Ink (on Light)  | `--color-ink-900`       | `#1E1915`    | Body text inside registration/admin forms         |
| Primary Accent          | `--color-copper-500`    | `#C07A3E`    | Aged copper plates, key CTAs, active underlines   |
| Highlight Accent        | `--color-bronze-300`    | `#E0B472`    | Subtle brass highlights, royal crest accents      |
| Ceremonial Accent       | `--color-vermilion-600` | `#A93F2B`    | Restrained _kumkum_/terracotta focus highlights   |

### Semantic Status Tokens (Forms, Payments & Admin Dashboard)

| State                         | Token                                                                        | Proposed Hex | Notes                                             |
| ----------------------------- | ---------------------------------------------------------------------------- | ------------ | ------------------------------------------------- |
| Success / `VERIFIED`          | `--color-status-verified`                                                    | `#3F7D58`    | Deep temple emerald (always pair with text/icon!) |
| Warning / `PENDING`           | `--color-status-pending`                                                     | `#C68B2C`    | Ochre / turmeric amber                            |
| Error / `REJECTED`            | `--color-status-rejected`                                                    | `#B03A2E`    | Terracotta crimson                                |
| Info / `ASTRA` & `TATVA` tags | Use subtle copper/stone differentiation with clear labels, never color alone | —            | Color-blind safe                                  |

---

## 3. Typography Direction

Prefer self-hosted `.woff2` fonts (under `frontend/public/fonts/`) or verified open-license web fonts to guarantee reliable loading and Devanagari accuracy:

| Role                        | Style Direction                                 | Candidate Families (Evaluate in Phase 1)                    | Usage                                                         |
| --------------------------- | ----------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------- |
| **Display / Monumental**    | High-contrast incised serif with crisp capitals | _Cinzel_, _Cormorant Garamond_, or licensed editorial serif | `YUGANTAR`, chapter titles, hero headings                     |
| **Devanagari Display**      | Classical, balanced Devanagari pairing          | _Tiro Devanagari Sanskrit_ / _Noto Serif Devanagari_        | `युगांतर` lockup only                                           |
| **Body / UI**               | Clean humanist grotesque for high legibility    | _Inter_ / _Plus Jakarta Sans_ / _DM Sans_                   | Descriptions, rules, registration forms, admin tables         |
| **Monospace / Identifiers** | Tabular figures for crisp alignment             | _JetBrains Mono_ / _IBM Plex Mono_                          | Registration codes (`YUG-27-...`), USNs, UTR numbers, amounts |

**Rules:**

- **Active Hero Font (Current Prototype):** `Teko` variable Latin WOFF2 (`400–700`, SIL OFL, ~15 KB) is self-hosted at `frontend/public/fonts/teko-latin.woff2` and preloaded in `frontend/index.html` for the opening **`AJ-ASTRIX` / `2027`** lockup and the right-edge altitude readout.
- Use `font-variant-numeric: tabular-nums` for fees, seat counts, dates, and analytics metrics.
- Limit body copy line length to `60–72ch` for comfortable reading.
- Minimum body size `16px` (`1rem`) on desktop and mobile public pages; admin dense tables `14px` minimum.

---

## 4. Layout, Spacing & Motifs

- **Grid:** 12-column responsive layout (`max-width: 1280px` editorial container; `1440px` max for admin data tables; `16px–24px` mobile gutters).
- **Spacing Scale:** Standard 4px/8px rhythm (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128`).
- **Borders & Geometry:** Prefer crisp `1px` hairline stone rules, chamfered/notched subtle corners, or minimal SVG geometric dividers instead of chunky rounded-3xl bubbles and heavy drop shadows.
- **Admin Dashboard Tone:** Keep the admin UI **high-clarity and utilitarian** using the same palette in restrained light/dark contrast — prioritize scan speed, legible tables, clear receipt inspection, and unambiguous `PENDING` / `VERIFIED` / `REJECTED` badges over decorative ornament.

---

## 5. Responsive Breakpoints

| Token | Width     | Target                                                                |
| ----- | --------- | --------------------------------------------------------------------- |
| Base  | `< 640px` | Mobile phones (single-column, thumb-friendly 44×44px min tap targets) |
| `sm`  | `640px`   | Large phones                                                          |
| `md`  | `768px`   | Tablets                                                               |
| `lg`  | `1024px`  | Laptops                                                               |
| `xl`  | `1280px`  | Desktop                                                               |
| `2xl` | `1536px`  | Large monitors (preserve centered framing & max line widths)          |

---

## 6. Motion & Micro-Interactions

- Physical referent: **heavy carved stone settling into place** and **warm lamplight breathing** — slow, weighty, deliberate easing (`cubic-bezier(0.22, 1, 0.36, 1)`), never bouncy cartoon springs.
- Keep UI feedback snappy (`150–250ms` hover/focus); reserve longer choreography (`600–1200ms`) for chapter transitions.
- Honor `prefers-reduced-motion: reduce` globally: replace parallax/camera glides with crisp fades or instant state swaps.

---

## 7. Brand Asset Rules

- Maintain crisp vector logos (SVG) for AJ ASTRIX 2.0, YUGANTAR lockup, ASTRA emblem, and TATVA emblem (once approved in Phase 1).
- Never distort aspect ratios, add drop-shadow neon glows, or place dark logos on basalt surfaces without light contrast variants.
- Verify image/font licenses before committing assets into `frontend/public/`.
