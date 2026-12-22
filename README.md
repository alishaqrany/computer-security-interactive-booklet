# Computer Security Interactive e-Booklet («أمن الحاسب»)

15-page Arabic (`RTL`) interactive educational e-booklet on Computer Security prepared for 4th-year Computer Science students at the Faculty of Specific Education, Minia University (Academic Year 2026 / 2027).

- **Author:** Ali Shaqrany Mahmoud (علي شقراني محمود)
- **Supervisor:** Prof. Dr. Wafaa Ibrahim El-Desouki (أ.د/ وفاء إبراهيم الدسوقي)
- **Live HTML5 Booklet (GitHub Pages):** https://alishaqrany.github.io/computer-security-interactive-booklet/
- **Offline Single-File HTML5:** [`dist/الكتيب-التفاعلي-أمن-الحاسب.html`](dist/الكتيب-التفاعلي-أمن-الحاسب.html)
- **Companion Interactive PDF (15 pages, AcroForm + live HTTPS QR):** [`dist/الكتيب-التفاعلي-أمن-الحاسب.pdf`](dist/الكتيب-التفاعلي-أمن-الحاسب.pdf)

## Highlights
- Fully offline single-file HTML5 bundle (`file://` compatible, zero external runtime CDNs) with light/dark mode (`light-dark()`), collapsible scrollbar-free desktop sidebar, mobile scroll-snap navigation drawer, font scaling, and RTL View Transitions.
- 5 bespoke editorial illustrations and 4 interactive theme-aware vector SVG diagrams (Security Domains, CIA Triad, 7 Malware Classes + NIST response, 3-2-1 Backup).
- Interactive labs: live FIPS 180-4 SHA-256 avalanche lab, 5-scenario CIA drag/tap match, 4-scene visual explainer, 7-class malware explorer and 3-way comparator, NIST incident-response drill, 5-flag phishing inspector with URL popover tooltip, Vishing call simulator, password entropy calculator, Firewall vs. EDR toggle, TOTP/TLS/Firewall walkthrough, and 3-2-1 backup validator.
- Auto-graded unit quizzes (Units 1–4), analytical short-answer items, comprehensive final exam with case study, mastery dashboard, and 7 verified references.
- 15-page companion A4 Interactive PDF with 67 internal `LINK_GOTO` links, 12 live `LINK_URI` links, 24 `AcroForm` widgets, and 12 ISO/IEC 18004 QR codes linked to the live GitHub Pages URLs.

## Build & Test
Requires Python 3.13 with `playwright` (Chromium), `pymupdf`, `pillow`, `arabic-reshaper`, and `python-bidi`:

```powershell
python build/build_interactive_pdf.py
python -m unittest discover -s tests -p "test_*.py" -v
```

## Project Layout
- `src/` — HTML shell, CSS tokens/layout/components/print, content store (`booklet_content.js`), and interactive lab/assessment scripts.
- `assets/` — University/faculty logos, 5 optimized illustrations, and generated ISO 18004 QR PNGs.
- `build/` — `links_config.json`, pure-Python QR generator (`qr_gen.py`), offline bundler (`bundle_html.py`), and Interactive PDF builder (`build_interactive_pdf.py`).
- `dist/` — Built offline HTML5 bundle, `dist/web/` GitHub Pages deploy directory, and 15-page Interactive PDF.
- `tests/` — Schema, reader shell, lab, assessment, bundle/QR, PDF integrity, and anti-slop/Bidi tests.
- `docs/` — Design system (`DESIGN.md`), self-evaluation report, production plan, and progress ledger.
