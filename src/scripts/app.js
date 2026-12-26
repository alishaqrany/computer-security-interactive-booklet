/* Application bootstrap v2.0: renders 15 textbook pages from window.BOOKLET_DATA */
(function () {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  const I = (name, sz) => (window.BookletIcons ? window.BookletIcons.icon(name, sz) : '');
  const AR_NUM = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

  /* Deferred Phase 2 extension hook for Guardrailed AI Study Assistant */
  window.BOOKLET_HOOKS = {
    assistantMounted: false,
    registerAssistant(mountFn) {
      const slot = document.querySelector('[data-ai-assistant-slot]');
      if (!slot || typeof mountFn !== 'function' || this.assistantMounted) return;
      mountFn(slot, {
        getCurrentPage: () => window.BookletRouter.getCurrentPage(),
        getBookletData: () => JSON.parse(JSON.stringify(window.BOOKLET_DATA)),
      });
      this.assistantMounted = true;
    },
  };

  function makeTable(caption, headers, rowsHtml) {
    const ths = headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('');
    const trs = rowsHtml
      .map((row) => {
        const tds = row
          .map((cell, ci) =>
            ci === 0
              ? `<th scope="row">${cell}</th>`
              : `<td data-label="${esc(headers[ci])}">${cell}</td>`
          )
          .join('');
        return `<tr>${tds}</tr>`;
      })
      .join('');
    return `
      <div tabindex="0" role="region" aria-label="${esc(caption)}" class="table-wrapper">
        <table class="data-table">
          <caption>${esc(caption)}</caption>
          <thead><tr>${ths}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      </div>`;
  }

  const fmtBidi = (s) => esc(s).replace(/3-2-1/g, '<bdi dir="ltr" class="bidi-keep">3&#8209;2&#8209;1</bdi>');

  function bannerHtml(unitLabel, title) {
    return `
      <header class="page-banner">
        <span class="page-unit-label">${esc(unitLabel)}</span>
        <h2 class="page-title">${fmtBidi(title)}</h2>
      </header>`;
  }

  function unitHeroHtml(imgPath, altText, tagText, title) {
    return `
      <div class="unit-hero">
        <img src="${imgPath}" alt="${esc(altText)}" />
        <div class="unit-hero-bar">
          <h2>${esc(title)}</h2>
          <span class="unit-tag">${esc(tagText)}</span>
        </div>
      </div>`;
  }

  function editorialFigHtml(imgPath, altText, caption) {
    return `
      <figure class="editorial-figure">
        <img src="${imgPath}" alt="${esc(altText)}" />
        <figcaption>${esc(caption)}</figcaption>
      </figure>`;
  }

  function photoFigHtml(imgPath, altText, caption) {
    return `
      <figure class="photo-figure">
        <img src="${imgPath}" alt="${esc(altText)}" />
        <figcaption>${esc(caption)}</figcaption>
      </figure>`;
  }

  function screenshotFigHtml(imgPath, altText, caption) {
    return `
      <figure class="screenshot-figure">
        <img src="${imgPath}" alt="${esc(altText)}" />
        <figcaption>${esc(caption)}</figcaption>
      </figure>`;
  }

  function cornerEarsHtml(num) {
    const prev = num > 1
      ? `<button type="button" class="page-corner-ear" data-corner-dir="prev" aria-label="الصفحة السابقة" title="طي للصفحة السابقة"></button>`
      : '';
    const next = num < 15
      ? `<button type="button" class="page-corner-ear" data-corner-dir="next" aria-label="الصفحة التالية" title="طي للصفحة التالية"></button>`
      : '';
    return prev + next;
  }

  function bookRunningBarHtml(num, label) {
    return `
      <div class="book-running-bar" data-running-page="${num}">
        <span class="book-running-label">${esc(label)}</span>
        <div class="book-running-actions">
          <button type="button" class="book-tool-btn" data-bookmark-btn="${num}" aria-pressed="false" aria-label="إشارة مرجعية لصفحة ${AR_NUM(num)}">
            ${I('bookmark', 14)} <span>إشارة</span>
          </button>
          <button type="button" class="book-tool-btn" data-note-btn="${num}" aria-expanded="false" aria-controls="note-drawer-${num}" aria-label="ملاحظات صفحة ${AR_NUM(num)}">
            ${I('note', 14)} <span>ملاحظة</span>
          </button>
          <button type="button" class="book-tool-btn" data-speak-page="${num}" aria-pressed="false" aria-label="قراءة صوتية لصفحة ${AR_NUM(num)}">
            ${I('volume', 14)} <span>استماع</span>
          </button>
        </div>
      </div>
      <div class="page-note-drawer" id="note-drawer-${num}" hidden>
        <label for="note-input-${num}">ملاحظاتك الخاصة على صفحة ${AR_NUM(num)} (تُحفظ محلياً):</label>
        <textarea id="note-input-${num}" data-note-input="${num}" maxlength="1000" placeholder="دوّن خلاصتك أو سؤالك للمراجعة..."></textarea>
      </div>`;
  }

  function malwareFlipCardsHtml(classes) {
    const quick = classes.slice(0, 4);
    return `
      <h3 class="subhead" data-print-hide="true">${I('flip', 17)} <span>بطاقات مراجعة سريعة (انقر لقلب البطاقة)</span></h3>
      <div class="flip-grid">
        ${quick.map((m) => `
          <button type="button" class="flip-card" aria-pressed="false" aria-label="${esc(m.ar)} — انقر لقلب البطاقة">
            <span class="flip-face flip-front">
              ${I('bug', 20)}
              <strong>${esc(m.ar)}</strong>
              <small class="mono-ltr">${esc(m.en)}</small>
              <span class="flip-hint">اضغط للمعرفة</span>
            </span>
            <span class="flip-face flip-back">
              <strong>الإجراء الأول:</strong>
              <span>${esc(m.firstAction)}</span>
            </span>
          </button>`).join('')}
      </div>`;
  }

  function phishingFlipCardsHtml(channels) {
    const iconMap = ['mail', 'shield', 'alert', 'phone'];
    const defenseMap = [
      'افحص نطاق المرسل بعد @ ولا تنقر الروابط المختصرة.',
      'تحقق من أي طلب غير معتاد عبر قناة تواصل مستقلة وموثقة.',
      'تجاهل رسائل الجوائز والشحنات عبر SMS ولا تدخل بيانات بطاقتك.',
      'انهِ المكالمة فوراً ولا تفصح عن رمز OTP أبداً عبر الهاتف.',
    ];
    return `
      <h3 class="subhead" data-print-hide="true">${I('flip', 17)} <span>بطاقات قنوات التصيد الأربع (انقر لقلب البطاقة)</span></h3>
      <div class="flip-grid">
        ${channels.map((ch, idx) => `
          <button type="button" class="flip-card" aria-pressed="false" aria-label="${esc(ch.ar)} — انقر لقلب البطاقة">
            <span class="flip-face flip-front">
              ${I(iconMap[idx] || 'alert', 20)}
              <strong>${esc(ch.ar)}</strong>
              <small>${esc(ch.medium)}</small>
              <span class="flip-hint">كيف تحمي نفسك؟</span>
            </span>
            <span class="flip-face flip-back">
              <strong>الوقاية الفورية:</strong>
              <span>${esc(defenseMap[idx] || ch.desc)}</span>
            </span>
          </button>`).join('')}
      </div>`;
  }

  function printFooterHtml(num) {
    return `
      <footer class="print-running-footer">
        <span>الكتيب الإلكتروني التفاعلي: أمن الحاسب (طلاب الفرقة الرابعة حاسب آلي)</span>
        <span>صفحة ${AR_NUM(num)} من ${AR_NUM(15)}</span>
      </footer>`;
  }

  function renderPageSections() {
    const D = window.BOOKLET_DATA;
    const M = D.meta;
    const W = D.unit3WorkedExample;
    const stage = document.getElementById('book-stage');

    const pagesHtml = [
      /* PAGE 1: MINIMAL PUBLISHED TEXTBOOK COVER */
      `<section class="book-page cover-page" data-book-page="1" data-active="true" aria-label="الغلاف">
        <div class="cover-crest">
          <img class="cover-logo" src="../assets/logos/logo_minia_univ.png" alt="شعار جامعة المنيا" />
          <img class="cover-logo" src="../assets/logos/logo_faculty.png" alt="شعار كلية التربية النوعية بجامعة المنيا" />
        </div>

        <div class="cover-grid">
          <div>
            <h1 class="cover-title">${esc(M.title)}</h1>
            <p class="cover-subtitle">${esc(M.subtitle)}</p>
            <div class="cover-actions">
              <button type="button" class="btn btn-primary btn-sm" data-goto="2">${I('arrowLeft', 15)} ابدأ القراءة</button>
            </div>
          </div>
          <div class="cover-art-frame">
            <img src="../assets/illustrations/cover_cyber_book.jpg" alt="غلاف فني هندسي يمثل درع حماية رقمي بلون أزرق كوبالت وفيروزي يحتضن قفلاً آمناً لحماية الملفات" />
          </div>
        </div>

        <div class="cover-colophon">
          <span><strong>إعداد:</strong> ${esc(M.researcher)}</span>
          <span><strong>إشراف:</strong> ${esc(M.supervisor)}</span>
          <span>الفرقة الرابعة حاسب آلي</span>
          <span>${esc(M.year)}</span>
        </div>
        ${printFooterHtml(1)}
      </section>`,

      /* PAGE 2: VISUAL ROADMAP, SVG ICON LEGEND, CHAPTER CARDS */
      `<section class="book-page" data-book-page="2" data-active="false" aria-label="إرشادات الاستخدام">
        ${bookRunningBarHtml(2, 'التمهيد: ص ٢')}
        ${bannerHtml('دليل المتعلم', 'إرشادات الاستخدام وخارطة التنقل داخل الكتيب')}
        <p class="prose">دليل علمي وتطبيقي في أمن الحاسب لطلاب الفرقة الرابعة حاسب آلي بجامعة المنيا.</p>

        <h3 class="subhead">${I('compass', 17)} <span>خطوات الدراسة</span></h3>
        <div class="roadmap-grid">
          <div class="roadmap-step"><span class="roadmap-num">١</span><strong>تحديد الأهداف</strong><p>راجع الأهداف في <button type="button" class="inline-link-btn" data-goto="3">ص ٣</button> والتشخيص الذاتي.</p></div>
          <div class="roadmap-step"><span class="roadmap-num">٢</span><strong>المخططات</strong><p>تصفّح أشكال <bdi dir="ltr">CIA</bdi> والبرمجيات وقاعدة <bdi dir="ltr" class="bidi-keep">3&#8209;2&#8209;1</bdi>.</p></div>
          <div class="roadmap-step"><span class="roadmap-num">٣</span><strong>المختبرات</strong><p>جرّب <bdi dir="ltr">SHA-256</bdi> ومختبر التصيد وحاسبة الإنتروبيا.</p></div>
          <div class="roadmap-step"><span class="roadmap-num">٤</span><strong>المثال ثم النشاط</strong><p>ادرس المثال المحلول قبل حل الأنشطة الأربعة.</p></div>
          <div class="roadmap-step"><span class="roadmap-num">٥</span><strong>التقويم</strong><p>حل الاختبار في <button type="button" class="inline-link-btn" data-goto="14">ص ١٤</button> وراجع <button type="button" class="inline-link-btn" data-goto="15">ص ١٥</button>.</p></div>
        </div>

        <h3 class="subhead">${I('info', 17)} <span>رموز التفاعل</span></h3>
        <div class="legend-grid">
          <div class="legend-card"><span class="legend-badge blue">${I('diagram', 18)}</span><div><strong>مخطط تفاعلي</strong><span>انقر عناصر الرسم لعرض الشرح.</span></div></div>
          <div class="legend-card"><span class="legend-badge teal">${I('lab', 18)}</span><div><strong>مختبر عملي</strong><span>تجربة مباشرة وتحديث فوري للنتيجة.</span></div></div>
          <div class="legend-card"><span class="legend-badge blue">${I('video', 18)}</span><div><strong>فيديو وصوت</strong><span>شروحات مرئية ومكالمة صوتية مدمجة.</span></div></div>
          <div class="legend-card"><span class="legend-badge amber">${I('example', 18)}</span><div><strong>مثال محلول</strong><span>خطوات تحليل قبل النشاط المستقل.</span></div></div>
          <div class="legend-card"><span class="legend-badge amber">${I('activity', 18)}</span><div><strong>نشاط تطبيقي</strong><span>مطابقة وتشخيص تُحفظ إجاباته محلياً.</span></div></div>
          <div class="legend-card"><span class="legend-badge emerald">${I('quiz', 18)}</span><div><strong>تقويم بنائي</strong><span>تصحيح وتفسير مع رابط للمراجعة.</span></div></div>
        </div>

        <h3 class="subhead">${I('book', 17)} <span>خريطة فصول الكتيب</span></h3>
        <div class="chapter-grid">
          <button type="button" class="chapter-card" data-goto="1"><div class="chapter-head"><strong>التمهيد والأهداف</strong><span class="chapter-pages">ص ١ – ٣</span></div><span>الغلاف، دليل الاستخدام والفهرس، الهدف العام والأهداف الإجرائية.</span></button>
          <button type="button" class="chapter-card" data-goto="4"><div class="chapter-head"><strong>الوحدة الأولى: الأسس ومثلث CIA</strong><span class="chapter-pages">ص ٤ – ٦</span></div><span>المجالات الثلاثة، مثلث الحماية، محاكي <bdi dir="ltr">SHA-256</bdi>، مطابقة خمسة مواقف، وتقويم ١.</span></button>
          <button type="button" class="chapter-card" data-goto="7"><div class="chapter-head"><strong>الوحدة الثانية: التهديدات والبرمجيات</strong><span class="chapter-pages">ص ٧ – ٨</span></div><span>فئات البرمجيات السبع، مقارنة ثلاثية، محاكي استجابة <bdi dir="ltr">NIST</bdi>، وتقويم ٢.</span></button>
          <button type="button" class="chapter-card" data-goto="9"><div class="chapter-head"><strong>الوحدة الثالثة: الهندسة الاجتماعية</strong><span class="chapter-pages">ص ٩ – ١٠</span></div><span>قنوات التصيد، مثال محلول، مختبر البريد، محاكاة <bdi dir="ltr">Vishing</bdi>، وتقويم ٣.</span></button>
          <button type="button" class="chapter-card" data-goto="11"><div class="chapter-head"><strong>الوحدة الرابعة: الحماية العملية</strong><span class="chapter-pages">ص ١١ – ١٣</span></div><span>كلمات المرور، <bdi dir="ltr">Firewall/EDR</bdi>، جولة <bdi dir="ltr">TOTP/TLS</bdi>، قاعدة <bdi dir="ltr" class="bidi-keep">3&#8209;2&#8209;1</bdi>، وتقويم ٤.</span></button>
          <button type="button" class="chapter-card" data-goto="14"><div class="chapter-head"><strong>التقويم الشامل والمراجع</strong><span class="chapter-pages">ص ١٤ – ١٥</span></div><span>اختبار ختامي ودراسة حالة، لوحة الإتقان، مفتاح الإجابات، والمراجع.</span></button>
        </div>
        ${printFooterHtml(2)}
      </section>`,

      /* PAGE 3: GOAL, 10 OBJECTIVES, INTERACTIVE PRE-DIAGNOSTIC */
      `<section class="book-page" data-book-page="3" data-active="false" aria-label="الهدف العام والأهداف الإجرائية">
        ${bookRunningBarHtml(3, 'التمهيد: ص ٣')}
        ${bannerHtml('الإطار التعليمي', 'الهدف العام والأهداف الإجرائية')}
        <div class="panel">
          <div class="panel-head">${I('compass')} <span>الهدف العام للكتيب</span></div>
          <div class="panel-body">
            <p class="prose" style="margin:0;">تنمية المعارف والمهارات التطبيقية لدى طلاب الفرقة الرابعة حاسب آلي لفهم مبادئ أمن الحاسب ومثلث الحماية (<bdi dir="ltr">CIA</bdi>) وآلياته التقنية، وتشخيص التهديدات والبرمجيات الخبيثة والاستجابة لها وفق بروتوكولات قياسية، وتحليل هجمات الهندسة الاجتماعية والتصيد الإلكتروني، وتوظيف آليات الحماية العملية للشبكات والبيانات.</p>
          </div>
        </div>
        <h3 class="subhead">${I('checkSquare', 17)} <span>الأهداف الإجرائية</span></h3>
        <p class="prose" style="font-size:0.9rem; margin-block-end:0.45rem;">يُتوقع من الطالب بعد دراسة الكتيب أن:</p>
        <ol class="objectives-list">
          ${D.objectives.map((o) => `<li><span class="obj-num" aria-hidden="true">${AR_NUM(o.id)}</span><span>${fmtBidi(o.text)}</span></li>`).join('')}
        </ol>
        <div id="lab-pre-diagnostic"></div>
        ${printFooterHtml(3)}
      </section>`,

      /* PAGE 4: UNIT 1 OPENER + INTERACTIVE DOMAINS SVG + CIA TRIAD SVG */
      `<section class="book-page" data-book-page="4" data-active="false" aria-label="الوحدة الأولى: المفهوم ومثلث CIA">
        ${bookRunningBarHtml(4, 'الوحدة ١: ص ٤')}
        ${unitHeroHtml('../assets/illustrations/unit1_cia_lab.jpg', 'بيئة معمل حاسب حديثة تمثل ركائز الحماية الثلاث: القفل والختم الموثّق ومؤشر التوافر', 'الوحدة الأولى (ص ٤–٦)', 'مفهوم أمن الحاسب ومثلث الحماية (CIA Triad)')}
        <h3 class="subhead">${I('diagram', 17)} <span>١. الفرق بين أمن الحاسب وأمن المعلومات والأمن السيبراني</span></h3>
        <p class="prose">يميز التخصص الأكاديمي بين نطاق كل مصطلح بدقة (<bdi dir="ltr">Stallings &amp; Brown, 2018; NIST, 2024</bdi>).</p>
        <figure class="figure-block">
          <figcaption>${I('diagram', 15)} <span>شكل (١-أ): العلاقة بين أمن المعلومات وأمن الحاسب والأمن السيبراني</span></figcaption>
          <div id="svg-domains-wrap"></div>
        </figure>
        ${makeTable(
          'مقارنة مجالات الأمن الثلاثة',
          ['المجال', 'نطاق الحماية الرئيس', 'أمثلة للأصول المحمية', 'أبرز آلية دفاعية'],
          D.unit1Domains.map((d) => [
            `${esc(d.name)}<br><small class="mono-ltr">${esc(d.en)}</small>`,
            esc(d.scope),
            esc(d.assets),
            esc(d.defense),
          ])
        )}
        <h3 class="subhead">${I('shield', 17)} <span>٢. مثلث الحماية الأساسي (<bdi dir="ltr">CIA Triad</bdi>)</span></h3>
        <figure class="figure-block">
          <figcaption>${I('shield', 15)} <span>شكل (١): مثلث الحماية الأساسي</span></figcaption>
          <div id="svg-cia-wrap"></div>
        </figure>
        <div data-lab-id="cia" id="lab-cia-explorer"></div>
        <p class="prose" style="font-size:0.9rem;">تتكامل هذه الأضلاع الثلاثة مع الأصالة (<bdi dir="ltr">Authenticity</bdi>) للتحقق من هوية المرسل، وعدم الإنكار (<bdi dir="ltr">Non-repudiation</bdi>) لمنع إنكار معاملة موقّعة (<bdi dir="ltr">NIST, 2024</bdi>).</p>
        ${printFooterHtml(4)}
      </section>`,

      /* PAGE 5: UNIT 1 PART 2 — MECHANISMS + ENCRYPTION INFOGRAPHIC + SHA-256 + GAME 1 + DRAG-MATCH + THEATER */
      `<section class="book-page" data-book-page="5" data-active="false" aria-label="الوحدة الأولى: الآليات التقنية ومحاكي SHA-256">
        ${bookRunningBarHtml(5, 'الوحدة ١: ص ٥')}
        ${bannerHtml('الوحدة الأولى: الآليات والمختبرات', 'تطبيق مثلث الحماية ومحاكي التجزئة SHA-256')}
        <div class="media-grid-2">
          ${editorialFigHtml('../assets/illustrations/p05_encryption_keys.jpg', 'مفتاح ذهبي مفرد للتشفير المتماثل ومفتاحان عام وخاص مع ختم بصمة رقمية بلوري للتشفير غير المتماثل والتجزئة', 'التشفير المتماثل (مفتاح واحد) مقابل غير المتماثل (مفتاحان)')}
          ${screenshotFigHtml('../assets/screenshots/screen_sha256_terminal.png', 'شاشة Windows PowerShell توضح اختلاف بصمة SHA-256 عند تعديل درجة واحدة في الملف', 'التحقق من سلامة الملفات باستخدام أمر Get-FileHash في PowerShell')}
        </div>
        <div id="svg-encryption-wrap"></div>
        ${makeTable(
          'الآليات التقنية لكل ضلع في مثلث CIA',
          ['ضلع المثلث', 'الآلية التقنية الأساسية', 'كيف تعمل تقنياً؟'],
          D.ciaPillars.map((c) => [
            `${esc(c.ar)}<br><small class="mono-ltr">${esc(c.en)}</small>`,
            esc(c.mechanism),
            esc(c.detail),
          ])
        )}
        <div data-lab-id="sha256" id="lab-sha256"></div>
        <div id="game-cia-defender"></div>
        <div class="panel">
          <div class="panel-head">${I('example')} <span>مثال محلول: تشخيص انتهاك مثلث CIA</span></div>
          <div class="panel-body">
            <p class="prose" style="font-size:0.9rem;"><strong>الموقف:</strong> أرسل قسم شؤون الطلاب ملف نتائج التخرج عبر البريد، فاعترضه طالب وعدّل درجته من (٧٢) إلى (٩٢)، ثم تعطل خادم البوابة لاحقاً بسبب محاولة دخول مكثفة.</p>
            <p class="prose" style="margin:0; font-size:0.9rem;"><strong>التحليل:</strong> (١) تعديل الدرجة انتهاك لمبدأ <strong>السلامة (<bdi dir="ltr">Integrity</bdi>)</strong> ويُكشف بدالة <bdi dir="ltr">SHA-256</bdi> أو التوقيع الرقمي. (٢) تعطل البوابة انتهاك لمبدأ <strong>التوافر (<bdi dir="ltr">Availability</bdi>)</strong> ويُعالج بتوزيع الأحمال وآليات صد <bdi dir="ltr">DDoS</bdi>.</p>
          </div>
        </div>
        <div id="lab-cia-dragmatch"></div>
        <div id="lab-u1-storyboard"></div>
        ${printFooterHtml(5)}
      </section>`,

      /* PAGE 6: UNIT 1 ACTIVITY + QUIZ (with Q4) */
      `<section class="book-page" data-book-page="6" data-active="false" aria-label="نشاط وتقويم الوحدة الأولى">
        ${bookRunningBarHtml(6, 'الوحدة ١: ص ٦')}
        ${bannerHtml('تطبيق وتقويم الوحدة الأولى', 'النشاط التطبيقي والتقويم البنائي للوحدة الأولى')}
        <div id="activity-a1"></div>
        <div data-quiz-id="u1" id="quiz-u1"></div>
        ${printFooterHtml(6)}
      </section>`,

      /* PAGE 7: UNIT 2 OPENER + 7-CLASS SVG + FLIP CARDS + EXPLORER + 3-WAY COMPARATOR + TABLE */
      `<section class="book-page" data-book-page="7" data-active="false" aria-label="الوحدة الثانية: التهديدات والبرمجيات الخبيثة">
        ${bookRunningBarHtml(7, 'الوحدة ٢: ص ٧')}
        ${unitHeroHtml('../assets/illustrations/unit2_malware_shield.jpg', 'حاسوب محمول معزول داخل حلقة فحص فيروزية ومنفصل عن موجه الشبكة لمنع انتشار التهديد', 'الوحدة الثانية (ص ٧–٨)', 'التهديدات الأمنية وتصنيف البرمجيات الخبيثة')}
        <ul class="clean-list" style="font-size:0.9rem;">
          <li><strong>التهديدات البشرية:</strong> أخطاء غير متعمدة (حذف ملف أو فتح مرفق مشبوه) أو هجمات متعمدة موجهة.</li>
          <li><strong>التهديدات البرمجية وثغرات <bdi dir="ltr">Zero-Day</bdi>:</strong> استغلال عيوب مسجلة كمعرفات <bdi dir="ltr">CVE</bdi> قبل صدور تحديث أمني (<bdi dir="ltr">NIST, 2024</bdi>).</li>
          <li><strong>التهديدات المادية والبيئية:</strong> انقطاع التيار، الحرارة المرتفعة، السرقة، أو تلف وسائط التخزين.</li>
        </ul>
        <figure class="figure-block">
          <figcaption>${I('diagram', 15)} <span>شكل (٢): خريطة الفئات السبع للبرمجيات الخبيثة وبروتوكول الاستجابة الفورية</span></figcaption>
          <div id="svg-malware-wrap"></div>
        </figure>
        ${malwareFlipCardsHtml(D.malwareClasses)}
        <div data-lab-id="malware" id="lab-malware-explorer"></div>
        <div id="lab-malware-cmp"></div>
        ${makeTable(
          'المقارنة بين فئات البرمجيات الخبيثة السبع',
          ['الفئة (Malware)', 'آلية الانتشار والتسلل', 'الأثر التقني والأمني'],
          D.malwareClasses.map((m) => [
            `${esc(m.ar)}<br><small class="mono-ltr">${esc(m.en)}</small>`,
            esc(m.spread),
            esc(m.impact),
          ])
        )}
        ${printFooterHtml(7)}
      </section>`,

      /* PAGE 8: UNIT 2 PART 2 — ILLUSTRATION + RADAR GAME + INCIDENT DRILL + ACTIVITY 2 + QUIZ 2 */
      `<section class="book-page" data-book-page="8" data-active="false" aria-label="الوحدة الثانية: الاستجابة والنشاط والتقويم">
        ${bookRunningBarHtml(8, 'الوحدة ٢: ص ٨')}
        ${bannerHtml('الوحدة الثانية: التطبيق والاستجابة', 'بروتوكول الاستجابة الفورية ونشاط وتقويم الوحدة الثانية')}
        ${editorialFigHtml('../assets/illustrations/p08_incident_response.jpg', 'حاسوب معزول داخل قبة حماية فيروزية وكابل شبكة مفصول وعدسة فحص وكاميرا توثيق وقرص نسخ احتياطي نظيف', 'الاستجابة الفورية: عزل الشبكة، توثيق الأدلة، الفحص الآمن، والاستعادة من نسخة نظيفة')}
        <div id="video-nist-wrap"></div>
        <div id="game-malware-radar"></div>
        <div data-lab-id="incident" id="lab-incident-drill"></div>
        <div id="activity-a2"></div>
        <div data-quiz-id="u2" id="quiz-u2"></div>
        ${printFooterHtml(8)}
      </section>`,

      /* PAGE 9: UNIT 3 OPENER + ILLUSTRATION + ANATOMY INFOGRAPHIC + FLIP CARDS + CHANNELS + RED FLAGS */
      `<section class="book-page" data-book-page="9" data-active="false" aria-label="الوحدة الثالثة: الهندسة الاجتماعية والتصيد">
        ${bookRunningBarHtml(9, 'الوحدة ٣: ص ٩')}
        ${unitHeroHtml('../assets/illustrations/unit3_phishing_hook.jpg', 'عدسة مكبرة زرقاء تفحص رسالة بريدية مشبوهة بجانب هاتف ذكي يصدر موجات مكالمة للتوعية بالتصيد الصوتي', 'الوحدة الثالثة (ص ٩–١٠)', 'الهندسة الاجتماعية والتصيد الإلكتروني (Phishing)')}
        <p class="prose">تستثمر الهندسة الاجتماعية العنصر البشري عبر التلاعب النفسي (الاستعجال المصطنع، الخوف، الطمع، وانتحال السلطة) لانتزاع بيانات سرية أو تنفيذ إجراء غير آمن <bdi dir="ltr" class="bidi-keep">(NIST, 2024)</bdi>.</p>
        ${editorialFigHtml('../assets/illustrations/p09_social_engineering.jpg', 'طالب يفحص مظروفاً مشبوهاً بعدسة مكبرة بجانب هاتف يرن وصنارة تصيد مكسورة خلف درع حماية', 'اليقظة البشرية: التحقق من المصدر والمكالمات قبل مشاركة أي معلومة حساسة')}
        ${screenshotFigHtml('../assets/screenshots/screen_phishing_headers.png', 'فحص ترويسة بريد إلكتروني يكشف فشل SPF وDKIM وDMARC ونطاقاً مزيفاً عند تمرير المؤشر', 'نتائج فحص سجلات SPF وDKIM وDMARC ومعاينة الرابط عند تمرير المؤشر')}
        <h3 class="subhead" data-print-hide="true">${I('diagram', 17)} <span>تشريح رسالة التصيد الإلكتروني (انقر الأرقام ١–٥)</span></h3>
        <div id="svg-phishing-anatomy-wrap"></div>
        ${phishingFlipCardsHtml(D.phishingChannels)}
        ${makeTable(
          'قنوات التصيد الأربع',
          ['قناة التصيد', 'الوسيط المستخدم', 'الخصائص وأسلوب الاستهداف'],
          D.phishingChannels.map((c) => [
            `${esc(c.ar)}<br><small class="mono-ltr">${esc(c.en)}</small>`,
            esc(c.medium),
            esc(c.desc),
          ])
        )}
        <h3 class="subhead">${I('lab', 17)} <span>مؤشرات الفحص التقني</span></h3>
        <ul class="clean-list">
          <li><strong>تزوير النطاق وهجمات <bdi dir="ltr">Homograph</bdi>:</strong> استبدال أحرف متشابهة بصرياً (مثل <bdi dir="ltr">paypa1</bdi> بدلاً من <bdi dir="ltr">paypal</bdi>) لخداع القارئ.</li>
          <li><strong>معاينة الوجهة الحقيقية للرابط (<bdi dir="ltr">URL Hover</bdi>):</strong> قراءة النطاق الذي يسبق أول علامة (<bdi dir="ltr">/</bdi>) مباشرةً دون نقر.</li>
          <li><strong>التحقق من أصالة البريد (<bdi dir="ltr">SPF / DKIM</bdi>):</strong> آليات خادمية تتحقق من صدور الرسالة من الخادم المعتمد للنطاق وعدم العبث برأسها.</li>
        </ul>
        <h3 class="subhead">${I('alert', 17)} <span>العلامات الحمراء في رسائل التصيد</span></h3>
        ${makeTable(
          'العلامات الحمراء الخمس في رسائل التصيد',
          ['موضع الفحص', 'مؤشر الخطر', 'الممارسة الآمنة'],
          D.phishingRedFlags.map((f) => [
            esc(f.label),
            /^[\x00-\x7F]+$/.test(f.snippet)
              ? `<span class="mono-ltr">${esc(f.snippet)}</span>`
              : `<span dir="rtl">${esc(f.snippet)}</span>`,
            esc(f.note),
          ])
        )}
        ${printFooterHtml(9)}
      </section>`,

      /* PAGE 10: UNIT 3 WORKED EXAMPLE + PHISHING HUNTER GAME + LAB + VISHING + ACTIVITY 3 + QUIZ 3 */
      `<section class="book-page" data-book-page="10" data-active="false" aria-label="الوحدة الثالثة: المثال المحلول ومختبر التصيد والتقويم">
        ${bookRunningBarHtml(10, 'الوحدة ٣: ص ١٠')}
        ${bannerHtml('الوحدة الثالثة: المختبر والتقويم', 'المثال المحلول ومختبر التصيد ومحاكاة Vishing وتقويم ٣')}
        <div class="panel">
          <div class="panel-head">${I('example')} <span>${esc(W.title)}</span></div>
          <div class="panel-body">
            <p class="prose" style="font-size:0.86rem; margin-block-end:0.3rem;"><strong>الرسالة:</strong> ${esc(W.sender)}، ${esc(W.body)}</p>
            <ol class="clean-list" style="margin:0.2rem 0 0; font-size:0.84rem;">
              ${W.steps.map((st) => `<li>${esc(st)}</li>`).join('')}
            </ol>
          </div>
        </div>
        <div id="game-phishing-hunter"></div>
        <div data-lab-id="phishing" id="lab-phishing"></div>
        <div id="lab-vishing"></div>
        <div id="activity-a3"></div>
        <div data-quiz-id="u3" id="quiz-u3"></div>
        ${printFooterHtml(10)}
      </section>`,

      /* PAGE 11: UNIT 4 OPENER + ILLUSTRATION + PASSWORD LAB + FIREWALL GAME + FW/EDR SIM + TABLE + NETWORKS */
      `<section class="book-page" data-book-page="11" data-active="false" aria-label="الوحدة الرابعة: كلمات المرور وجدار الحماية والشبكات">
        ${bookRunningBarHtml(11, 'الوحدة ٤: ص ١١')}
        ${unitHeroHtml('../assets/illustrations/unit4_vault_backup.jpg', 'ثلاث طبقات لحماية البيانات: حاسوب محمول وقرص SSD خارجي وسحابة مشفرة متصلة بمسارات آمنة', 'الوحدة الرابعة (ص ١١–١٣)', 'كلمات المرور وجدار الحماية والشبكات الآمنة')}
        <p class="prose">ترتفع مقاومة كلمة المرور لهجمات التخمين (<bdi dir="ltr">Brute-Force</bdi>) أُسياً بزيادة طولها وتنوع رموزها؛ فاستخدم عبارة مرور فريدة (١٤ خانة فأكثر) مع مدير كلمات مرور مشفّر ومصادقة ثنائية <bdi dir="ltr">TOTP / FIDO2</bdi> (<bdi dir="ltr">NIST, 2024</bdi>).</p>
        ${editorialFigHtml('../assets/illustrations/p11_vpn_firewall.jpg', 'حاسوب في مقهى متصل بنفق VPN مدرّع يمر عبر جدار حماية إلى السحابة بينما يفشل متنصت في اختراق القناة', 'حماية الاتصال العام: نفق VPN مشفّر يمر عبر جدار الحماية لحجب التنصت')}
        <div class="media-grid-3">
          ${screenshotFigHtml('../assets/screenshots/screen_totp_2fa.png', 'لقطة شاشة لتطبيق المصادقة الثنائية TOTP يعرض رمزاً متجدداً كل ٣٠ ثانية ومقارنة بـ SMS', 'تطبيق المصادقة الثنائية (TOTP / FIDO2)')}
          ${screenshotFigHtml('../assets/screenshots/screen_windows_firewall.png', 'لقطة شاشة من جدار حماية Windows Defender ومنصة EDR توضح حجب 3389 و445 وعزل ملف خبيث', 'قواعد جدار الحماية وعزل EDR')}
          ${screenshotFigHtml('../assets/screenshots/screen_https_cert.png', 'مقارنة شريط العنوان في المتصفح بين اتصال HTTPS/TLS آمن واتصال HTTP مكشوف غير مشفّر', 'شهادة HTTPS/TLS مقابل HTTP')}
        </div>
        <div data-lab-id="entropy" id="lab-password"></div>
        <div id="video-u4-wrap"></div>
        <div id="game-firewall-guard"></div>
        <div id="lab-fw-edr"></div>
        ${makeTable(
          'المقارنة بين جدار الحماية وأنظمة مكافحة الفيروسات وEDR',
          ['معيار المقارنة', 'جدار الحماية (Firewall)', 'مكافح الفيروسات وأنظمة EDR'],
          D.firewallVsEdr.map((r) => [esc(r.criterion), esc(r.firewall), esc(r.edr)])
        )}
        <h3 class="subhead">${I('network', 17)} <span>تأمين الشبكات العامة: <bdi dir="ltr">HTTPS/TLS</bdi>، <bdi dir="ltr">VPN</bdi></span></h3>
        <ul class="clean-list" style="font-size:0.9rem;">
          <li><strong>هجمات الرجل في المنتصف (<bdi dir="ltr">MitM</bdi>):</strong> تزداد في الواي فاي المفتوح بالمقاهي والمطارات (<bdi dir="ltr">Stallings &amp; Brown, 2018</bdi>).</li>
          <li><strong>تشفير النقل (<bdi dir="ltr">HTTPS / TLS</bdi>):</strong> تحقق من رمز القفل وشهادة الأمان قبل إدخال أي بيانات.</li>
          <li><strong>الشبكة الافتراضية الخاصة (<bdi dir="ltr">VPN</bdi>):</strong> تنشئ نفقاً مشفراً يمنع التنصت، مع تفضيل تجنب المعاملات الحساسة على الشبكات العامة.</li>
        </ul>
        ${printFooterHtml(11)}
      </section>`,

      /* PAGE 12: BACKUP TYPES + ILLUSTRATION + RTL 3-2-1 SVG + VALIDATOR + PRACTICAL WALKTHROUGH */
      `<section class="book-page" data-book-page="12" data-active="false" aria-label="الوحدة الرابعة: النسخ الاحتياطي وقاعدة 3-2-1">
        ${bookRunningBarHtml(12, 'الوحدة ٤: ص ١٢')}
        ${bannerHtml('الوحدة الرابعة: النسخ الاحتياطي', 'أنواع النسخ الاحتياطي وقاعدة النسخ الذهبية (3-2-1)')}
        <div class="media-grid-2">
          ${photoFigHtml('../assets/photos/photo_hardware_backup.jpg', 'حاسوب محمول متصل بقرص SSD خارجي ومفتاح أمان USB على مكتب عمل', 'التخزين المحلي والوسيط الخارجي ومفتاح الأمان المادي (USB)')}
          ${photoFigHtml('../assets/photos/photo_server_rack.jpg', 'خزانة خوادم حديثة مع أقراص RAID وكابلات شبكة منظمة', 'خوادم تخزين مزودة بمصفوفات RAID لضمان التوافر والتكرار')}
        </div>
        ${editorialFigHtml('../assets/illustrations/p12_backup_321.jpg', 'حاسوب محمول متصل بقرص SSD خارجي وخزنة سحابية مشفرة تمثل طبقات النسخ الاحتياطي الثلاث', 'طبقات النسخ الاحتياطي الثلاث: الجهاز المحلي، الوسيط الخارجي، والسحابة المشفّرة')}
        <p class="prose">يمثل النسخ الاحتياطي خط الدفاع الأخير ضد أعطال الأجهزة وبرمجيات الفدية؛ ويُختار نوعه وفق حجم البيانات وزمن الاسترداد المطلوب (<bdi dir="ltr">RTO</bdi>):</p>
        ${makeTable(
          'مقارنة أنواع النسخ الاحتياطي',
          ['نوع النسخ', 'آلية الحفظ', 'الميزة الرئيسة', 'الاعتبار / العيب'],
          D.backupTypes.map((b) => [esc(b.type), esc(b.how), esc(b.pro), esc(b.con)])
        )}
        <figure class="figure-block">
          <figcaption>${I('cloud', 15)} <span>شكل (٣): قاعدة النسخ الاحتياطي (<bdi dir="ltr" class="bidi-keep">3&#8209;2&#8209;1</bdi>)</span></figcaption>
          <div id="svg-backup-wrap"></div>
        </figure>
        <div data-lab-id="backup321" id="lab-backup321"></div>
        <div id="lab-u4-walkthrough"></div>
        <div class="panel panel-amber">
          <div class="panel-head">${I('lock')} <span>مبدأ الامتياز الأقل (<bdi dir="ltr">Principle of Least Privilege</bdi>)</span></div>
          <div class="panel-body">
            <p class="prose" style="margin:0; font-size:0.88rem;">لا تعمل بحساب المدير (<bdi dir="ltr">Administrator</bdi>) أثناء التصفح اليومي؛ استخدم حساباً قياسياً محدود الصلاحيات لتقليل أثر أي برمجية خبيثة.</p>
          </div>
        </div>
        ${printFooterHtml(12)}
      </section>`,

      /* PAGE 13: UNIT 4 ACTIVITY + QUIZ 4 (with Q3 & Q4) + INTERACTIVE READINESS CHECKLIST */
      `<section class="book-page" data-book-page="13" data-active="false" aria-label="نشاط وتقويم الوحدة الرابعة">
        ${bookRunningBarHtml(13, 'الوحدة ٤: ص ١٣')}
        ${bannerHtml('تطبيق وتقويم الوحدة الرابعة', 'النشاط التطبيقي والتقويم البنائي للوحدة الرابعة')}
        <div id="activity-a4"></div>
        <div data-quiz-id="u4" id="quiz-u4"></div>
        <div id="lab-readiness"></div>
        ${printFooterHtml(13)}
      </section>`,

      /* PAGE 14: FINAL COMPREHENSIVE EXAM + CASE STUDY ILLUSTRATION */
      `<section class="book-page" data-book-page="14" data-active="false" aria-label="التقويم الشامل ودراسة الحالة">
        ${bookRunningBarHtml(14, 'الختام: ص ١٤')}
        ${bannerHtml('التقويم الختامي', 'التقويم البنائي الشامل لوحدات الكتيب الأربع')}
        ${editorialFigHtml('../assets/illustrations/p14_case_study.jpg', 'طالبة تعمل في مقهى على شبكة واي فاي مفتوحة مع رسالة تصيد وقرص وحيد', 'عناصر المخاطرة في دراسة الحالة: شبكة عامة غير مشفّرة، رسالة تصيد، ونسخة وحيدة من المشروع')}
        <div data-quiz-id="final" id="quiz-final"></div>
        ${printFooterHtml(14)}
      </section>`,

      /* PAGE 15: MASTERY DASHBOARD + FEEDBACK KEY + 7 VERIFIED REFERENCES */
      `<section class="book-page" data-book-page="15" data-active="false" aria-label="التغذية الراجعة والمراجع">
        ${bookRunningBarHtml(15, 'الختام: ص ١٥')}
        ${bannerHtml('الختام', 'لوحة الإتقان ومفتاح الإجابات والمراجع')}
        <div id="feedback-report"></div>
        ${makeTable(
          'مفتاح الإجابات التفسيري وروابط المراجعة',
          ['التقويم', 'الإجابات الصحيحة والتفسير العلمي الموجز', 'للمراجعة'],
          D.feedbackKey.map((f) => [
            esc(f.label),
            fmtBidi(f.summary),
            `<button type="button" class="inline-link-btn" data-goto="${f.reviewPage}">${esc(f.reviewLabel)}</button>`,
          ])
        )}
        <h3 class="subhead">${I('book', 17)} <span>المراجع</span></h3>
        <ul class="clean-list" style="margin-block-end:0;">
          ${D.references.map((r) => `<li class="ref-item ${r.lang === 'en' ? 'ref-en' : ''}">${esc(r.text)}</li>`).join('')}
        </ul>
        ${printFooterHtml(15)}
      </section>`,
    ];

    stage.innerHTML = pagesHtml.join('\n');
    stage.querySelectorAll('.book-page[data-book-page]').forEach((sec) => {
      const pn = Number(sec.getAttribute('data-book-page'));
      sec.insertAdjacentHTML('beforeend', cornerEarsHtml(pn));
    });
  }

  function buildTocLists() {
    const D = window.BOOKLET_DATA;
    const units = [];
    D.pages.forEach((p) => {
      let g = units.find((u) => u.name === p.unit);
      if (!g) {
        g = { name: p.unit, pages: [] };
        units.push(g);
      }
      g.pages.push(p);
    });
    const html = units
      .map(
        (u) => `
        <div class="toc-group-label">${esc(u.name)}</div>
        <ul class="toc-list">
          ${u.pages
            .map(
              (p) => `
              <li>
                <button type="button" class="toc-link" data-page="${p.num}" data-goto="${p.num}">
                  <span>${esc(p.tocLabel)}</span>
                  <span class="toc-num" data-toc-badge="${p.num}">${AR_NUM(p.num)}</span>
                </button>
              </li>`
            )
            .join('')}
        </ul>`
      )
      .join('');
    document.getElementById('toc-desktop').innerHTML = html;
    document.getElementById('toc-mobile').innerHTML = html;
  }

  window.updateBookletProgress = function () {
    const st = window.BookletStorage.loadState();
    const visitedCount = st.visited.length;
    const bar = document.getElementById('progress-bar');
    const txt = document.getElementById('progress-text');
    if (bar) bar.value = visitedCount;
    if (txt) txt.textContent = `${AR_NUM(visitedCount)}/${AR_NUM(15)}`;
    document.querySelectorAll('[data-toc-badge]').forEach((el) => {
      const pNum = Number(el.getAttribute('data-toc-badge'));
      const seen = st.visited.includes(pNum);
      el.setAttribute('data-visited', seen ? 'true' : 'false');
      el.textContent = AR_NUM(pNum);
    });
  };

  function setupThemeControl() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const normalizeMode = (raw) => {
      if (raw === 'dark') return 'dark';
      if (raw === 'system' || raw === 'light dark') return 'system';
      return 'light';
    };
    const toMetaContent = (mode) => (mode === 'system' ? 'light dark' : mode);

    let saved = null;
    try {
      saved = window.localStorage.getItem('color-scheme');
    } catch (_err) {
      /* Keep default light color scheme when localStorage is inaccessible */
      saved = null;
    }
    const initial = normalizeMode(saved);
    meta.content = toMetaContent(initial);
    const radio = document.querySelector(`input[name="theme-mode"][value="${initial}"]`);
    if (radio) radio.checked = true;

    document.querySelectorAll('input[name="theme-mode"]').forEach((input) => {
      input.addEventListener('change', () => {
        const mode = normalizeMode(input.value);
        meta.content = toMetaContent(mode);
        try {
          window.localStorage.setItem('color-scheme', mode);
        } catch (_err) {
          /* Ignore storage write errors when localStorage is blocked */
        }
      });
    });

    window.addEventListener('storage', (e) => {
      if (e.key === 'color-scheme') {
        const mode = normalizeMode(e.newValue);
        meta.content = toMetaContent(mode);
        const r = document.querySelector(`input[name="theme-mode"][value="${mode}"]`);
        if (r) r.checked = true;
      }
    });
  }

  function setupFontScale() {
    const allowed = new Set(['90', '100', '115', '130']);
    const st = window.BookletStorage.loadState();
    const applyScale = (val) => {
      const safeVal = allowed.has(String(val)) ? String(val) : '100';
      document.documentElement.style.fontSize = `${safeVal}%`;
      document.querySelectorAll('button[data-font-scale]').forEach((b) => {
        b.setAttribute('aria-pressed', b.dataset.fontScale === safeVal ? 'true' : 'false');
      });
      window.BookletStorage.saveState({ fontScale: safeVal });
    };
    applyScale(st.fontScale || '100');
    document.querySelectorAll('button[data-font-scale]').forEach((btn) => {
      btn.addEventListener('click', () => applyScale(btn.dataset.fontScale));
    });
  }

  function setupPagerStyleControl() {
    const pager = document.getElementById('pager-bar');
    if (!pager) return;
    const applyStyle = (style) => {
      const safe = style === 'minimal' ? 'minimal' : 'editorial';
      pager.setAttribute('data-pager-style', safe);
      const radio = document.querySelector(`input[name="pager-style"][value="${safe}"]`);
      if (radio) radio.checked = true;
      if (window.BookletStorage) window.BookletStorage.saveState({ pagerStyle: safe });
    };
    const saved = window.BookletStorage ? window.BookletStorage.loadState().pagerStyle : 'editorial';
    applyStyle(saved);
    document.querySelectorAll('input[name="pager-style"]').forEach((input) => {
      input.addEventListener('change', () => applyStyle(input.value));
    });
  }

  function setupSoundToggle() {
    const chk = document.getElementById('settings-sound-toggle');
    if (!chk) return;
    chk.checked = !window.BookletStorage.loadState().soundMuted;
    chk.addEventListener('change', () => {
      window.BookletStorage.saveState({ soundMuted: !chk.checked });
    });
  }

  function setupDrawer() {
    const shell = document.getElementById('app-shell');
    const drawer = document.getElementById('toc-drawer');
    const scroller = drawer.querySelector('.Drawer-scroller');
    const sheet = drawer.querySelector('.Drawer-sheet');
    const openBtn = document.getElementById('drawer-open');
    const collapseBtn = document.getElementById('toc-collapse');
    const closeBtn = document.getElementById('drawer-close');
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    const hasScrollTimeline = CSS.supports('animation-timeline', 'scroll()');
    const SIDEBAR_KEY = 'amn-alhaseb-toc-collapsed';
    let isOpen = false;
    let closeTimer = null;

    const applyDesktopSidebar = (collapsed) => {
      if (!shell) return;
      shell.setAttribute('data-sidebar', collapsed ? 'collapsed' : 'open');
      if (desktopMq.matches) {
        openBtn.setAttribute('aria-controls', 'toc-sidebar');
        openBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      } else {
        openBtn.setAttribute('aria-controls', 'toc-drawer');
        openBtn.setAttribute('aria-expanded', drawer.open ? 'true' : 'false');
      }
    };

    let savedCollapsed = true;
    try {
      const storedSb = window.localStorage.getItem(SIDEBAR_KEY);
      if (storedSb === '0') savedCollapsed = false;
      else if (storedSb === '1') savedCollapsed = true;
    } catch (_err) {
      savedCollapsed = true;
    }
    applyDesktopSidebar(savedCollapsed);
    desktopMq.addEventListener('change', () => applyDesktopSidebar(shell.getAttribute('data-sidebar') === 'collapsed'));

    const toggleDesktopSidebar = () => {
      const nextCollapsed = shell.getAttribute('data-sidebar') !== 'collapsed';
      applyDesktopSidebar(nextCollapsed);
      try {
        window.localStorage.setItem(SIDEBAR_KEY, nextCollapsed ? '1' : '0');
      } catch (_err) {
        /* Ignore storage errors when blocked */
      }
    };

    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        applyDesktopSidebar(true);
        try {
          window.localStorage.setItem(SIDEBAR_KEY, '1');
        } catch (_err) {
          /* Ignore storage errors when blocked */
        }
        openBtn.focus();
      });
    }

    let shouldRestoreFocus = true;

    const finalizeClose = () => {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      if (drawer.open) drawer.close();
      isOpen = false;
      openBtn.setAttribute('aria-expanded', 'false');
      if (shouldRestoreFocus) openBtn.focus();
      else {
        const heading = document.querySelector('.book-page[data-active="true"] h1, .book-page[data-active="true"] h2');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      }
      shouldRestoreFocus = true;
    };

    const openDrawer = () => {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      shouldRestoreFocus = true;
      drawer.showModal();
      openBtn.setAttribute('aria-expanded', 'true');
      scroller.scrollLeft = 0;
      requestAnimationFrame(() => { isOpen = true; });
    };

    const closeDrawer = (restoreFocus = true) => {
      if (!drawer.open) return;
      shouldRestoreFocus = restoreFocus;
      isOpen = false;
      const targetLeft = scroller.scrollWidth > scroller.clientWidth ? -scroller.offsetWidth : 0;
      scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
      closeTimer = setTimeout(finalizeClose, 200);
    };

    openBtn.addEventListener('click', () => {
      if (desktopMq.matches) toggleDesktopSidebar();
      else openDrawer();
    });
    closeBtn.addEventListener('click', () => closeDrawer(true));
    drawer.addEventListener('cancel', (e) => { e.preventDefault(); closeDrawer(true); });
    scroller.addEventListener('click', (e) => { if (e.target === scroller) closeDrawer(true); });

    const observer = new IntersectionObserver(
      (entries) => {
        if (!isOpen) return;
        for (const entry of entries) {
          if (entry.intersectionRatio === 0 && drawer.open) finalizeClose();
        }
      },
      { root: drawer, threshold: [0] }
    );
    observer.observe(sheet);

    if (!hasScrollTimeline) {
      scroller.addEventListener('scroll', () => {
        const w = sheet.offsetWidth || 1;
        const ratio = Math.max(0, Math.min(1, 1 - Math.abs(scroller.scrollLeft) / w));
        drawer.style.setProperty('--drawer-backdrop', String(ratio));
      }, { passive: true });
    }

    drawer.addEventListener('click', (e) => {
      const link = e.target.closest('[data-goto]');
      if (link) {
        window.BookletRouter.goToPage(Number(link.dataset.goto));
        closeDrawer(false);
      }
    });
  }

  function setupDialogs() {
    const settings = document.getElementById('settings-dialog');
    document.getElementById('settings-open').addEventListener('click', () => settings.showModal());
    document.getElementById('settings-close').addEventListener('click', () => settings.close());
    settings.addEventListener('click', (e) => { if (e.target === settings) settings.close(); });

    const confirmDlg = document.getElementById('confirm-reset-dialog');
    document.getElementById('settings-reset-ask').addEventListener('click', () => {
      settings.close();
      confirmDlg.showModal();
    });
    document.getElementById('confirm-reset-cancel').addEventListener('click', () => confirmDlg.close());
    document.getElementById('confirm-reset-ok').addEventListener('click', () => {
      window.BookletStorage.resetAllProgress();
      confirmDlg.close();
      window.location.hash = '#page=1';
      window.location.reload();
    });
    confirmDlg.addEventListener('click', (e) => { if (e.target === confirmDlg) confirmDlg.close(); });
  }

  function mountAllModules() {
    if (window.BookletSvg) {
      window.BookletSvg.mountDomainsSvg(document.getElementById('svg-domains-wrap'));
      window.BookletSvg.mountCiaTriangleSvg(document.getElementById('svg-cia-wrap'), (pillarId) => {
        if (typeof window.selectCiaPillar === 'function') window.selectCiaPillar(pillarId);
      });
      if (typeof window.BookletSvg.mountEncryptionInfographic === 'function') {
        window.BookletSvg.mountEncryptionInfographic(document.getElementById('svg-encryption-wrap'));
      }
      window.BookletSvg.mountMalware7Svg(document.getElementById('svg-malware-wrap'), (mwId) => {
        if (typeof window.selectMalwareClass === 'function') window.selectMalwareClass(mwId);
      });
      if (typeof window.BookletSvg.mountPhishingAnatomyInfographic === 'function') {
        window.BookletSvg.mountPhishingAnatomyInfographic(document.getElementById('svg-phishing-anatomy-wrap'));
      }
      window.BookletSvg.mountBackup321Svg(document.getElementById('svg-backup-wrap'), { ok3: false, ok2: false, ok1: false });
    }
    if (window.BookletGames) {
      window.BookletGames.mountCiaDefenderGame(document.getElementById('game-cia-defender'));
      window.BookletGames.mountMalwareRadarGame(document.getElementById('game-malware-radar'));
      window.BookletGames.mountPhishingHunterGame(document.getElementById('game-phishing-hunter'));
      window.BookletGames.mountFirewallGuardGame(document.getElementById('game-firewall-guard'));
    }
    if (window.BookletLabsU1U2) {
      window.BookletLabsU1U2.mountPreDiagnostic(document.getElementById('lab-pre-diagnostic'));
      window.BookletLabsU1U2.mountCiaExplorer(document.getElementById('lab-cia-explorer'));
      window.BookletLabsU1U2.mountSha256Lab(document.getElementById('lab-sha256'));
      window.BookletLabsU1U2.mountCiaDragMatch(document.getElementById('lab-cia-dragmatch'));
      window.BookletLabsU1U2.mountUnit1Storyboard(document.getElementById('lab-u1-storyboard'));
      if (typeof window.BookletLabsU1U2.mountNistVideo === 'function') {
        window.BookletLabsU1U2.mountNistVideo(document.getElementById('video-nist-wrap'));
      }
      window.BookletLabsU1U2.mountMalwareExplorer(document.getElementById('lab-malware-explorer'));
      window.BookletLabsU1U2.mountMalwareComparator(document.getElementById('lab-malware-cmp'));
      window.BookletLabsU1U2.mountIncidentDrill(document.getElementById('lab-incident-drill'));
    }
    if (window.BookletLabsU3U4) {
      window.BookletLabsU3U4.mountPhishingLab(document.getElementById('lab-phishing'));
      window.BookletLabsU3U4.mountVishingSimulator(document.getElementById('lab-vishing'));
      window.BookletLabsU3U4.mountPasswordLab(document.getElementById('lab-password'));
      window.BookletLabsU3U4.mountFirewallEdrToggle(document.getElementById('lab-fw-edr'));
      window.BookletLabsU3U4.mountBackup321Validator(document.getElementById('lab-backup321'));
      window.BookletLabsU3U4.mountUnit4Walkthrough(document.getElementById('lab-u4-walkthrough'));
      if (typeof window.BookletLabsU3U4.mountUnit4Video === 'function') {
        window.BookletLabsU3U4.mountUnit4Video(document.getElementById('video-u4-wrap'));
      }
      window.BookletLabsU3U4.mountReadinessChecklist(document.getElementById('lab-readiness'));
    }
    if (window.BookletAssessments) {
      window.BookletAssessments.mountActivity(document.getElementById('activity-a1'), 'a1');
      window.BookletAssessments.mountActivity(document.getElementById('activity-a2'), 'a2');
      window.BookletAssessments.mountActivity(document.getElementById('activity-a3'), 'a3');
      window.BookletAssessments.mountActivity(document.getElementById('activity-a4'), 'a4');
      window.BookletAssessments.mountQuiz(document.getElementById('quiz-u1'), 'u1');
      window.BookletAssessments.mountQuiz(document.getElementById('quiz-u2'), 'u2');
      window.BookletAssessments.mountQuiz(document.getElementById('quiz-u3'), 'u3');
      window.BookletAssessments.mountQuiz(document.getElementById('quiz-u4'), 'u4');
      window.BookletAssessments.mountQuiz(document.getElementById('quiz-final'), 'final');
      window.BookletAssessments.mountFeedbackKey(document.getElementById('feedback-report'));
    }
    // Ensure only one audio/video element plays at a time and pause when switching pages
    document.addEventListener('play', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLMediaElement)) return;
      document.querySelectorAll('video, audio').forEach((m) => {
        if (m !== target && !m.paused) m.pause();
      });
    }, true);
    window.addEventListener('booklet:pagechange', () => {
      document.querySelectorAll('video, audio').forEach((m) => {
        if (!m.paused) m.pause();
      });
    });
  }

  function wireNavigationEvents() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-goto]');
      if (!target || target.closest('#toc-drawer')) return;
      const p = Number(target.dataset.goto);
      if (Number.isInteger(p)) window.BookletRouter.goToPage(p);
    });
    document.getElementById('btn-prev-page').addEventListener('click', () => {
      window.BookletRouter.stepPage(-1);
    });
    document.getElementById('btn-next-page').addEventListener('click', () => {
      window.BookletRouter.stepPage(1);
    });

    const triggerPrint = () => {
      const dlg = document.getElementById('settings-dialog');
      if (dlg && dlg.open) dlg.close();
      if (window.BookletAssessments && typeof window.BookletAssessments.openPdfOrPrint === 'function') {
        window.BookletAssessments.openPdfOrPrint();
      } else {
        window.print();
      }
    };
    document.getElementById('settings-print-btn')?.addEventListener('click', triggerPrint);

    /* RTL book keyboard shortcuts: ArrowLeft = Next, ArrowRight = Prev */
    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (document.querySelector('dialog[open]')) return;
      if (window.BookletGames && typeof window.BookletGames.hasActiveGame === 'function' && window.BookletGames.hasActiveGame()) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        window.BookletRouter.stepPage(1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        window.BookletRouter.stepPage(-1);
      }
    });

    window.addEventListener('hashchange', () => {
      if (window.BookletRouter.isSuppressingHash && window.BookletRouter.isSuppressingHash()) return;
      const route = window.BookletRouter.parseHash();
      window.BookletRouter.goToPage(route.page, { lab: route.lab, quiz: route.quiz, instant: true });
    });
  }

  function setupBookScrubber() {
    const nav = document.getElementById('book-scrubber');
    if (!nav) return;
    const pages = (window.BOOKLET_DATA && window.BOOKLET_DATA.pages) || [];
    nav.innerHTML = pages
      .map(
        (p) => `<button type="button" class="scrub-dot" data-page="${p.num}" data-goto="${p.num}" title="ص ${AR_NUM(p.num)}: ${esc(p.tocLabel)}" aria-label="انتقال إلى صفحة ${AR_NUM(p.num)}: ${esc(p.tocLabel)}">${AR_NUM(p.num)}</button>`
      )
      .join('');
  }

  function setupSpreadToggle() {
    const shell = document.getElementById('app-shell');
    const btn = document.getElementById('btn-spread-toggle');
    if (!shell || !btn) return;
    const apply = (on) => {
      const safe = Boolean(on);
      shell.setAttribute('data-spread', safe ? 'true' : 'false');
      btn.setAttribute('aria-pressed', safe ? 'true' : 'false');
      btn.querySelector('span').textContent = safe ? 'صفحة واحدة' : 'صفحتان';
      if (window.BookletStorage) window.BookletStorage.saveState({ spreadMode: safe });
      if (window.BookletRouter && typeof window.BookletRouter.refreshView === 'function') {
        window.BookletRouter.refreshView();
      }
    };
    const st = window.BookletStorage ? window.BookletStorage.loadState() : {};
    apply(Boolean(st.spreadMode));
    btn.addEventListener('click', () => apply(shell.getAttribute('data-spread') !== 'true'));
    window.addEventListener('resize', () => {
      if (window.BookletRouter && typeof window.BookletRouter.refreshView === 'function') {
        window.BookletRouter.refreshView();
      }
    });
  }

  function setupFlipCards() {
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.flip-card');
      if (!card) return;
      const pressed = card.getAttribute('aria-pressed') === 'true';
      card.setAttribute('aria-pressed', pressed ? 'false' : 'true');
    });
  }

  function setupPageTools() {
    const syncTools = () => {
      if (!window.BookletStorage) return;
      const st = window.BookletStorage.loadState();
      const bms = st.bookmarks || [];
      const notes = st.notes || {};
      document.querySelectorAll('[data-bookmark-btn]').forEach((btn) => {
        const pn = Number(btn.dataset.bookmarkBtn);
        const on = bms.includes(pn);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.innerHTML = `${I(on ? 'bookmarkFilled' : 'bookmark', 14)} <span>${on ? 'محفوظة' : 'إشارة'}</span>`;
      });
      document.querySelectorAll('[data-note-input]').forEach((ta) => {
        const pn = String(ta.dataset.noteInput);
        if (document.activeElement !== ta) ta.value = notes[pn] || '';
      });
      document.querySelectorAll('#book-scrubber .scrub-dot').forEach((dot) => {
        dot.setAttribute('data-bookmarked', bms.includes(Number(dot.dataset.page)) ? 'true' : 'false');
      });
    };

    document.addEventListener('click', (e) => {
      const bmBtn = e.target.closest('[data-bookmark-btn]');
      if (bmBtn && window.BookletStorage) {
        const pn = Number(bmBtn.dataset.bookmarkBtn);
        const st = window.BookletStorage.loadState();
        const set = new Set(st.bookmarks || []);
        if (set.has(pn)) set.delete(pn);
        else set.add(pn);
        window.BookletStorage.saveState({ bookmarks: Array.from(set).sort((a, b) => a - b) });
        syncTools();
        return;
      }
      const noteBtn = e.target.closest('[data-note-btn]');
      if (noteBtn) {
        const pn = noteBtn.dataset.noteBtn;
        const drawer = document.getElementById(`note-drawer-${pn}`);
        if (!drawer) return;
        const nextHidden = !drawer.hidden;
        drawer.hidden = nextHidden;
        noteBtn.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
        if (!nextHidden) document.getElementById(`note-input-${pn}`)?.focus();
        return;
      }
      const speakBtn = e.target.closest('[data-speak-page]');
      if (speakBtn) {
        const pn = Number(speakBtn.dataset.speakPage);
        if (!('speechSynthesis' in window)) return;
        const wasOn = speakBtn.getAttribute('aria-pressed') === 'true';
        window.speechSynthesis.cancel();
        document.querySelectorAll('[data-speak-page]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        if (wasOn) return;
        const sec = document.querySelector(`[data-book-page="${pn}"]`);
        if (!sec) return;
        const text = Array.from(sec.querySelectorAll('h2, h3, p.prose'))
          .map((el) => el.textContent.trim())
          .filter(Boolean)
          .slice(0, 6)
          .join('. ');
        if (!text) return;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-EG';
        u.rate = 0.96;
        u.onend = () => speakBtn.setAttribute('aria-pressed', 'false');
        speakBtn.setAttribute('aria-pressed', 'true');
        window.speechSynthesis.speak(u);
      }
    });

    document.addEventListener('input', (e) => {
      const ta = e.target.closest('[data-note-input]');
      if (!ta || !window.BookletStorage) return;
      const pn = String(ta.dataset.noteInput);
      const st = window.BookletStorage.loadState();
      const notes = Object.assign({}, st.notes || {});
      if (ta.value.trim()) notes[pn] = ta.value;
      else delete notes[pn];
      window.BookletStorage.saveState({ notes });
    });

    syncTools();
    window.syncBookletPageTools = syncTools;
  }

  function setupMedalsDialog() {
    const dlg = document.getElementById('medals-dialog');
    const openBtn = document.getElementById('btn-medals-open');
    const closeBtn = document.getElementById('medals-close');
    const bodyEl = document.getElementById('medals-dialog-body');
    const countEl = document.getElementById('medals-count');
    if (!dlg || !openBtn || !bodyEl) return;

    const meta = (window.BookletGames && window.BookletGames.GAME_META) || {};
    const keys = ['cia', 'malware', 'phishing', 'firewall'];
    const pages = (window.BOOKLET_DATA && window.BOOKLET_DATA.pages) || [];

    const refresh = () => {
      const st = window.BookletStorage ? window.BookletStorage.loadState() : {};
      const games = st.games || {};
      const earnedCount = keys.filter((k) => games[k] && games[k].medal).length;
      if (countEl) countEl.textContent = `${AR_NUM(earnedCount)}/${AR_NUM(4)}`;
      const bms = st.bookmarks || [];

      const cards = keys.map((k) => {
        const g = games[k] || { best: 0, total: 6, medal: false };
        const info = meta[k] || { medalTitle: k, page: 1 };
        return `
          <div class="medal-card ${g.medal ? 'is-earned' : ''}">
            <span style="color:${g.medal ? 'var(--brand-emerald)' : 'var(--text-muted)'};">${I(g.medal ? 'trophy' : 'gamepad', 22)}</span>
            <div>
              <strong>${esc(info.medalTitle)}</strong>
              <small>${g.medal ? `مكتسب (${AR_NUM(g.best)}/٦)` : `أفضل نتيجة: ${AR_NUM(g.best || 0)}/٦`}</small>
            </div>
          </div>`;
      }).join('');

      const bmHtml = bms.length
        ? `<div class="bookmarks-list">${bms.map((p) => {
            const m = pages.find((x) => x.num === p);
            return `<button type="button" class="btn btn-sm btn-soft" data-bm-jump="${p}">ص ${AR_NUM(p)}: ${esc(m ? m.tocLabel : '')}</button>`;
          }).join('')}</div>`
        : '<p class="prose" style="font-size:0.84rem; margin:0.25rem 0 0; color:var(--text-muted);">لا توجد إشارات مرجعية محفوظة بعد.</p>';

      bodyEl.innerHTML = `
        <h3 class="subhead" style="margin-block-start:0;">${I('trophy', 16)} <span>أوسمة الألعاب التعليمية (${AR_NUM(earnedCount)} من ٤)</span></h3>
        <div class="medals-grid">${cards}</div>
        <h3 class="subhead">${I('bookmarkFilled', 16)} <span>الإشارات المرجعية</span></h3>
        ${bmHtml}`;
    };

    openBtn.addEventListener('click', () => {
      refresh();
      dlg.showModal();
    });
    closeBtn?.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
      const jump = e.target.closest('[data-bm-jump]');
      if (jump) {
        dlg.close();
        window.BookletRouter.goToPage(Number(jump.dataset.bmJump));
      }
    });
    window.addEventListener('booklet:gamestate', refresh);
    refresh();
  }

  function setupPageTurnGestures() {
    const stage = document.getElementById('book-stage');
    if (!stage) return;

    stage.addEventListener('click', (e) => {
      const ear = e.target.closest('.page-corner-ear');
      if (!ear) return;
      const dir = ear.dataset.cornerDir;
      window.BookletRouter.stepPage(dir === 'next' ? 1 : -1);
    });

    const BLOCK_SEL = 'button, a, input, textarea, select, label, canvas, .panel-game, .flip-card, .dnd-card, .dnd-zone, .table-wrapper, .anatomy-pin, .svg-clickable, .page-note-drawer, .swipe-card, .fig-zoom-btn';
    const activePointers = new Set();
    let dragStartX = null;
    let dragStartY = null;
    let dragPageEl = null;
    let dragged = false;

    const finishDrag = (e) => {
      if (e && e.pointerId !== undefined) activePointers.delete(e.pointerId);
      if (dragStartX === null) return;
      const dx = e ? e.clientX - dragStartX : 0;
      const dy = e ? e.clientY - dragStartY : 0;
      if (dragPageEl) {
        dragPageEl.classList.remove('is-dragging');
        dragPageEl.style.transform = '';
      }
      if (e && e.pointerId !== undefined && stage.hasPointerCapture && stage.hasPointerCapture(e.pointerId)) {
        try { stage.releasePointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
      }
      const shouldTurn = dragged && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3;
      dragStartX = null;
      dragStartY = null;
      dragPageEl = null;
      dragged = false;
      if (shouldTurn) {
        // RTL Arabic book: dragging rightward turns to NEXT page, leftward turns to PREVIOUS page
        window.BookletRouter.stepPage(dx > 0 ? 1 : -1);
      }
    };

    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerId !== undefined) activePointers.add(e.pointerId);
      // Allow two-finger native pinch-to-zoom without hijacking the gesture
      if (!e.isPrimary || activePointers.size > 1) {
        finishDrag(null);
        return;
      }
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest(BLOCK_SEL)) return;
      if (window.getSelection && String(window.getSelection()).trim().length > 0) return;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragPageEl = e.target.closest('.book-page[data-active="true"]');
      dragged = false;
    });

    stage.addEventListener('pointermove', (e) => {
      if (activePointers.size > 1) {
        finishDrag(null);
        return;
      }
      if (dragStartX === null || !dragPageEl) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (!dragged && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        dragged = true;
        dragPageEl.classList.add('is-dragging');
        if (window.getSelection) {
          try { window.getSelection().removeAllRanges(); } catch (_err) { /* ignore */ }
        }
        try { stage.setPointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
      }
      if (dragged) {
        e.preventDefault();
        const clamped = Math.max(-140, Math.min(140, dx));
        const tilt = (clamped / 140) * 6;
        dragPageEl.style.transform = `perspective(1200px) translateX(${clamped * 0.45}px) rotateY(${-tilt}deg)`;
      }
    });

    stage.addEventListener('pointerup', finishDrag);
    stage.addEventListener('pointercancel', (e) => {
      if (e && e.pointerId !== undefined) activePointers.delete(e.pointerId);
      finishDrag(null);
    });
  }

  function setupMediaLightbox() {
    const dlg = document.getElementById('media-lightbox');
    const stageEl = document.getElementById('lb-stage');
    const capEl = document.getElementById('lightbox-caption');
    const pctEl = document.getElementById('lb-zoom-pct');
    const btnIn = document.getElementById('lb-zoom-in');
    const btnOut = document.getElementById('lb-zoom-out');
    const btnReset = document.getElementById('lb-zoom-reset');
    const btnClose = document.getElementById('lb-close');
    if (!dlg || !stageEl || !pctEl) return;

    let zoom = 1;
    let baseW = 640;
    let mediaEl = null;
    let isSvg = false;
    let baseH = 360;

    const applyZoom = (next) => {
      zoom = Math.max(0.75, Math.min(3.0, Math.round(next * 100) / 100));
      pctEl.textContent = `${AR_NUM(Math.round(zoom * 100))}٪`;
      if (!mediaEl) return;
      if (isSvg) {
        mediaEl.setAttribute('width', String(Math.round(baseW * zoom)));
        mediaEl.setAttribute('height', String(Math.round(baseH * zoom)));
        mediaEl.style.width = `${Math.round(baseW * zoom)}px`;
        mediaEl.style.height = `${Math.round(baseH * zoom)}px`;
      } else {
        mediaEl.style.width = `${Math.round(baseW * zoom)}px`;
        mediaEl.style.height = 'auto';
      }
    };

    const openRaster = (img) => {
      stageEl.innerHTML = '';
      isSvg = false;
      const clone = document.createElement('img');
      clone.src = img.currentSrc || img.src;
      clone.alt = img.alt || '';
      clone.className = 'lightbox-img';
      stageEl.appendChild(clone);
      mediaEl = clone;
      const fig = img.closest('figure');
      const cap = fig?.querySelector('figcaption')?.textContent?.trim() || img.alt || 'معاينة الصورة';
      if (capEl) capEl.textContent = cap;
      baseW = Math.min(Math.max(window.innerWidth - 40, 320), 960);
      if (!dlg.open) dlg.showModal();
      applyZoom(window.innerWidth < 640 ? 1.5 : 1.0);
    };

    const openSvg = (svg, titleText) => {
      stageEl.innerHTML = '';
      isSvg = true;
      const clone = svg.cloneNode(true);
      clone.classList.add('lightbox-svg');
      const vb = (svg.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
      const rect = svg.getBoundingClientRect();
      const aspect = vb.length === 4 && vb[2] > 0 && vb[3] > 0
        ? vb[3] / vb[2]
        : (rect.width > 0 ? rect.height / rect.width : 0.6);
      baseW = Math.min(Math.max(window.innerWidth - 40, 320), 900);
      baseH = Math.round(baseW * aspect);
      clone.removeAttribute('style');
      stageEl.appendChild(clone);
      mediaEl = clone;
      if (capEl) capEl.textContent = titleText || 'معاينة الشكل التوضيحي';
      if (!dlg.open) dlg.showModal();
      applyZoom(window.innerWidth < 640 ? 1.65 : 1.15);
    };

    // Inject subtle zoom button on SVG diagram captions
    document.querySelectorAll('.figure-block figcaption, .info-card-toggle .tab-strip').forEach((hdr) => {
      if (hdr.querySelector('.fig-zoom-btn')) return;
      const wrap = hdr.closest('.figure-block, .info-card-toggle');
      const svg = wrap && wrap.querySelector('svg');
      if (!svg) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fig-zoom-btn';
      btn.setAttribute('aria-label', 'تكبير الشكل التوضيحي');
      btn.textContent = 'تكبير';
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const curSvg = wrap.querySelector('svg');
        const cap = wrap.querySelector('figcaption')?.textContent?.replace('تكبير', '').trim() || 'شكل توضيحي';
        if (curSvg) openSvg(curSvg, cap);
      });
      hdr.appendChild(btn);
    });

    // Click any photo, editorial illustration, screenshot, unit hero, or cover art to inspect & zoom
    const RASTER_SEL = '.editorial-figure img, .photo-figure img, .screenshot-figure img, .unit-hero img, .cover-art-frame img';
    document.getElementById('book-stage')?.addEventListener('click', (e) => {
      const img = e.target.closest(RASTER_SEL);
      if (img) {
        e.preventDefault();
        openRaster(img);
      }
    });

    btnIn?.addEventListener('click', () => applyZoom(zoom + 0.35));
    btnOut?.addEventListener('click', () => applyZoom(zoom - 0.35));
    btnReset?.addEventListener('click', () => applyZoom(1));
    btnClose?.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderPageSections();
    buildTocLists();
    setupBookScrubber();
    setupThemeControl();
    setupFontScale();
    setupPagerStyleControl();
    setupSoundToggle();
    setupDrawer();
    setupDialogs();
    mountAllModules();
    setupFlipCards();
    setupPageTools();
    setupMedalsDialog();
    wireNavigationEvents();
    setupPageTurnGestures();
    setupMediaLightbox();
    setupSpreadToggle();

    /* Auto-hide header fallback for engines without scroll-state container queries */
    if (!CSS.supports('container-type', 'scroll-state')) {
      const header = document.querySelector('.app-header');
      let lastY = window.scrollY;
      window.addEventListener('scroll', () => {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const y = Math.max(0, Math.min(window.scrollY, maxScroll));
        if (y === lastY) return;
        header?.classList.toggle('is-hidden', y > lastY && y > (header.offsetHeight || 48));
        lastY = y;
      }, { passive: true });
    }

    const initial = window.BookletRouter.parseHash();
    window.BookletRouter.goToPage(initial.page, { lab: initial.lab, quiz: initial.quiz, instant: true });
    window.updateBookletProgress();
  });
})();
