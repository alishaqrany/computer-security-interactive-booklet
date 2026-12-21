# Execution Ledger — Interactive e-Booklet v2.0: Computer Security («أمن الحاسب»)

- Current Version: **v2.1 Anti-Slop & Bidi Editorial Polish** (Luminous Academic Cobalt & Cyber Teal)
- Plan: `docs/DESIGN.md` & Rebuild Plan v2.0
- Status:
  - [x] 5 bespoke daylight editorial illustrations generated, inspected, cropped & optimized (`177 KB` total)
  - [x] Complete Cobalt/Teal token overhaul (`light-dark()`), zero solid dark bars, compact scrollbar-free sidebar, unified footer
  - [x] Authentic textbook cover (NO Word spec table) & Page 2 visual roadmap + SVG icon legend (ZERO `[...]` brackets)
  - [x] 4 interactive theme-aware vector SVG diagrams (Domains Venn, CIA Triangle, 7-Class Malware + NIST, Fixed RTL 3-2-1)
  - [x] All dropped spec items restored (pre-diagnostic, 5-scenario drag/tap match, 90s visual theater, 3-way malware comparator, 60s incident timeline, Spear Phishing worked example, smartphone Vishing sim, 120s TOTP/TLS/FW walkthrough, Q4s/Q3-Q4, dual Activity 1, interactive readiness checklist)
  - [x] Deep anti-slop & Bidi cleanup: removed pill/eyebrow chrome, 23 middle dots, meta-jargon (`بديل فيديو أوفلاين`, `موثقة وفق APA 7`), flex-item `<bdi>` paren gaps, glued `و`+ASCII reversals, duplicate P14 heading, SaaS TOC active box; fixed `storage.js` schema guards, `router.js` hashchange guard, `assessments.js` shortItems reset, drawer focus, tooltip fallback, case-insensitive `</script>` escape
  - [x] Single-file offline HTML5 bundle (`828.3 KB`), `dist/web/index.html`, and 15-page Interactive PDF (`1220.2 KB`, `0px` overflow on ALL 15 pages, `71` `GOTO` links, `24` `AcroForm` widgets)
  - [x] `27/27` unittest + Playwright tests OK | `scan_slop.py` CLEAN | WCAG 2.1 `859/859` light & `859/859` dark (`0` violations) | `0` mobile 360px overflow
  - [ ] Task 9 (Deferred Phase 2): Guardrailed AI Study Assistant (`/api/tutor` on Cloudflare Pages Functions); hook `window.BOOKLET_HOOKS.registerAssistant` ready
