# TIMBERISE Design Direction (`DESIGN.md`)

`Dial: ENERGY 2 / RHYTHM 3 / MOTION 2`

> Reading this as: Campus circular timber workshop & upcycling marketplace for UPJ students, artisan partners, and studio admins, in a Tactile Timber Joinery & Architectural Paper style, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

---

## 1. Identity & Mood

- **Product:** TIMBERISE UPJ (Drop-Point Utama UPJ timber tracking, studio upcycling marketplace, and role-based admin/mitra workspaces).
- **Personality:** Warm architectural craft studio. Grounded, tactile, transparent with real campus metrics, and free of generic SaaS or neon-eco clichés.
- **Core Motif:** Joinery & layered paper sheets: warm ivory paper surfaces, crisp hairline borders, terracotta directional highlights, and tabular monospace telemetry reserved strictly for real weights (`Kg`), currency (`Rp`), dates, and order IDs (`#TMB-ID`).

---

## 2. Color System (2 Core + 1 Deliberate Accent + Neutral Ground)

Verified to WCAG AA (>= 4.5:1 normal text, >= 3.0:1 interactive boundaries) in both themes via `contrast-check.py`.

### Light Mode (Birch Paper & Charred Oak)
- **Canvas Ground (`--background`):** `#F4EFE6`
- **Card / Sheet Surface (`--card`):** `#FCFBF8`
- **Secondary Surface (`--secondary`):** `#EAE2D3`
- **Primary Ink (`--foreground` / `--primary`):** `#191613`
- **Muted Ink (`--muted-foreground`):** `#574F46`
- **Deliberate CTA Accent (`--terracotta`):** `#A83E1B` (foreground `#FFFFFF`)
- **Eco Metric Color (`--eco`):** `#165B44` on `#E2EFE9` (`--eco-soft`), reserved for CO₂e prevention and chart bars
- **Semantic Borders & Focus:** `--border: #D9CFBE`, `--input: #8C8070`, `--ring: #A83E1B`, `--destructive: #A62626`

### Dark Mode (Smoked Walnut & Warm Bone)
- **Canvas Ground (`--background`):** `#12100E`
- **Card / Sheet Surface (`--card`):** `#1B1714`
- **Secondary Surface (`--secondary`):** `#25201B`
- **Primary Ink (`--foreground` / `--primary`):** `#F3EDE2`
- **Muted Ink (`--muted-foreground`):** `#B5AA9B`
- **Deliberate CTA Accent (`--terracotta`):** `#EE7B54` (foreground `#160D09`)
- **Eco Metric Color (`--eco`):** `#4FD19E` on `#132920` (`--eco-soft`)
- **Semantic Borders & Focus:** `--border: #332C25`, `--input: #73685B`, `--ring: #EE7B54`, `--destructive: #F27D72`

### Gradients & Glassmorphism Caps
- **Hero Wash (`.hero-atelier-wash`):** Subtle terracotta + pine radial glow restricted solely behind the homepage hero and auth split backdrop.
- **Glassmorphism (`.dock-glass`):** Applied to 1 element only (the sticky floating header dock), combining `#FCFBF8` / `#181411` translucency with `@apply backdrop-blur-xl backdrop-saturate-150`. All cards, dialogs, and sidebars stay solid matte.

---

## 3. Typography

- **Display (`--font-display`):** `Fraunces` (weights 500, 600, 700, 800) for expressive architectural headlines (`clamp(1.9rem, 3.4vw, 3.5rem)` on hero `<h1>`). Natural mixed-case copy; avoid wide-tracked ALL-CAPS decorative eyebrow tags.
- **UI & Body (`--font-sans`):** `Plus Jakarta Sans` (weights 400, 500, 600, 700) for readable Indonesian UI copy.
- **Tabular Telemetry (`--font-mono`):** `IBM Plex Mono` (weights 500, 600) with `tabular-nums` strictly for measurements (`Kg`), Rupiah (`Rp`), timestamps, and IDs.

---

## 4. Layout & Responsive Grid (3-State Fluid Full-Width)

- **Fluid Container (`.studio-shell`):** Full-width canvas (`width: 100%; padding-inline: clamp(1rem, 3.2vw, 3.5rem);`) with comfortable horizontal gutters on 1440px to 1920px+ screens without narrow boxed margins.
- **3-State Breakpoints:**
  - **Phone (`<640px`):** Single column stack, slim utility top bar, safe-area bottom thumb-dock (`4` destinations, `min-h-12` targets, `pb-24` clearance on footers/auth pages), card stacks (`md:hidden`) replacing wide tables in Admin/Mitra/Pesanan Saya.
  - **Tablet (`640px-1024px`):** 2-column grids (`sm:grid-cols-2`) for marketplace cards, supporting crafts, and KPI metrics; responsive `TabsList`.
  - **Desktop (`1024px+`):** Asymmetric compositions (`5:7` hero split, 3-zone floating dock navbar with `grid-cols-[auto_1fr_auto]`, `xl:grid-cols-4` marketplace catalog, `260px` sidebar workspace on `/admin` and `/mitra`).
- **Tap Targets & Overflow:** Minimum `44px` (`min-h-11`) interactive height across buttons, inputs, presets, and links; `overflow-x: clip` on `body`.

---

## 5. Motion & Interaction Choreography

Configured globally via `<MotionConfig reducedMotion="user">` in `components/theme-provider.tsx`:
- **Scroll Progress & Depth:** `ScrollProgressBar` (`useScroll` + `useSpring`) docked on header bottom edge; `ScrollDepthPanel` (`useScroll` + `useTransform`) on homepage chart stage.
- **Shared-Element Transitions (`layoutId`):** Active navbar dock tab (`dock-active-indicator`), explorer mode switcher (`workshop-mode-tab`), active stage rail, marketplace seller filter, chart mode toggle (`waste-chart-mode`), and `/setor` weight presets (`weight-preset-pill`).
- **Presence & Grid Filtering:** `AnimatePresence mode="wait"` for stage/impact specs and form status alerts; `AnimatePresence mode="popLayout"` + `layout` on filtered marketplace cards; `height: 0 -> "auto"` on collapsible sorting guide.
- **Tactile Gestures & Counters:** `TactileButton` (`whileHover`, `whileTap`) and `AnimatedNumber` (`useMotionValue` + `animate`) on `/setor`.

---

## 6. Interactive Form & Data Controls

- **`StudioSelect` (`components/ui/studio-select.tsx`):** Base UI popover dropdown (`z-[60]`, `rounded-[10px]` trigger, `flex items-center justify-between gap-4` item layout so labels never collide with checkmarks).
- **`StudioDatePicker` (`components/ui/studio-date-picker.tsx`):** Custom Indonesian calendar popover (`z-[60]`, light/dark adaptive, quick "Pilih Hari Ini", submits `YYYY-MM-DD`).
- **`CurrencyInput` (`components/ui/currency-input.tsx`):** `Rp` prefix chip, `placeholder="00.000"`, automatic dot thousands formatting (`30.000`, `5.000`) for display, clean integer submitted in hidden input.
- **Upload Limit:** `experimental.serverActions.bodySizeLimit: "6mb"` in `next.config.ts` paired with 5 MB client and storage guards.
