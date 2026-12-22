# Guardrailed AI Study Assistant Design Spec

Date: 2026-12-22
Project: Computer Security Interactive e-Booklet (`أمن الحاسب: دليلك التفاعلي لحماية البيانات والأنظمة الرقمية`)
Hosting Target: Unified Cloudflare Pages (`sec-booklet` -> `https://sec-booklet.pages.dev`)

## 1. Goals
- Provide a curriculum-grounded Arabic AI study assistant inside the 15-page interactive booklet without sacrificing zero-CDN offline usability.
- Work online from **every** entry point: Cloudflare Pages (`*.pages.dev`), GitHub Pages, and the standalone offline HTML5 bundle opened via `file://` whenever internet is available.
- Work offline on any device with zero console errors by falling back to a lightweight, zero-dependency Arabic lexical search engine over `window.BOOKLET_DATA`.
- Keep all system prompts, curriculum rules, and `GEMINI_API_KEY` strictly server-side inside Cloudflare Pages Functions and Secrets.

## 2. Architecture
- **Frontend (`src/scripts/ai_assistant.js`):**
  - Registers via existing `window.BOOKLET_HOOKS.registerAssistant(mountFn)` into `[data-ai-assistant-slot]`.
  - Adds a header button (`#assistant-open`, `المساعد الذكي`) before `#settings-open`.
  - Opens a non-blocking RTL side drawer (`#assistant-panel`) styled with existing Cobalt & Teal design tokens (light/dark mode aware, hidden in `@media print`).
  - Reads active page context via `booklet:pagechange` and `getCurrentPage()` to update 3 tailored starter suggestion chips per page.
  - Endpoint routing:
    - Same-origin `/api/tutor` on `*.pages.dev`, `localhost`, and `127.0.0.1`.
    - Absolute `https://sec-booklet.pages.dev/api/tutor` on `file://`, GitHub Pages, or other origins.
    - Never pings the network on initial page load (`file://` opens with 0 failed requests).
  - Keeps rolling in-memory conversation history (max 6 turns sent per request).
  - Renders clickable page-jump chips (`ص N` -> `BookletRouter.goToPage(n)`) and web citation links (`rel="noopener noreferrer" target="_blank"`).
- **Offline Arabic Lexical Fallback (inside `src/scripts/ai_assistant.js`):**
  - Triggered automatically when `navigator.onLine === false`, network request fails/times out (10s timeout), or server returns `503`.
  - Normalizes Arabic text (`أإآ -> ا`, `ة -> ه`, `ى -> ي`, strips diacritics/punctuation) and matches Arabic + English cybersecurity terms (`CIA`, `SHA-256`, `NIST`, `3-2-1`, `Vishing`, `MFA`, `EDR`, `TLS`, `AES`, `RSA`, `RBAC`, `DDoS`, `Rootkit`, `Ransomware`).
  - Returns relevant concept excerpts from the 15-page booklet, Socratic guidance on quiz/activity pages, clickable page links, and a quiet offline badge.
- **Backend (`functions/api/tutor.js` + `functions/_lib/booklet_context.js`):**
  - Cloudflare Pages Function handling `OPTIONS` (CORS preflight) and `POST` requests.
  - CORS allows `Origin: null` (`file://`), `https://sec-booklet.pages.dev`, `https://*.sec-booklet.pages.dev`, `https://alishaqrany.github.io`, `http://localhost:*`, and `http://127.0.0.1:*` (no cookies/credentials).
  - Validates body size (`<= 12 KB`), JSON syntax, `message` (`1..600` chars), `currentPage` (`1..15`), and `history` (max 6 sanitized turns). Ignores any client-sent `systemInstruction` or `tools`.
  - Sliding-window in-memory per-IP rate limit (20 requests / 5 minutes).
  - Calls Gemini Interactions API (`@google/genai`, `model: 'gemini-4-hydrogen'`, `store: false`, `tools: [{ type: 'google_search' }]`, `generation_config: { max_output_tokens: 600, temperature: 0.3 }`) with strict server-side `system_instruction`.
  - Returns `{ reply, citations, pageRefs, mode: 'online' }`.

## 3. Pedagogical Guardrails
- Prioritize the 15-page booklet content and cite pages in `[ص N]` format.
- Allow `google_search` only for supplementary up-to-date explanations strictly inside Computer Security / Cybersecurity scope.
- Politely decline off-topic questions and guide the student back to the booklet.
- On activity/assessment pages (`3, 6, 8, 10, 13, 14`), use Socratic hints and guiding questions instead of revealing raw answer keys on the first turn.

## 4. Security & Privacy
- `GEMINI_API_KEY` stored exclusively in Cloudflare Pages Secrets (never in `wrangler.toml`, git, or HTML bundles).
- `store: false` disables server-side conversation persistence on Google servers.
- Client renders all text via safe escaping/DOM text nodes (no raw `innerHTML` of untrusted strings).
- External dependencies installed locally in `package.json` only (zero global installs, zero runtime CDNs).

## 5. Borrowed Principles from Ali AI v3.3.0
- Strict server-side `system_instruction` isolation.
- Auto-context detection per active page with dynamic suggestion chips.
- Lightweight Arabic normalized lexical fallback for true offline resilience.
- Strict Cloudflare Secrets hygiene.
- Intentionally omitted: D1/R2/Vectorize databases, admin dashboard, Telegram bot, multi-provider gateway, and external CDN renderers.
