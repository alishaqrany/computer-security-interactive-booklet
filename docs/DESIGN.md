# DESIGN.md — Interactive e-Booklet v2.0: Computer Security («أمن الحاسب»)

## 1. Visual Direction & Color System
Direction: **Luminous Academic Cobalt & Cyber Teal** — bright, trustworthy, publication-grade digital textbook (zero muddy black/dark-green bars, zero neon purple AI tropes).

| Token | Light Mode | Dark Mode | Role |
| :--- | :--- | :--- | :--- |
| `--bg-page` | `#F1F5FA` | `#0B1220` | Soft cool reading desk behind book sheet |
| `--bg-surface` | `#FFFFFF` | `#111C2E` | Crisp page sheet and card interiors |
| `--bg-subtle` | `#F8FAFC` | `#18263C` | Zebra rows and secondary boxes |
| `--bg-tint-blue` | `#EFF6FF` | `#15253E` | Table headers, technical & media panels |
| `--bg-tint-teal` | `#F0FDFA` | `#102B2B` | Interactive labs & SVG diagram callouts |
| `--bg-tint-amber` | `#FFFBEB` | `#292112` | Applied activities & worked highlights |
| `--bg-tint-emerald` | `#ECFDF5` | `#0E2921` | Quizzes & verified correct states |
| `--bg-tint-crimson` | `#FEF2F2` | `#2D141C` | Phishing alerts, incident drill & error states |
| `--border` | `#DCE4EE` | `#263954` | Hairline rules and card borders |
| `--border-strong` | `#B8C7DA` | `#3B5275` | Focused/active borders |
| `--text-main` | `#1E293B` | `#F1F5F9` | Primary body copy (`> 12:1` contrast) |
| `--text-muted` | `#475569` | `#94A3B8` | Captions, metadata, helper labels (`> 6:1`) |
| `--brand-primary` | `#1D4ED8` | `#60A5FA` | Royal Cobalt primary brand & CTAs |
| `--brand-sapphire` | `#1E3A8A` | `#93C5FD` | Display headings & table headers |
| `--brand-teal` | `#0F766E` | `#2DD4BF` | Cyber Teal interactive labs & vector visuals |
| `--brand-emerald` | `#047857` | `#34D399` | Formative quizzes & correct state |
| `--brand-amber` | `#B45309` | `#FBBF24` | Applied activities & key takeaways |
| `--brand-crimson` | `#BE123C` | `#FB7185` | Red flags, warnings & error state |

### Modern Web Guidance Patterns Applied
- `dark-mode-toggle`: `<meta name="color-scheme" content="light dark">` + FOUC guard + `light-dark()` tokens + 3-state selector inside Settings dialog + cross-tab `storage` sync.
- `customize-scrollbar-color-and-thickness`: Standard `scrollbar-width: thin` and `scrollbar-color` with `@supports not (scrollbar-color: auto)` WebKit fallback.
- `progress`: Custom `<progress>` with `appearance: none`, `overflow: clip`, separate WebKit/Moz fill rules, and zero fallback text inside `<progress>`.
- `tabs`: Single-row horizontally scrollable `[role="tablist"]` with `aria-selected` underline pseudo-element indicator (`WCAG 1.4.1`), `role="tabpanel"`, `hidden="until-found"`, and Left/Right/Home/End keyboard handling.
- `tooltip`: Native `popover="hint"` URL inspection tooltip in the Phishing lab with `@supports (position-area: block-start)` progressive enhancement.
- `navigation-drawer`: Native `<dialog class="Drawer">` scroll-snap mobile sheet with RTL backdrop math and focus restoration.
- `directional-navigation-transitions`: Arabic book RTL View Transitions (`ArrowLeft` forward, `ArrowRight` backward), gated behind `prefers-reduced-motion`.
- `responsive-table`: `@container (width < 560px)` stacked mobile cards with column labels via `::before`.

## 2. Anti-Slop & Instructional Rules
- **Cover Page:** Authentic two-column published textbook cover with bespoke editorial artwork (`cover_cyber_book.jpg`), 4 clickable unit preview cards, and slim bottom colophon — NO Word planning specification table.
- **No Square-Bracket or Pill/Middle-Dot Chrome:** ZERO literal `[شكل توضيحي مدمج]` brackets, ZERO pill/eyebrow bubbles (`.cover-eyebrow` and `.unit-tag` are plain unboxed metadata text), ZERO `·` middle-dot separators, and ZERO exposed spec meta-jargon (`بديل فيديو أوفلاين`, `موثقة وفق APA 7`).
- **Editorial TOC & Clean Panel Hierarchy:** Active sidebar item uses a quiet `3px` `border-inline-start` cobalt rail (no all-around bordered pill). Neutral `.panel` frames use crisp hairline borders; `2px` top accent stripes are reserved for labs, activities, quizzes, and alerts.
- **Bidi-Safe Headings:** Text inside flex containers (`.panel-head`, `.subhead`, `figcaption`) is wrapped in a single `<span>` so `<bdi dir="ltr">` terms never trigger flex-item gaps around parentheses. Arabic `و` is never glued directly onto ASCII acronyms or `3-2-1`.
- **No Solid Dark Bars:** Table and panel headers use soft semantic tints (`--bg-tint-*`) with bold colored headings and subtle borders.
- **Single Unified Footer:** Screen mode renders ONE book pagination bar; print mode swaps to a clean running footer above the `21mm` QR/navigation bridge strip.
- **Collapsible Scrollbar-Free Sidebar & Slim Auto-Hiding Header:** Slim `48px` header (`content-first-noise-reduction`) holds `[الفهرس]` toggle, title, progress bar, and Settings; hides smoothly while scrolling down (`@container scroll-state` with scroll-direction fallback). Desktop sidebar (`236px`) fits all 15 pages in `~552px` height (zero scrollbar at `1280×720`), drops `١٥ ص` and repeated `✓` checkmarks, uses quiet muted group labels, collapses cleanly to `minmax(0, 1fr)` full-width reading mode (persisted in `localStorage`), and applies `scrollability-affordance-hints` edge shadows if zoomed.
- **Exact Constraints:** 15 pages, 7 verified references, zero `الدبلوم المهني`, zero external runtime CDNs, `window.BOOKLET_HOOKS.registerAssistant` preserved with zero fake UI buttons.
