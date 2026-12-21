# DESIGN.md — Interactive e-Booklet: Computer Security («أمن الحاسب»)

## 1. Visual Direction & Color System
Direction: **Editorial Academic Cyber-Safety** (quiet, print-inspired clarity with high contrast, matching the approved 15-page DOCX/PDF booklet).

| Token | Light Mode Value | Dark Mode Value | Role |
| :--- | :--- | :--- | :--- |
| `--bg-page` | `#FAF8F5` (Ivory Paper) | `#111816` | Viewport background behind book sheet |
| `--bg-surface` | `#FFFFFF` | `#192420` | Book page sheet and elevated cards |
| `--bg-tint` | `#F2F6F4` | `#20302A` | Neutral callouts, table striping, header tint |
| `--bg-media` | `#EEF4FA` | `#1A2636` | Interactive lab & multimedia specification panels |
| `--bg-activity` | `#FBF8EE` | `#2B2618` | Applied activity cards |
| `--bg-warn` | `#FDF4F2` | `#311E1A` | Phishing red flags, incident response, alerts |
| `--border` | `#CBD6CE` | `#33453E` | Hairline rules and table borders |
| `--text-main` | `#1F1F1F` | `#EEF2F0` | Primary body copy |
| `--text-muted` | `#4E5A56` | `#A9B8B2` | Captions, running headers, helper labels |
| `--brand-pine` | `#133A2E` | `#74C6A8` | Primary brand color, covers, primary CTAs |
| `--brand-navy` | `#1B365D` | `#8FB3E8` | Structural headings, technical tables |
| `--brand-emerald` | `#0F5E48` | `#5BC4A2` | Formative quizzes and correct-answer state |
| `--brand-terra` | `#B44328` | `#EC886F` | Activities, warnings, red flags, error state |

Contrast rule: All body text on `--bg-surface` and `--bg-tint` must pass **WCAG 2.1 AA (>= 4.5:1)** in both Light and Dark schemes (primary pine on ivory is **11.8:1**; light text `#EEF2F0` on `#192420` is **> 11:1**).

### Color Scheme Architecture (Modern Web Guidance: `dark-mode-toggle`)
- Base `<meta name="color-scheme" content="light dark">` in `<head>`.
- Tiny inline FOUC-prevention `<script>` placed immediately after `<meta>`:
  ```html
  <script>
  try {
    document.querySelector('meta[name="color-scheme"]').content =
      localStorage.getItem('color-scheme') ?? 'light dark';
  } catch (_) {}
  </script>
  ```
- Root CSS maps the `<meta>` override back to `color-scheme`:
  ```css
  :root {
    color-scheme: light dark;
  }
  :root:has(> head > meta[name="color-scheme"][content="dark"]) {
    color-scheme: dark;
  }
  :root:has(> head > meta[name="color-scheme"][content="light"]) {
    color-scheme: light;
  }
  ```
- Color tokens resolve via `light-dark(lightVal, darkVal)`.
- UI control: 3-state selector (`النظام` / `فاتح` / `داكن`) tucked inside the Reader Settings `<dialog>` panel (not cluttering the persistent header). Sync across tabs via `window` `storage` event. Removing override deletes `localStorage` entry so system preference resumes.

## 2. Typography & RTL Rules
- Root element: `<html lang="ar" dir="rtl">`.
- CSS layout uses **logical properties exclusively**: `margin-inline`, `padding-inline`, `inset-inline-start`, `border-inline-start`, `text-align: start`.
- Font stacks (zero external CDN requests, 100% offline safe):
  - Arabic prose & UI: `'Dubai', 'Tahoma', 'Segoe UI', system-ui, sans-serif`
  - Technical strings (SHA-256 digests, URLs, passwords, CVEs): `'Cascadia Code', 'Consolas', 'Courier New', monospace` wrapped in `<bdi dir="ltr">` or `dir="ltr"` with `unicode-bidi: isolate`.
- Scale:
  - Minimum body size: `1rem` (`16px`).
  - Page banner title: `clamp(1.35rem, 2.2vw, 1.75rem)`.
  - Cover title: `clamp(2rem, 4vw, 3rem)`.
  - Reader font-scale selector inside Settings: `90%` / `100%` / `115%` / `130%`, updating root `font-size` percentage so OS text scaling and `rem` measurements remain coherent.
- Line height: `1.65` for Arabic body prose, `1.35` for table cells and headings.

## 3. Core Interactive Primitives (Modern Web Guidance)

### A. Navigation Drawer & Desktop TOC (`navigation-drawer`)
- **Desktop (`>= 1024px`):** Docked RTL sidebar (`inline-size: 268px`) showing the 15-page outline, unit groupings, completion indicators (`☐` / `✓`), and quick jump to the Companion PDF print view.
- **Mobile / Narrow (`< 1024px`):** Native `<dialog class="Drawer">` opened via `showModal()` from a compact header menu button (`aria-expanded`, `aria-controls="drawer"`). Scroll-snap sheet with backdrop fade gated behind `@supports (animation-timeline: scroll())` plus JS scroll fallback and `IntersectionObserver` state tracking, `Escape` / outside-tap dismissal, and focus restoration to the trigger button.
- Note: Use `<dialog>` when drawer-only or `popover="manual" role="dialog"` (removing `role` on desktop) if the same DOM element doubles as a persistent sidebar; prefer keeping a clean responsive toggle so assistive tech never reads a docked sidebar as a modal dialog.

### B. Directional RTL Page Transitions (`directional-navigation-transitions`)
- Uses `document.startViewTransition({ update, types: [direction] })`.
- Arabic book spatial model:
  - **Forward (`N -> N+1`):** Old page slides out to the **right** (`translateX(100%)`); new page slides in from the **left** (`translateX(-100%)`).
  - **Backward (`N -> N-1`):** Old page slides out to the **left** (`translateX(-100%)`); new page slides in from the **right** (`translateX(100%)`).
- Animate `transform` / `opacity` only, duration `0.35s ease-in-out`.
- Mandatory fallback: if `!document.startViewTransition`, invoke `update()` synchronously without animation.
- Mandatory accessibility gate: `@media (prefers-reduced-motion: reduce)` disables all slide animations.

### C. Responsive Data Tables (`responsive-table`)
- Every table uses semantic `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<th scope="col">`, and `<th scope="row">`.
- Wrapped in `<div tabindex="0" role="region" aria-labelledby="..." class="table-wrapper">` with `container-type: inline-size`.
- Sticky headers on desktop; below `@container (width < 560px)`, rows convert to stacked cards with CSS custom-property column labels injected via `td::before`.

## 4. Key Arabic UI Labels

| Key | Arabic Label |
| :--- | :--- |
| App Title | `أمن الحاسب: دليلك التفاعلي لحماية البيانات والأنظمة الرقمية` |
| Next / Prev | `الصفحة التالية` / `الصفحة السابقة` |
| TOC Button | `الفهرس` |
| Settings Button | `إعدادات القراءة` |
| Theme Options | `النظام` / `فاتح` / `داكن` |
| Font Scale | `حجم الخط` |
| Progress Label | `تقدم الإتقان` |
| Print / PDF | `نسخة PDF التفاعلية / طباعة` |
| Check Answer | `تحقق من الإجابة` |
| Reset Lab | `إعادة المحاولة` |

## 5. Anti-Slop Hard Gates (`anti-slop-master` Module C)
- **Forbidden:** purple/neon gradients, glowing drop shadows, glassmorphism card stacking, pill badges or eyebrow tags above every heading, decorative emoji icons as UI chrome, side-accent stripes on every sibling card, and fabricated metrics.
- **Restraint:** thin `1px` borders (`--border`), calm ivory/white surfaces, flat clean typography, and purposeful color coding strictly limited to functional categories (Pine = structure/cover, Navy = technical content, Emerald = assessment/correct, Terracotta = activity/alert/error).
- **Mayer Coherence Principle:** Every interactive control, diagram, or animation must directly serve one of the 8 operational learning objectives.

## 6. Accessibility (`WCAG 2.1 AA/AAA`) & Print Parity
- Descriptive Arabic `alt` text on all logos and diagrams (`diag_cia_triad.png`, `diag_malware_map.png`, `diag_backup_321.png`).
- Non-color indicators always paired with color (`✓` / `✗` / explicit Arabic text labels).
- Keyboard shortcuts (disabled while typing inside `<input>`/`<textarea>`): `ArrowLeft` advances (`N -> N+1`), `ArrowRight` goes back (`N -> N-1`), `Escape` closes open dialogs.
- Visible `:focus-visible` outline (`2px solid var(--brand-pine)`, `outline-offset: 2px`).
- Live feedback announcements via `aria-live="polite"` on quizzes and lab results.
- `@media print`: `@page { size: A4 portrait; margin: 12mm; }`, hides navigation chrome, renders all 15 `.book-page` elements cleanly one per A4 sheet (`break-after: page`), preserving light ivory/white readability regardless of active Dark Mode.
