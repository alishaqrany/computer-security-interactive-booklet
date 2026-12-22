# Execution Ledger — Interactive e-Booklet v2.0: Computer Security («أمن الحاسب»)

- Current Version: **v2.2 Noise-Stripped Reader & Collapsible Sidebar** (Luminous Academic Cobalt & Cyber Teal)
- Plan: `docs/DESIGN.md` & Rebuild Plan v2.0
- Status:
  - [x] 5 bespoke daylight editorial illustrations generated, inspected, cropped & optimized (`177 KB` total)
  - [x] Complete Cobalt/Teal token overhaul (`light-dark()`), zero solid dark bars, compact scrollbar-free sidebar, unified footer
  - [x] Authentic textbook cover (NO Word spec table) & Page 2 visual roadmap + SVG icon legend (ZERO `[...]` brackets)
  - [x] 4 interactive theme-aware vector SVG diagrams (Domains Venn, CIA Triangle, 7-Class Malware + NIST, Fixed RTL 3-2-1)
  - [x] All dropped spec items restored (pre-diagnostic, 5-scenario drag/tap match, 90s visual theater, 3-way malware comparator, 60s incident timeline, Spear Phishing worked example, smartphone Vishing sim, 120s TOTP/TLS/FW walkthrough, Q4s/Q3-Q4, dual Activity 1, interactive readiness checklist)
  - [x] Deep anti-slop & Bidi cleanup: removed pill/eyebrow chrome, 23 middle dots, meta-jargon (`بديل فيديو أوفلاين`, `موثقة وفق APA 7`), flex-item `<bdi>` paren gaps, glued `و`+ASCII reversals, duplicate P14 heading, SaaS TOC active box; fixed `storage.js` schema guards, `router.js` hashchange guard, `assessments.js` shortItems reset, drawer focus, tooltip fallback, case-insensitive `</script>` escape
  - [x] v2.2 noise reduction & collapsible sidebar: stripped redundant subtitles/intros (`أربعة مشاهد متسلسلة...`, P14 exam intro, empty pre-action banners, bloated activity headers, fake `00:45`/`عرض تسلسل ٦٠ ثانية`, pager hint, header shield box/subtitle, `١٥ ص`, repeated `✓` TOC spam); built slim `48px` auto-hiding header + desktop collapsible sidebar (`552px` tall, zero scrollbar at `1280×720`, `minmax(0, 1fr)` full-width collapsed reader)
  - [x] Single-file offline HTML5 bundle (`828.2 KB`), `dist/web/index.html`, and 15-page Interactive PDF (`1182.3 KB`, `0px` overflow on ALL 15 pages, `71` `GOTO` links, `12` `URI` links, `24` `AcroForm` widgets)
  - [x] `28/28` unittest + Playwright tests OK (verified collapse fix via targeted `12/12` + `MAIN_W_COLLAPSED: 1280`) | `scan_slop.py` CLEAN | WCAG 2.1 `856/856` light & `856/856` dark (`0` violations) | `0` mobile 360px overflow
  - [x] Deployed publicly to GitHub Pages (`https://alishaqrany.github.io/computer-security-interactive-booklet/`, HTTP 200 verified) with live HTTPS QR codes (`12` `LINK_URI` + `71` `LINK_GOTO` in `1182.3 KB` Interactive PDF)
  - [ ] Task 9 (Deferred Phase 2): Guardrailed AI Study Assistant (`/api/tutor` on Cloudflare Pages Functions); hook `window.BOOKLET_HOOKS.registerAssistant` ready
