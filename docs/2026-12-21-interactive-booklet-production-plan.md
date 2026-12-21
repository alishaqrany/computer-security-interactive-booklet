# خطة إنتاج الكتيب الإلكتروني التفاعلي «أمن الحاسب»: المسار المزدوج (HTML5 + Interactive PDF)

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** بناء كتيب تعليمي تفاعلي عربي (`RTL`) من **15 صفحة** حول موضوع **«أمن الحاسب»** بالمسار المزدوج: (1) نسخة **`HTML5` تفاعلية مستقلة** تعمل أوفلاين بالكامل (ملف واحد) وجاهزة للنشر عبر `GitHub Pages`، و(2) نسخة **`Interactive PDF` مصاحبة** مطابقة في الهوية وعدد الصفحات (`15 صفحة`) ومرتبطة بها ثنائياً عبر روابط داخلية وحقول كتابة ورموز `QR` عميقة التوجيه.

**Architecture:** مصدر بيانات واحد (`src/data/booklet_content.js`) يحتوي على الصفحات الـ 15 والأهداف الثمانية والأنشطة والاختبارات ومفتاح التغذية الراجعة والمراجع الموثقة، يُبنى منه:
1. واجهة قراءة ويب حديثة (`src/` + `assets/`) تُجمَّع بواسطة `build/bundle_html.py` إلى ملف `HTML5` واحد مستقل (`dist/الكتيب-التفاعلي-أمن-الحاسب.html`) ونسخة ويب للنشر (`dist/web/index.html`).
2. ملف `PDF` مصاحب (`dist/الكتيب-التفاعلي-أمن-الحاسب.pdf`) يُطبع من نفس الصفحات الـ 15 عبر `Playwright Chromium` (`@media print` بمقاس `A4`) ثم يُعالج بـ `PyMuPDF` لإضافة روابط `LINK_GOTO` الداخلية، وحقول `AcroForm` القابلة للكتابة، ورموز `QR` وروابط `LINK_URI` الموجهة مباشرة إلى المختبرات والاختبارات في نسخة `HTML5`.

**Tech Stack:** HTML5، CSS حديث (`light-dark()`, `@container`, View Transitions, `<dialog>`)، Vanilla ES2023 JS (بلا مكتبات `CDN` خارجية في الملف النهائي)، Python 3.13 (`playwright`, `pymupdf`, `PIL`, `unittest`)، Node 24، استضافة **Cloudflare Pages** (موصى بها لأنها تدعم Functions لوكيل الذكاء الاصطناعي في المرحلة الثانية) أو **GitHub Pages** (`gh` CLI) للنشر الثابت.

**Spec:**
- مواصفات التصميم والإتاحة: `docs/DESIGN.md`
- المحتوى العلمي المعتمد (15 صفحة): `../محتوى الكتيب التفاعلي - أمن الحاسب (المحتوى والأنشطة والتقويم البنائي).docx`
- بطاقة التقييم التحليلية (25 معياراً / 50 درجة): `../المهمة الأولى/بطاقة تقييم محتوى وتصميم الكتيب الإلكتروني التفاعلي.docx`

---

## Global Constraints

- **عدد الصفحات:** **15 صفحة بالضبط** (ضمن شرط 10–15 صفحة) في نسختي `HTML5` و`Interactive PDF` بتطابق 1:1 (`PDF ص N` = `HTML5 #page=N`).
- **الفئة المستهدفة:** `طلاب الفرقة الرابعة حاسب آلي — كلية التربية النوعية، جامعة المنيا`.
- **البيانات التعريفية:** إعداد الباحث `علي شقراني محمود` | إشراف `أ.د/ وفاء إبراهيم الدسوقي` | العام الجامعي `٢٠٢٦ / ٢٠٢٧م`. يُمنع ورود عبارة `الدبلوم المهني` في أي ملف.
- **المراجع الموثقة فقط (7 مراجع):** `خميس (٢٠١٥)`، `عزمي (٢٠١٥)`، `Clark & Mayer (2023)`، `Mayer (2021)`، `NIST (2024)`، `Stallings & Brown (2018)`، `W3C (2018)`.
- **التشغيل أوفلاين:** صفر روابط `CDN` وقت التشغيل في `dist/الكتيب-التفاعلي-أمن-الحاسب.html`؛ الصور والشعارات والمخططات مدمجة بصيغة `base64`.
- **أدوات النظام:** الاعتماد على الأدوات المثبتة محلياً فقط (`Python 3.13`, `playwright`, `pymupdf`, `PIL`, `Node 24`, `gh`) دون تثبيت حزم عامة جديدة إلا بعد موافقة المستخدم.
- **جودة التصميم والصياغة:** الالتزام الصارم بضوابط `docs/DESIGN.md` وفاحص `anti-slop-master` (`scan_slop.py`) ومعايير `WCAG 2.1 AA/AAA`.

---

## Review Focus

1. **تعطّل `window.crypto.subtle` عند فتح الملف محلياً عبر `file://`:** تحجب متصفحات Chrome/Edge واجهة Web Crypto في السياقات غير الآمنة؛ الحل: تنفيذ دالة `sha256Hex(text)` نقية بـ JavaScript كمسار بديل متزامن واختبارها مقابل متجه الاختبار القياسي (`"abc"` → `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`) في المهمة 3.
2. **انقلاب اتجاه الأسهم والانتقالات في الكتيب العربي (`RTL`):** التقدم للأمام (`N → N+1`) يتم بزر `ArrowLeft` مع خروج الصفحة القديمة لليمين ودخول الجديدة من اليسار، والرجوع (`N → N-1`) بزر `ArrowRight`؛ يُثبت ذلك باختبار Playwright في المهمة 2.
3. **هشاشة روابط `QR` بين الوضع المحلي والأونلاين:** وضع مسار `file://C:/...` داخل رمز `QR` يعطّله على الهواتف؛ الحل: ملف إعداد `build/links_config.json` يحتوي رابط `GitHub Pages` القابل للضبط (`https://<user>.github.io/<repo>/#page=N&lab=ID`) مع نص إرشادي بديل عند عدم الاتصال، واختبار قابلية توليد وقراءة الرموز في المهمة 6.
4. **كسر تطابق الـ 15 صفحة أثناء طباعة `PDF`:** أي زيادة في ارتفاع صفحة واحدة تدفع المحتوى إلى صفحة 16؛ الحل: ميزانية ارتفاع ثابتة لكل `.book-page` في `@media print` مع فحص آلي `len(pymupdf.open(pdf)) == 15` وفحص بصري لجميع الصفحات الـ 15 في المهمة 7.
5. **تسريب الإجابات قبل المحاولة أو ضياع التقدم عند تحديث الصفحة:** حفظ التقدم عبر `localStorage` داخل `try/catch` (يعمل حتى عند حظر التخزين المحلي على `file://`)، وإخفاء التغذية الراجعة ومفتاح الحل حتى يختار المتعلم التحقق أو يفتح المراجعة، مع اختبار آلي لذلك في المهمة 5.

---

## مصفوفة الربط الثنائي بين `Interactive PDF` و`HTML5`

| صفحة الـ PDF | المحتوى والوظيفة في `PDF` | مسار الربط في `HTML5` | نوع التفاعل المضاف في الجسر |
| :--- | :--- | :--- | :--- |
| `ص ١` (الغلاف) | غلاف رسمي بشعاري الجامعة والكلية | `#page=1` | `QR` رئيس لفتح النسخة التفاعلية الكاملة + شارة حالة النشر |
| `ص ٢` (الإرشادات والفهرس) | دليل الاستخدام + فهرس الصفحات | `#page=2` | روابط `LINK_GOTO` داخلية للصفحات `١..١٥` + `QR` للفهرس التفاعلي |
| `ص ٣` (الهدف والأهداف) | الهدف العام + 8 أهداف + مصفوفة القياس | `#page=3` | روابط `LINK_GOTO` من جدول الأهداف إلى كل وحدة |
| `ص ٤` (وحدة ١: المفهوم) | مقارنة المجالات + مثلث `CIA` (`شكل ١`) | `#page=4&lab=cia` | `QR` لاستكشاف أضلاع المثلث تفاعلياً |
| `ص ٥` (وحدة ١: الآليات) | `AES/RSA/RBAC` + `SHA-256` + مثال محلول | `#page=5&lab=sha256` | `QR` + رابط مباشر لمحاكي `SHA-256` الحي |
| `ص ٦` (نشاط وتقويم ١) | حقول `AcroForm` قابلة للكتابة | `#page=6&quiz=u1` | `QR` للتصحيح الفوري ومطابقة المواقف |
| `ص ٧` (وحدة ٢: البرمجيات) | `Zero-Day` + `شكل ٢` + جدول 7 فئات | `#page=7&lab=malware` | `QR` لبطاقات استكشاف البرمجيات السبع |
| `ص ٨` (الاستجابة + نشاط/تقويم ٢) | بروتوكول `NIST` + حقول كتابة | `#page=8&lab=incident` | `QR` لمحاكي الاستجابة الفورية ذي الـ 4 خطوات + تقويم ٢ |
| `ص ٩` (وحدة ٣: التصيد) | 4 قنوات تصيد + `SPF/DKIM` + 5 علامات | `#page=9` | رابط داخلي لمختبر كشف التصيد في `ص ١٠` |
| `ص ١٠` (مثال + نشاط/تقويم ٣) | حقول كتابة لتحليل الرسالة المشبوهة | `#page=10&lab=phishing` | `QR` لمختبر البريد (5 نقاط نقر) + محاكي `Vishing` + تقويم ٣ |
| `ص ١١` (وحدة ٤: الحماية) | `Entropy` + `2FA` + `Firewall vs EDR` + `VPN` | `#page=11&lab=entropy` | `QR` لحاسبة إنتروبيا كلمة المرور وزمن الكسر + مبدّل `Firewall/EDR` |
| `ص ١٢` (النسخ الاحتياطي) | جدول الأنواع + `شكل ٣ (3-2-1)` | `#page=12&lab=backup321` | `QR` لمخطِّط ومدقِّق قاعدة `3-2-1` |
| `ص ١٣` (نشاط وتقويم ٤) | حقول كتابة لكلمات المرور وخطة `3-2-1` | `#page=13&quiz=u4` | `QR` للتصحيح الفوري وقائمة التحقق |
| `ص ١٤` (التقويم الشامل) | 5 `MCQ` + 4 صح/خطأ + دراسة حالة (حقل نصي) | `#page=14&quiz=final` | `QR` للاختبار الشامل ذي الدرجة التلقائية وشهادة الإتقان |
| `ص ١٥` (التغذية الراجعة والمراجع) | مفتاح الحل + 7 مراجع موثقة | `#page=15` | روابط `LINK_GOTO` لصفحات المراجعة + زر في `HTML5` للطباعة/فتح الـ `PDF` |

---

## هيكل الملفات المعتمد

```text
إنتاج الكتيب التفاعلي/
├── docs/
│   ├── DESIGN.md
│   └── 2026-12-21-interactive-booklet-production-plan.md
├── assets/
│   ├── logos/          (logo_minia_univ.png, logo_faculty.png)
│   ├── diagrams/       (diag_cia_triad.png, diag_malware_map.png, diag_backup_321.png)
│   ├── media/          (اختياري: مقاطع صوتية محلية خفيفة إن أُضيفت)
│   └── qr/             (تُولَّد آلياً في المهمة 6)
├── src/
│   ├── index.html      (الهيكل الأساسي للكتيب + إعدادات القراءة + الدرج)
│   ├── data/
│   │   └── booklet_content.js
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   └── print.css
│   └── scripts/
│       ├── crypto_sha256.js
│       ├── storage.js
│       ├── router.js
│       ├── labs_u1_u2.js
│       ├── labs_u3_u4.js
│       ├── assessments.js
│       └── app.js
├── build/
│   ├── links_config.json
│   ├── qr_gen.py
│   ├── bundle_html.py
│   └── build_interactive_pdf.py
├── tests/
│   ├── test_content_schema.py
│   ├── test_reader_shell.py
│   ├── test_labs_u1_u2.py
│   ├── test_labs_u3_u4.py
│   ├── test_assessments.py
│   ├── test_bundle_and_qr.py
│   └── test_pdf_integrity.py
└── dist/
    ├── الكتيب-التفاعلي-أمن-الحاسب.html
    ├── الكتيب-التفاعلي-أمن-الحاسب.pdf
    └── web/index.html
```

---

## خطة المهام التفصيلية (8 مهام قابلة للاختبار)

### Task 1: بناء مصدر البيانات الموحد وإعدادات الروابط (`booklet_content.js` + `links_config.json`)

**Files:**
- Create: `src/data/booklet_content.js`
- Create: `build/links_config.json`
- Test: `tests/test_content_schema.py`

**Interfaces:**
- Produces: كائن عام `window.BOOKLET_DATA` يضم:
  - `meta`: `{ title, subtitle, audience, researcher, supervisor, university, faculty, department, year, pageCount: 15 }`
  - `objectives`: مصفوفة من 8 كائنات `{ id, text, bloom, unit, measureRef, pages }`
  - `pages`: مصفوفة من 15 كائن صفحة `{ num: 1..15, unit, title, tocLabel, kind, labId?, quizId? }`
  - `quizzes`: `{ u1, u2, u3, u4, final }` مع `{ id, title, objectives, items: [{ id, type, stem, options?, answer, explanation, reviewPage }] }`
  - `activities`: `{ a1, a2, a3, a4 }`
  - `references`: 7 مراجع موثقة فقط.
- Produces: `build/links_config.json` بحقول `{ mode: "local" | "github_pages", baseUrl: "", pdfFileName: "الكتيب-التفاعلي-أمن-الحاسب.pdf", routes: [...] }`.

- [ ] **Step 1: كتابة اختبار التحقق من المخطط والمحتوى** في `tests/test_content_schema.py` يفحص: `len(pages) == 15`، `len(objectives) == 8`، تغطية كل هدف إجرائي في سؤال واحد على الأقل، `len(references) == 7`، خلو الملف تماماً من `الدبلوم المهني` و`حاسب الى` و`وتحتيه خط` والمراجع غير الموثقة.
- [ ] **Step 2: تشغيل الاختبار للتأكد من فشله قبل إنشاء الملفات:** `python -m pytest tests/test_content_schema.py -v` (أو تشغيل السكربت عبر `python tests/test_content_schema.py`).
- [ ] **Step 3: إنشاء `src/data/booklet_content.js` و`build/links_config.json`** باستخلاص المحتوى الكامل من النسخة المعتمدة (15 صفحة) مع الحفاظ على دقة المصطلحات التقنية والتوثيق داخل المتن.
- [ ] **Step 4: تشغيل `tests/test_content_schema.py` والتأكد من النجاح الكامل.**

---

### Task 2: بناء هيكل `HTML5` ومحرك القراءة `RTL` والإعدادات والجداول المتجاوبة

**Files:**
- Create: `src/index.html`
- Create: `src/styles/tokens.css`
- Create: `src/styles/layout.css`
- Create: `src/styles/components.css`
- Create: `src/scripts/storage.js`
- Create: `src/scripts/router.js`
- Create: `src/scripts/app.js`
- Test: `tests/test_reader_shell.py`

**Interfaces:**
- Consumes: `window.BOOKLET_DATA` من المهمة 1.
- Produces:
  - `storage.js`: `loadState() -> BookletState`, `saveState(patch) -> void` (محمية بـ `try/catch`).
  - `router.js`: `parseHash() -> { page: 1..15, lab: string|null, quiz: string|null }`, `goToPage(num, opts?: { lab?, quiz?, focus? }) -> void` تستخدم `document.startViewTransition({ update, types: [direction] })` مع بديل فوري عند غياب الدعم.

- [ ] **Step 1: كتابة `tests/test_reader_shell.py`** (Playwright) للتحقق من: `dir="rtl"` و`lang="ar"`، تبديل الثيم الثلاثي (`النظام`/`فاتح`/`داكن`) وتحديث `<meta name="color-scheme">`، حجم الخط (`90%`–`130%`)، فتح/إغلاق درج الفهرس (`<dialog>`) بـ `Escape`، عمل `ArrowLeft` للتالي و`ArrowRight` للسابق، القفز عبر `#page=5&lab=sha256`، وعدم وجود تمرير أفقي على عرض `360px` للجداول المتجاوبة.
- [ ] **Step 2: تنفيذ ملفات CSS والهيكل الأساسي والموجّه (`router.js`)** وفق مواصفات `docs/DESIGN.md` (خصائص منطقية، `light-dark()`، `scroll-snap`، `@container`).
- [ ] **Step 3: تشغيل `tests/test_reader_shell.py` والتأكد من نجاح جميع الفحوصات والتقاط لقطات `1440px` و`360px` للوضعين الفاتح والداكن.**

---

### Task 3: الوسائط التفاعلية ومختبرات الوحدتين الأولى والثانية

**Files:**
- Create: `src/scripts/crypto_sha256.js`
- Create: `src/scripts/labs_u1_u2.js`
- Modify: `src/styles/components.css`
- Test: `tests/test_labs_u1_u2.py`

**Interfaces:**
- Consumes: `goToPage` و`saveState` من المهمة 2، و`diag_cia_triad.png` و`diag_malware_map.png`.
- Produces:
  - `sha256Hex(text: string) -> string` (حساب متزامن نقي بـ JS يعمل حتى على `file://` دون الاعتماد على `crypto.subtle`).
  - `mountCiaExplorer(el)`, `mountSha256Lab(el)`, `mountUnit1Storyboard(el)` (لوحة شرح متدرجة من 4 مشاهد بديل فيديو أوفلاين + خيار قراءة صوتية عبر `speechSynthesis` إن توافر صوت عربي).
  - `mountMalwareExplorer(el)` (7 فئات)، `mountIncidentDrill(el)` (محاكي الاستجابة من 4 خطوات وفق `NIST` مع عواقب فورية لكل قرار خاطئ أو صحيح).

- [ ] **Step 1: كتابة `tests/test_labs_u1_u2.py`** للتحقق من:
  - `sha256Hex("abc")` يساوي `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad` في سياق `file://`.
  - تغيير حرف واحد داخل حقل النص يُغيّر أكثر من 40% من خانات البصمة الست عشرية (أثر الانهيار `Avalanche Effect`).
  - محاكي الاستجابة يرفض خيار «دفع الفدية» بتفسير علاجي ويكتمل فقط بعد ترتيب الخطوات الأربع الصحيحة (`عزل → توثيق → فحص آمن → استعادة وتغيير أسرار`).
- [ ] **Step 2: تنفيذ `crypto_sha256.js` و`labs_u1_u2.js` وتضمينها في الصفحات 4، 5، 7، 8.**
- [ ] **Step 3: تشغيل `tests/test_labs_u1_u2.py` والتحقق من النجاح.**

---

### Task 4: الوسائط التفاعلية ومختبرات الوحدتين الثالثة والرابعة

**Files:**
- Create: `src/scripts/labs_u3_u4.js`
- Modify: `src/styles/components.css`
- Test: `tests/test_labs_u3_u4.py`

**Interfaces:**
- Consumes: `saveState`، `diag_backup_321.png`.
- Produces:
  - `mountPhishingLab(el)` (نموذج بريد جامعي مزيف بـ 5 نقاط ساخنة قابلة للنقر تتحول للأخضر مع التفسير التقني وعداد `0/5`).
  - `mountVishingSimulator(el)` (نص محاكاة مكالمة تصيد صوتي متدرج بمؤشر تقدم وموجة صوتية `SVG` ونقطة قرار آمن).
  - `calculateEntropy(password: string) -> { bits, poolSize, label, crackTimeAr, tips[] }`.
  - `mountPasswordLab(el)`، `mountFirewallEdrToggle(el)`، `mountBackup321Validator(el)` (يتحقق من استيفاء 3 نسخ ووسيطين مختلفين ونسخة خارج الموقع).

- [ ] **Step 1: كتابة `tests/test_labs_u3_u4.py`** للتحقق من:
  - نقر جميع النقاط الخمس في مختبر التصيد يرفع العداد إلى `5/5` ويعرض شارة الإتمام.
  - `calculateEntropy("12345678").bits < 32` و`calculateEntropy("Minia#Sec2026!Lab").bits >= 80`.
  - مدقق قاعدة `3-2-1` يكشف غياب «النسخة خارج الموقع» ويعرض تنبيهاً محدداً.
- [ ] **Step 2: تنفيذ `labs_u3_u4.js` وتضمينها في الصفحات 9، 10، 11، 12، 13.**
- [ ] **Step 3: تشغيل `tests/test_labs_u3_u4.py` والتحقق من النجاح.**

---

### Task 5: الأنشطة والتقويم البنائي والختامي ومفتاح التغذية الراجعة وجسر الطباعة

**Files:**
- Create: `src/scripts/assessments.js`
- Create: `src/styles/print.css`
- Test: `tests/test_assessments.py`

**Interfaces:**
- Consumes: `window.BOOKLET_DATA.quizzes`, `window.BOOKLET_DATA.activities`, `storage.js`, `router.js`.
- Produces:
  - `mountActivity(el, activityId)` (مطابقة تفاعلية / حقول تحليل محفوظة تلقائياً + زر «اعرض نموذج الحل» بعد المحاولة).
  - `mountQuiz(el, quizId)` (تحقق فوري، تغذية راجعة تفسيرية `aria-live="polite"`، عدم إظهار الإجابة قبل النقر، زر قفز مباشر لصفحة المراجعة).
  - `mountFeedbackKey(el)` (تقرير الدرجات الشامل، نسبة الإتقان الكلية، وحالة الأهداف الثمانية).
  - `mountPdfBridgeButton(el)` (يفتح نسخة الـ `PDF` المصاحبة إن وُجدت أو يشغّل `window.print()`).

- [ ] **Step 1: كتابة `tests/test_assessments.py`** للتحقق من: عدم ظهور الحل الصحيح قبل الضغط على `تحقق من الإجابة`، حساب درجة التقويم الختامي بدقة، بقاء الإجابات محفوظة بعد إعادة تحميل الصفحة (`reload`)، وعمل زر «مراجعة ص ٧–٨» بتوجيه المتعلم مباشرة للصفحة 7.
- [ ] **Step 2: تنفيذ `assessments.js` و`print.css` (`@page { size: A4 portrait; margin: 12mm; }`).**
- [ ] **Step 3: تشغيل `tests/test_assessments.py` والتحقق من النجاح.**

---

### Task 6: حزم النسخة المستقلة أوفلاين وتوليد رموز `QR` والنشر الاختياري

**Files:**
- Create: `build/qr_gen.py`
- Create: `build/bundle_html.py`
- Test: `tests/test_bundle_and_qr.py`

**Interfaces:**
- Consumes: `build/links_config.json`, `src/**`, `assets/logos/*`, `assets/diagrams/*`.
- Produces:
  - `assets/qr/qr_p01.png` ... `qr_p14.png` (رموز `QR` عالية التباين بحجم `360x360px` عبر منفّذ Python خالٍ من التبعيات الخارجية أو مكتبة `PIL` + خوارزمية QR قياسية مُختبرة بفك التشفير).
  - `dist/الكتيب-التفاعلي-أمن-الحاسب.html` (ملف واحد مستقل أوفلاين بـ `base64` مضمّن).
  - `dist/web/index.html` (جاهز للرفع المباشر على `GitHub Pages`).

- [ ] **Step 1: كتابة `tests/test_bundle_and_qr.py`** للتحقق من: صفر روابط `http://` أو `https://` لـ `CDN` خارجي في ملف `HTML` المجمَّع، فتح `dist/الكتيب-التفاعلي-أمن-الحاسب.html` عبر `file://` في Playwright بصفر أخطاء `console` وصفر طلبات شبكة فاشلة، ووجود ملفات `QR` صالحة لكل نقطة ربط في المصفوفة.
- [ ] **Step 2: تنفيذ `build/qr_gen.py` و`build/bundle_html.py` وتشغيلهما.**
  - *ملاحظة:* إذا لم تُفعَّل استضافة `GitHub Pages` بعد، يُنشأ `QR` بنمط واضح قابل للتحديث الفوري عند تمرير `baseUrl` في `links_config.json` دون وضع مسارات `C:\` المحلية داخل الرموز.
- [ ] **Step 3: تشغيل `tests/test_bundle_and_qr.py` والتحقق من النجاح.**

---

### Task 7: توليد نسخة `Interactive PDF` المصاحبة وربطها ثنائياً بـ `HTML5`

**Files:**
- Create: `build/build_interactive_pdf.py`
- Test: `tests/test_pdf_integrity.py`

**Interfaces:**
- Consumes: `dist/الكتيب-التفاعلي-أمن-الحاسب.html`, `assets/qr/*.png`, `build/links_config.json`.
- Produces: `dist/الكتيب-التفاعلي-أمن-الحاسب.pdf` (**15 صفحة A4 بالضبط**) يتضمن:
  - مطابقة بصرية 1:1 لهوية `HTML5` مع إدماج المخططات الثلاثة والشعارين.
  - روابط `LINK_GOTO` داخلية في الفهرس (`ص ٢`) وشريط التنقل السفلي (`السابق` / `الفهرس` / `التالي`) وعمود المراجعة في `ص ١٥`.
  - حقول `AcroForm` نصية قابلة للكتابة في الأنشطة (`ص ٦، ٨، ١٠، ١٣`) ودراسة الحالة (`ص ١٤`).
  - رموز `QR` وروابط `LINK_URI` في الصفحات (`١، ٢، ٤، ٥، ٦، ٧، ٨، ١٠، ١١، ١٢، ١٣، ١٤`) تفتح المختبر أو الاختبار المقابل مباشرة في `HTML5`.

- [ ] **Step 1: كتابة `tests/test_pdf_integrity.py`** يفحص: `len(pdf) == 15`، وجود روابط `LINK_GOTO` صالحة تشير لصفحات بين `0..14`، وجود حقول `AcroForm` (`widgets > 0`)، وجود روابط `LINK_URI` صالحة عند تفعيل رابط أونلاين، وخلو النص المستخلص من `الدبلوم المهني`.
- [ ] **Step 2: تنفيذ `build/build_interactive_pdf.py`** (الطباعة بـ Playwright ثم الحقن التفاعلي بـ `PyMuPDF`).
- [ ] **Step 3: تشغيل `tests/test_pdf_integrity.py` وتصوير جميع الصفحات الـ 15 إلى `PNG` وفحصها بصرياً عبر `read_file`.**

---

### Task 8: بوابة الجودة النهائية والتقييم الذاتي وفق البطاقة (25 معياراً)

**Files:**
- Create: `docs/self_evaluation_report.md`

- [ ] **Step 1: تشغيل فاحص `anti-slop-master`:**
  `python "C:\Users\alial\.gemini\config\skills\anti-slop-master\scripts\scan_slop.py" "D:\الكلية\2026-2027\مشروع تطبيقي تانية دبلوم\المشروع الثاني\إنتاج الكتيب التفاعلي\src"`
- [ ] **Step 2: التحقق الشامل من `WCAG 2.1`** (نسب التباين في الوضعين الفاتح والداكن، التنقل بلوحة المفاتيح، النصوص البديلة لجميع الصور، وتخطيط الموبايل `360px`).
- [ ] **Step 3: كتابة تقرير تقييم موضوعي صادق مقابل الـ 25 معياراً في بطاقة التقييم** وتوضيح ما استُوفي بالكامل وما يتطلب إجراءً خارجياً (مثل رفع الويب لتفعيل روابط `QR` الحية على الهواتف).
- [ ] **Step 4: تقديم حزمة التسليم النهائية** (رابطا `HTML5` و`Interactive PDF` مع ملخص موجز لأهم نتائج الاختبارات).

---

### Task 9 (المرحلة الثانية — مؤجّلة لما بعد اكتمال الأساسيات): المساعد التعليمي الذكي المقيّد بالمحتوى

> **قرار الاستضافة:** يُفضَّل **Cloudflare Pages** على **GitHub Pages** عند تفعيل هذه المرحلة؛ لأن **GitHub Pages** ثابت تماماً ولا يستطيع إخفاء مفتاح `API`، بينما يتيح **Cloudflare Pages Functions** تشغيل وسيط خادمي (`/api/tutor`) يحفظ `GEMINI_API_KEY` بسرية تامة مع حدود معدل الاستخدام (`Rate Limiting`) وضوابط المنع الخادمية.

**الاستعداد المعماري في المرحلة الأولى (بلا أزرار وهمية):**
- يوفّر `src/scripts/app.js` نقطة ربط نظيفة `window.BOOKLET_HOOKS.registerAssistant(mountFn)` وعنصر تثبيت فارغ `data-ai-assistant-slot` يُظهره فقط عند تحميل إضافة المساعد الفعلية في المرحلة الثانية.

**مواصفات الحماية والمعايير العلمية (Guardrails) في المرحلة الثانية:**
- **المصدر الخادمي (`functions/api/tutor.js`):** يستخدم `@google/genai` عبر واجهة Interactions (`ai.interactions.create`) مع النموذج `gemini-4-hydrogen` وأداة البحث المقيد `tools: [{ type: 'google_search' }]` عند الحاجة لمعلومة حديثة (مثل ثغرات `CVE` أو تحديثات `NIST`).
- **تقييد النطاق التعليمي (`system_instruction`):**
  1. يُجيب فقط ضمن موضوعات الكتيب (أمن الحاسب، مثلث `CIA`، البرمجيات الخبيثة، الهندسة الاجتماعية، تأمين الشبكات وكلمات المرور والنسخ الاحتياطي) وبمستوى طلاب الفرقة الرابعة حاسب آلي.
  2. يرفض بلباقة أي سؤال خارج السياق التعليمي (تسلية، سياسة، كتابة كود هجومي أو اختراق، حل الاختبار نيابة عن الطالب قبل محاولته).
  3. في التقويمات والأنشطة: يستخدم **التوجيه السقراطي** (تلميح خطوة بخطوة) ولا يعطي الإجابة النهائية قبل أن يبذل الطالب محاولة.
  4. يُلزم كل إجابة بإحالة صريحة لصفحة الكتيب المعنية (`ص ١..١٥`) أو برابط المصدر الموثوق (`NIST`, `OWASP`, `CISA`, مراجع الكتيب) عند استخدام البحث على الويب.
- **مكافحة تسريب التعليمات (`Prompt Injection`):** فصل نص الكتيب ورسالة الطالب، ووضع حد أقصى لطول السؤال والرد وتكرار الطلبات في الخادم.
- **العمل أوفلاين:** يبقى الكتيب الأساسي (15 صفحة) عاملاً 100% دون إنترنت؛ ولا يتصل المساعد بالشبكة إلا بطلب صريح من المتعلم.

