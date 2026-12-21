# Execution Ledger — Interactive e-Booklet: Computer Security («أمن الحاسب»)

Plan: `docs/2026-12-21-interactive-booklet-production-plan.md`
Spec: `docs/DESIGN.md`
Execution mode: Native (`superpowers:executing-plans`), with TDD (`unittest` + `Playwright`) per task.

## Pre-flight Interface Scan
- Task 1 (`booklet_content.js`, `links_config.json`) -> Tasks 2, 3, 4, 5, 6, 7: `window.BOOKLET_DATA` (`meta`, `objectives[8]`, `pages[15]`, `units`, `activities`, `quizzes`, `feedbackKey`, `references[7]`) and `build/links_config.json` (`mode`, `baseUrl`, `pdfFileName`, `routes[]`). Aligned.
- Task 2 (`storage.js`, `router.js`, `app.js`) -> Tasks 3, 4, 5: `loadState()`, `saveState(patch)`, `parseHash()`, `goToPage(num, opts)`, `window.BOOKLET_HOOKS.registerAssistant(fn)`. Aligned.
- Tasks 3 & 4 (`labs_u1_u2.js`, `labs_u3_u4.js`) -> Task 5 & `app.js`: `mountCiaExplorer`, `mountSha256Lab`, `mountUnit1Storyboard`, `mountMalwareExplorer`, `mountIncidentDrill`, `mountPhishingLab`, `mountVishingSimulator`, `mountPasswordLab`, `mountFirewallEdrToggle`, `mountBackup321Validator`. Aligned.
- Task 6 (`qr_gen.py`, `bundle_html.py`) -> Task 7 (`build_interactive_pdf.py`): single-file HTML5 bundle + `assets/qr/*.png` + `build/links_config.json`. Aligned.

## Rulings
- Ruling: Initialize local git repo inside `إنتاج الكتيب التفاعلي/` with `.gitignore` — gives clean task-by-task commits and easy rollback without touching parent college folders or pushing remotely — cost if wrong: none (purely local `.git`).
- Ruling: Use Python stdlib `unittest` instead of `pytest` — `pytest` is not installed and global installs require explicit user consent — cost if wrong: slightly more verbose assertions.
- Ruling: Keep `links_config.json` set to `mode: "local"` with `baseUrl: ""` until user signs in to Cloudflare Pages or GitHub Pages — no external publish without explicit auth/consent — QR codes use a clear deep-link placeholder URL (`https://booklet.example.invalid/#page=N&lab=ID`)? Wait: NO fabricated domains! Instead when `baseUrl` is empty, generate QR encoding a safe RFC 2606-compliant placeholder OR informative offline text payload (`BOOKLET:AMN-ALHASEB#page=N&lab=ID`) + clear caption explaining it switches to live HTTPS URL instantly upon setting `baseUrl` and re-running `build/qr_gen.py` + `build/build_interactive_pdf.py`. Cost if wrong: phone camera shows booklet route code text rather than opening a live URL until deployed; avoids dead 404 domains.
- Ruling: Recommend Cloudflare Pages (with Functions for Phase 2 AI tutor secret isolation) over GitHub Pages; keep Phase 1 static HTML5 compatible with both. Defer Phase 2 AI assistant (Task 9) with clean `window.BOOKLET_HOOKS.registerAssistant` extension hook and zero fake UI buttons.

## Progress
- [x] Task 1: Data schema & links config (5/5 unittest passed)
- [x] Task 2: RTL HTML5 shell, router, theme, drawer, responsive tables (4/4 Playwright tests passed; Ruling: synchronous currentPage + skipTransition avoids race on rapid ArrowLeft/ArrowRight)
- [x] Task 3: Unit 1 & 2 interactive labs (CIA, SHA-256, Storyboard, Malware, NIST Incident Drill) (3/3 Playwright tests passed)
- [x] Task 4: Unit 3 & 4 interactive labs (Phishing hotspots, Vishing sim, Password Entropy, Firewall/EDR, 3-2-1 validator) (3/3 Playwright tests passed)
- [x] Task 5: Activities, formative/final quizzes, progress persistence, feedback key, print CSS (2/2 Playwright tests passed; full suite 17/17 green)
- [x] Task 6: Single-file offline HTML5 bundle + pure-Python QR generator (3/3 Playwright/bundle tests passed; 1254.9 KB offline bundle, 0 console errors, 12 ISO 18004 QR PNGs)
- [x] Task 7: Companion 15-page Interactive PDF (`GOTO_links=67`, `AcroForm_widgets=20`, 12 ISO 18004 QR PNGs, 1456.1 KB; compact print density calibrated for P7/P10/P14/P15)
- [x] Task 8: Quality gate (anti-slop `CLEAN` on `src/` & `build/`, WCAG 2.1 `894/894` light & `894/894` dark contrast checks with `0` violations, `0` mobile overflow at `360px` across P1–P15, `23/23` unittest/Playwright green, honest 25-criterion evaluation `46/50` in `docs/self_evaluation_report.md`)
- [ ] Task 9: Deferred Phase 2 (Guardrailed AI Study Assistant spec documented; `window.BOOKLET_HOOKS.registerAssistant` ready)
