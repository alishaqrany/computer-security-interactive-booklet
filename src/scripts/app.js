/* Core application bootstrap: renders 15 pages from window.BOOKLET_DATA and wires reader shell */
(function () {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const AR_NUM = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

  /* Deferred Phase 2 extension hook for Guardrailed AI Study Assistant */
  window.BOOKLET_HOOKS = {
    assistantMounted: false,
    registerAssistant(mountFn) {
      const slot = document.querySelector('[data-ai-assistant-slot]');
      if (!slot || typeof mountFn !== 'function' || this.assistantMounted) return;
      mountFn(slot, {
        getCurrentPage: () => window.BookletRouter.getCurrentPage(),
        getBookletData: () => window.BOOKLET_DATA,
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

  function bannerHtml(unitLabel, title) {
    return `
      <header class="page-banner">
        <span class="page-unit-label">${esc(unitLabel)}</span>
        <h2 class="page-title">${esc(title)}</h2>
      </header>`;
  }

  function footerHtml(num) {
    return `
      <footer class="page-footer-note">
        <span>الكتيب الإلكتروني التفاعلي: أمن الحاسب — طلاب الفرقة الرابعة حاسب آلي</span>
        <span>صفحة ${AR_NUM(num)} من ${AR_NUM(15)}</span>
      </footer>`;
  }

  function renderPageSections() {
    const D = window.BOOKLET_DATA;
    const M = D.meta;
    const stage = document.getElementById('book-stage');

    const pagesHtml = [
      /* PAGE 1: COVER */
      `<section class="book-page" data-book-page="1" data-active="true" aria-label="الغلاف">
        <div class="cover-header">
          <img class="cover-logo" data-asset="logo_minia" src="../assets/logos/logo_minia_univ.png" alt="شعار جامعة المنيا" />
          <div class="cover-inst">
            <strong>${esc(M.university)}</strong>
            <span>${esc(M.faculty)} — ${esc(M.department)}</span>
          </div>
          <img class="cover-logo" data-asset="logo_faculty" src="../assets/logos/logo_faculty.png" alt="شعار كلية التربية النوعية بجامعة المنيا" />
        </div>
        <div class="cover-hero">
          <p class="cover-kicker">${esc(M.kicker)}</p>
          <h1 class="cover-title">${esc(M.title)}</h1>
          <p class="cover-subtitle">${esc(M.subtitle)}</p>
          <p class="cover-tagline">${esc(M.tagline)}</p>
          <div class="cover-actions">
            <button type="button" class="btn btn-primary" data-goto="2">ابدأ القراءة من دليل الاستخدام</button>
            <button type="button" class="btn" data-goto="4">انتقل مباشرة للوحدة الأولى</button>
            <button type="button" class="btn" id="cover-print-btn">نسخة PDF / طباعة (١٥ صفحة)</button>
          </div>
        </div>
        ${makeTable('البيانات التعريفية للكتيب التفاعلي', ['مواصفة الكتيب التفاعلي', 'البيان التفصيلي'], [
          ['الفئة المستهدفة', esc(M.audience)],
          ['البنية وعدد الصفحات', '٤ وحدات تعليمية متعمقة ضمن ١٥ صفحة (مطابق لمدى ١٠–١٥ صفحة).'],
          ['المكونات البيداغوجية', 'العنوان + إرشادات الاستخدام + الهدف العام + ٨ أهداف إجرائية + ٣ مخططات + مختبرات تفاعلية حية + ٤ أنشطة + تقويم بنائي وختامي وتغذية راجعة.'],
          ['إعداد الباحث', esc(`${M.researcher} — ${M.department}، ${M.faculty}، ${M.university}.`)],
          ['الإشراف الأكاديمي', esc(`${M.supervisor} — للعام الجامعي ${M.year}.`)],
        ])}
        ${footerHtml(1)}
      </section>`,

      /* PAGE 2: INSTRUCTIONS & TOC */
      `<section class="book-page" data-book-page="2" data-active="false" aria-label="إرشادات الاستخدام">
        ${bannerHtml('دليل المتعلم', 'إرشادات الاستخدام وخارطة التنقل داخل الكتيب')}
        <p class="prose">صُمم هذا الكتيب التفاعلي حول «أمن الحاسب» لطلاب الفرقة الرابعة حاسب آلي؛ وهو يدمج الشرح العلمي والمخططات العربية مع مختبرات تفاعلية حقيقية، وأنشطة تطبيقية، وتقويم بنائي بتصحيح فوري.</p>
        <h3 class="subhead">أولاً: خطوات الدراسة المثلى (٥ خطوات):</h3>
        <ol class="clean-list">
          <li><strong>التهيئة وتحديد الأهداف:</strong> اقرأ الهدف العام والأهداف الإجرائية في <button type="button" class="inline-link-btn" data-goto="3">صفحة ٣</button> لتكوين صورة واضحة عن نواتج التعلم.</li>
          <li><strong>المحتوى والمختبرات التفاعلية:</strong> تأمل المخططات البصرية وجرّب المختبرات الحية (مثلث <bdi dir="ltr">CIA</bdi>، محاكي <bdi dir="ltr">SHA-256</bdi>، مختبر التصيد، وحاسبة إنتروبيا كلمة المرور).</li>
          <li><strong>المثال المحلول قبل النشاط:</strong> تتبّع خطوات التحليل في المثال التطبيقي قبل حل النشاط المستقل.</li>
          <li><strong>التحقق بالتقويم البنائي والشامل:</strong> أجب عن أسئلة كل وحدة ثم التقويم الشامل في <button type="button" class="inline-link-btn" data-goto="14">صفحة ١٤</button> وراجع التغذية الراجعة في <button type="button" class="inline-link-btn" data-goto="15">صفحة ١٥</button>.</li>
          <li><strong>التكامل مع نسخة <bdi dir="ltr">Interactive PDF</bdi>:</strong> يمكنك استخدام الأسهم (<bdi dir="ltr">ArrowLeft</bdi> للتالي و<bdi dir="ltr">ArrowRight</bdi> للسابق) أو الطباعة للحصول على نسخة <bdi dir="ltr">A4</bdi> مطابقة.</li>
        </ol>
        <h3 class="subhead">ثانياً: دليل رموز ومكونات التفاعل:</h3>
        ${makeTable('دليل رموز التفاعل', ['الرمز الإرشادي', 'الدلالة الوظيفية', 'آلية التفاعل المطلوبة'], [
          ['[شكل توضيحي مدمج]', 'مخطط مفاهيمي أو إنفوجرافيك عربي داخل الصفحة', 'قراءة العلاقات وربطها بالشرح النصي المجاور.'],
          ['[مختبر تفاعلي حي]', 'محاكاة عملية تعمل داخل المتصفح أوفلاين', 'تعديل المدخلات أو النقر على المواضع لرصد النتيجة فورياً.'],
          ['[نشاط تطبيقي]', 'مهمة تشخيص أو تحليل أو مطابقة', 'تنفيذ المهارة ثم مقارنة إجابتك بنموذج الحل.'],
          ['[تقويم بنائي]', 'أسئلة مرحلية عقب كل وحدة وختامية شاملة', 'اختيار الإجابة والتحقق الفوري مع رابط المراجعة.'],
        ])}
        <h3 class="subhead">ثالثاً: فهرس وحدات الكتيب (انقر للانتقال المباشر):</h3>
        ${makeTable('فهرس الكتيب', ['القسم / الوحدة', 'أبرز المحاور والمختبرات والأنشطة', 'الصفحة'], [
          ['التمهيد والأهداف', 'الغلاف، إرشادات الاستخدام والفهرس، الهدف العام والأهداف الإجرائية', '<button type="button" class="inline-link-btn" data-goto="1">١ – ٣</button>'],
          ['الوحدة الأولى', 'مفهوم أمن الحاسب ومثلث <bdi dir="ltr">CIA</bdi> + محاكي <bdi dir="ltr">SHA-256</bdi> + نشاط وتقويم ١', '<button type="button" class="inline-link-btn" data-goto="4">٤ – ٦</button>'],
          ['الوحدة الثانية', 'التهديدات والبرمجيات السبع + محاكي الاستجابة <bdi dir="ltr">NIST</bdi> + نشاط وتقويم ٢', '<button type="button" class="inline-link-btn" data-goto="7">٧ – ٨</button>'],
          ['الوحدة الثالثة', 'الهندسة الاجتماعية + مختبر التصيد (٥ نقاط) + محاكي <bdi dir="ltr">Vishing</bdi> + تقويم ٣', '<button type="button" class="inline-link-btn" data-goto="9">٩ – ١٠</button>'],
          ['الوحدة الرابعة', 'كلمات المرور و<bdi dir="ltr">2FA</bdi> + <bdi dir="ltr">Firewall/EDR</bdi> + <bdi dir="ltr">VPN</bdi> + قاعدة <bdi dir="ltr">3-2-1</bdi> + تقويم ٤', '<button type="button" class="inline-link-btn" data-goto="11">١١ – ١٣</button>'],
          ['التقويم والختام', 'التقويم الشامل ودراسة الحالة + مفتاح التغذية الراجعة والمراجع', '<button type="button" class="inline-link-btn" data-goto="14">١٤ – ١٥</button>'],
        ])}
        ${footerHtml(2)}
      </section>`,

      /* PAGE 3: GOAL & OBJECTIVES */
      `<section class="book-page" data-book-page="3" data-active="false" aria-label="الهدف العام والأهداف الإجرائية">
        ${bannerHtml('الإطار التعليمي', 'الهدف العام والأهداف الإجرائية ومصفوفة التقويم')}
        <div class="panel panel-pine">
          <div class="panel-head">الهدف العام للكتيب التفاعلي</div>
          <div class="panel-body">
            <p class="prose" style="margin:0;">تنمية المعارف التأسيسية والمتقدمة والمهارات التطبيقية لدى طلاب الفرقة الرابعة حاسب آلي لفهم مبادئ أمن الحاسب ومثلث الحماية (<bdi dir="ltr">CIA</bdi>) وآلياته التقنية، وتشخيص التهديدات والبرمجيات الخبيثة والاستجابة لها وفق بروتوكولات قياسية، وتحليل هجمات الهندسة الاجتماعية والتصيد الإلكتروني، وتوظيف آليات الحماية العملية للشبكات والبيانات في سياقاتهم الأكاديمية والمهنية بمسؤولية ووعي.</p>
          </div>
        </div>
        <h3 class="subhead">الأهداف الإجرائية (السلوكية) ومصفوفة ربطها بالمحتوى والتقويم:</h3>
        <p class="prose">بعد الانتهاء من دراسة هذا الكتيب والتفاعل مع مخططاته وأنشطته، يُتوقع من الطالب أن يكون قادراً على أن:</p>
        ${makeTable(
          'الأهداف الإجرائية الثمانية ومواضع القياس',
          ['م', 'الهدف الإجرائي (قابل للملاحظة والقياس)', 'المستوى (بلوم)', 'الوحدة وموضع القياس'],
          D.objectives.map((o) => [
            AR_NUM(o.id),
            esc(o.text),
            esc(o.bloom),
            `<button type="button" class="inline-link-btn" data-goto="${o.pages[0]}">${esc(o.unit)} — ${esc(o.measureRef)}</button>`,
          ])
        )}
        <div class="panel panel-warn">
          <div class="panel-head">تشخيص ذاتي سريع قبل البدء بالوحدة الأولى</div>
          <div class="panel-body">
            <p class="prose" style="margin:0;">فكّر بصدق: (١) هل تعرف الفرق الدقيق بين أمن المعلومات والأمن السيبراني؟ (٢) هل تعتمد على تطبيق مصادقة (<bdi dir="ltr">TOTP</bdi>) أم الرسائل النصية (<bdi dir="ltr">SMS</bdi>) فقط؟ (٣) هل تتصل بشبكة واي فاي عامة في مقهى دون <bdi dir="ltr">VPN</bdi> لتسجيل الدخول إلى حسابك الجامعي؟ احتفظ بإجاباتك لمقارنتها بعد إتمام الوحدة الرابعة.</p>
          </div>
        </div>
        ${footerHtml(3)}
      </section>`,

      /* PAGE 4: UNIT 1 PART 1 */
      `<section class="book-page" data-book-page="4" data-active="false" aria-label="الوحدة الأولى: المفهوم ومثلث CIA">
        ${bannerHtml('الوحدة الأولى', 'مفهوم أمن الحاسب ومثلث الحماية (CIA Triad)')}
        <h3 class="subhead">١. الفرق بين أمن الحاسب وأمن المعلومات والأمن السيبراني:</h3>
        <p class="prose">يميز التخصص الأكاديمي بين نطاق كل مصطلح بدقة (<bdi dir="ltr">Stallings &amp; Brown, 2018; NIST, 2024</bdi>)؛ إذ يركز أمن الحاسب على حماية النظام الحاسوبي ذاته، بينما يشمل أمن المعلومات حماية البيانات بأي صورة (رقمية أو ورقية أو شفوية)، ويعالج الأمن السيبراني حماية الأصول المتصلة بالإنترنت والشبكات.</p>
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
        <h3 class="subhead">٢. أضلاع مثلث الحماية الأساسي (<bdi dir="ltr">CIA Triad</bdi>):</h3>
        <figure class="figure-block">
          <figcaption>شكل (١): مثلث الحماية الأساسي (<bdi dir="ltr">CIA Triad</bdi>) — السرية، السلامة، والتوافر</figcaption>
          <img data-asset="diag_cia" src="../assets/diagrams/diag_cia_triad.png" alt="مخطط مثلث يوضح ركائز أمن الحاسب الثلاث: السرية عبر التشفير وصلاحيات RBAC، السلامة عبر التوقيع الرقمي وSHA-256، والتوافر عبر النسخ الاحتياطي وصد هجمات DDoS." />
        </figure>
        <div data-lab-id="cia" id="lab-cia-explorer"></div>
        <p class="prose">تتكامل هذه الأضلاع الثلاثة مع الأصالة (<bdi dir="ltr">Authenticity</bdi>) للتحقق من هوية المرسل أو المستخدم، وعدم الإنكار (<bdi dir="ltr">Non-repudiation</bdi>) لضمان عدم قدرة أي طرف على إنكار معاملة موقعة (<bdi dir="ltr">NIST, 2024</bdi>).</p>
        ${footerHtml(4)}
      </section>`,

      /* PAGE 5: UNIT 1 PART 2 */
      `<section class="book-page" data-book-page="5" data-active="false" aria-label="الوحدة الأولى: الآليات التقنية ومحاكي SHA-256">
        ${bannerHtml('الوحدة الأولى — الآليات التقنية', 'تطبيق مثلث الحماية (CIA) ومحاكي التجزئة SHA-256')}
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
        <div class="panel panel-media">
          <div class="panel-head">[مثال تطبيقي محلول] كيف تُشخّص انتهاك مثلث CIA وتحدد الآلية المفقودة؟</div>
          <div class="panel-body">
            <p class="prose"><strong>الموقف:</strong> أرسل قسم شؤون الطلاب ملف نتائج التخرج عبر البريد، فاعترضه طالب وعدّل درجته من (٧٢) إلى (٩٢)، ثم تعطل خادم البوابة لاحقاً بسبب محاولة دخول مكثفة.</p>
            <p class="prose" style="margin:0;"><strong>التحليل:</strong> (١) تعديل الدرجة انتهاك لمبدأ <strong>السلامة (<bdi dir="ltr">Integrity</bdi>)</strong> ويُكشف باستخدام دالة <bdi dir="ltr">SHA-256</bdi> أو التوقيع الرقمي. (٢) تعطل البوابة انتهاك لمبدأ <strong>التوافر (<bdi dir="ltr">Availability</bdi>)</strong> ويُعالج بتوزيع الأحمال وآليات صد <bdi dir="ltr">DDoS</bdi>.</p>
          </div>
        </div>
        <div id="lab-u1-storyboard"></div>
        ${footerHtml(5)}
      </section>`,

      /* PAGE 6: UNIT 1 ACTIVITY + QUIZ */
      `<section class="book-page" data-book-page="6" data-active="false" aria-label="نشاط وتقويم الوحدة الأولى">
        ${bannerHtml('تطبيق وتقويم الوحدة ١', 'النشاط التطبيقي والتقويم البنائي للوحدة الأولى')}
        <div id="activity-a1"></div>
        <div data-quiz-id="u1" id="quiz-u1"></div>
        <p class="prose">استعداد للوحدة الثانية: ننتقل الآن للتعرف على التهديدات الأمنية، وفئات البرمجيات الخبيثة السبع، وبروتوكول الاستجابة الفورية وفق <bdi dir="ltr">NIST</bdi>.</p>
        ${footerHtml(6)}
      </section>`,

      /* PAGE 7: UNIT 2 PART 1 */
      `<section class="book-page" data-book-page="7" data-active="false" aria-label="الوحدة الثانية: التهديدات والبرمجيات الخبيثة">
        ${bannerHtml('الوحدة الثانية', 'التهديدات الأمنية وتصنيف البرمجيات الخبيثة (Malware)')}
        <h3 class="subhead">١. مصادر التهديدات الأمنية وثغرات اليوم الصفري (<bdi dir="ltr">Zero-Day</bdi>):</h3>
        <ul class="clean-list">
          <li><strong>التهديدات البشرية:</strong> أخطاء غير متعمدة (حذف ملف أو فتح مرفق مشبوه) أو هجمات متعمدة موجهة.</li>
          <li><strong>التهديدات البرمجية وثغرات <bdi dir="ltr">Zero-Day</bdi>:</strong> استغلال عيوب مسجلة كمعرفات <bdi dir="ltr">CVE</bdi> قبل صدور تحديث أمني لإغلاقها (<bdi dir="ltr">NIST, 2024</bdi>).</li>
          <li><strong>التهديدات المادية والبيئية:</strong> انقطاع التيار، الحرارة المرتفعة، السرقة الفيزيائية، أو تلف وسائط التخزين.</li>
        </ul>
        <figure class="figure-block">
          <figcaption>شكل (٢): خريطة تصنيف البرمجيات الخبيثة وبروتوكول الاستجابة الفورية (<bdi dir="ltr">NIST</bdi>)</figcaption>
          <img data-asset="diag_malware" src="../assets/diagrams/diag_malware_map.png" alt="مخطط يعرض البرمجيات الخبيثة في ست بطاقات (تدمج البطاقة السادسة بين Adware وRootkits) متبوعة بأربع خطوات للاستجابة الفورية: عزل الشبكة، عدم الدفع وتوثيق الأثر، الفحص بالوضع الآمن، والاستعادة وتغيير الأسرار." />
        </figure>
        <div data-lab-id="malware" id="lab-malware-explorer"></div>
        ${makeTable(
          'المقارنة بين فئات البرمجيات الخبيثة السبع',
          ['الفئة (Malware)', 'آلية الانتشار والتسلل', 'الأثر التقني والأمني'],
          D.malwareClasses.map((m) => [
            `${esc(m.ar)}<br><small class="mono-ltr">${esc(m.en)}</small>`,
            esc(m.spread),
            esc(m.impact),
          ])
        )}
        ${footerHtml(7)}
      </section>`,

      /* PAGE 8: UNIT 2 PART 2 */
      `<section class="book-page" data-book-page="8" data-active="false" aria-label="الوحدة الثانية: الاستجابة والنشاط والتقويم">
        ${bannerHtml('الوحدة الثانية — التطبيق والاستجابة', 'بروتوكول الاستجابة الفورية ونشاط وتقويم الوحدة الثانية')}
        <div data-lab-id="incident" id="lab-incident-drill"></div>
        <div id="activity-a2"></div>
        <div data-quiz-id="u2" id="quiz-u2"></div>
        ${footerHtml(8)}
      </section>`,

      /* PAGE 9: UNIT 3 PART 1 */
      `<section class="book-page" data-book-page="9" data-active="false" aria-label="الوحدة الثالثة: الهندسة الاجتماعية والتصيد">
        ${bannerHtml('الوحدة الثالثة', 'الهندسة الاجتماعية والتصيد الإلكتروني (Phishing)')}
        <h3 class="subhead">١. مفهوم الهندسة الاجتماعية وقنوات التصيد الأربع:</h3>
        <p class="prose">تستثمر الهندسة الاجتماعية العنصر البشري عبر التلاعب النفسي (الاستعجال المصطنع، الخوف، الطمع، وانتحال السلطة) لانتزاع بيانات سرية أو تنفيذ إجراء غير آمن (<bdi dir="ltr">NIST, 2024</bdi>).</p>
        ${makeTable(
          'قنوات التصيد الأربع',
          ['قناة التصيد', 'الوسيط المستخدم', 'الخصائص وأسلوب الاستهداف'],
          D.phishingChannels.map((c) => [
            `${esc(c.ar)}<br><small class="mono-ltr">${esc(c.en)}</small>`,
            esc(c.medium),
            esc(c.desc),
          ])
        )}
        <h3 class="subhead">٢. مؤشرات الفحص التقني للبريد الإلكتروني والنطاقات:</h3>
        <ul class="clean-list">
          <li><strong>تزوير النطاق وهجمات <bdi dir="ltr">Homograph</bdi>:</strong> استبدال أحرف متشابهة بصرياً (مثل <bdi dir="ltr">paypa1</bdi> بدلاً من <bdi dir="ltr">paypal</bdi>) لخداع القارئ.</li>
          <li><strong>معاينة الوجهة الحقيقية للرابط (<bdi dir="ltr">URL Hover</bdi>):</strong> قراءة النطاق الذي يسبق أول علامة (<bdi dir="ltr">/</bdi>) مباشرةً دون نقر.</li>
          <li><strong>التحقق من أصالة البريد (<bdi dir="ltr">SPF / DKIM</bdi>):</strong> آليات خادمية تتحقق من صدور الرسالة من الخادم المعتمد للنطاق وعدم العبث برأسها.</li>
        </ul>
        <h3 class="subhead">٣. العلامات الحمراء الخمس لكشف رسالة التصيد:</h3>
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
        ${footerHtml(9)}
      </section>`,

      /* PAGE 10: UNIT 3 PART 2 */
      `<section class="book-page" data-book-page="10" data-active="false" aria-label="الوحدة الثالثة: مختبر التصيد والنشاط والتقويم">
        ${bannerHtml('الوحدة الثالثة — المختبر والتقويم', 'مختبر كشف التصيد ومحاكاة Vishing وتقويم الوحدة الثالثة')}
        <div data-lab-id="phishing" id="lab-phishing"></div>
        <div id="lab-vishing"></div>
        <div id="activity-a3"></div>
        <div data-quiz-id="u3" id="quiz-u3"></div>
        ${footerHtml(10)}
      </section>`,

      /* PAGE 11: UNIT 4 PART 1 */
      `<section class="book-page" data-book-page="11" data-active="false" aria-label="الوحدة الرابعة: الحماية العملية والشبكات">
        ${bannerHtml('الوحدة الرابعة', 'آليات الحماية العملية: كلمات المرور وFirewall وVPN')}
        <h3 class="subhead">١. إنتروبيا كلمات المرور (<bdi dir="ltr">Entropy</bdi>) والمصادقة الثنائية (<bdi dir="ltr">2FA</bdi>):</h3>
        <p class="prose">ترتفع مقاومة كلمة المرور لهجمات التخمين (<bdi dir="ltr">Brute-Force</bdi>) أُسياً بزيادة طولها وتنوع رموزها. استخدم عبارة مرور عشوائية فريدة (١٤ خانة فأكثر) داخل مدير كلمات مرور مشفر (<bdi dir="ltr">Bitwarden</bdi> أو <bdi dir="ltr">KeePass</bdi>)، وفعّل <bdi dir="ltr">2FA</bdi> عبر تطبيق <bdi dir="ltr">TOTP</bdi> أو <bdi dir="ltr">FIDO2</bdi> لتفادي ضعف <bdi dir="ltr">SMS</bdi> أمام <bdi dir="ltr">SIM Swapping</bdi> (<bdi dir="ltr">NIST, 2024</bdi>).</p>
        <div data-lab-id="entropy" id="lab-password-entropy"></div>
        <h3 class="subhead">٢. المقارنة بين <bdi dir="ltr">Firewall</bdi> و<bdi dir="ltr">Antivirus / EDR</bdi>:</h3>
        <div id="lab-fw-edr"></div>
        ${makeTable(
          'مقارنة Firewall مقابل Antivirus / EDR',
          ['معيار المقارنة', 'جدار الحماية (Firewall)', 'مكافح الفيروسات وأنظمة EDR'],
          D.firewallVsEdr.map((r) => [esc(r.criterion), esc(r.firewall), esc(r.edr)])
        )}
        <h3 class="subhead">٣. تأمين الشبكات العامة (<bdi dir="ltr">HTTPS / TLS</bdi> ومخاطر الواي فاي العام و<bdi dir="ltr">VPN</bdi>):</h3>
        <ul class="clean-list">
          <li><strong>هجمات الرجل في المنتصف (<bdi dir="ltr">MitM</bdi>):</strong> تزداد في شبكات الواي فاي المفتوحة بالمقاهي والمطارات (<bdi dir="ltr">Stallings &amp; Brown, 2018</bdi>).</li>
          <li><strong>تشفير النقل (<bdi dir="ltr">HTTPS / TLS</bdi>):</strong> تحقق من رمز القفل وشهادة الأمان قبل إدخال أي بيانات شخصية.</li>
          <li><strong>الشبكة الافتراضية الخاصة (<bdi dir="ltr">VPN</bdi>):</strong> تنشئ نفقاً مشفراً يمنع التنصت في الشبكات العامة، مع تفضيل تجنب المعاملات الحساسة عليها كلياً.</li>
          <li><strong>التحديثات الأمنية الدورية:</strong> أغلق ثغرات الأمان المعروفة (<bdi dir="ltr">CVEs</bdi>) فور صدور التحديثات.</li>
        </ul>
        ${footerHtml(11)}
      </section>`,

      /* PAGE 12: UNIT 4 PART 2 */
      `<section class="book-page" data-book-page="12" data-active="false" aria-label="الوحدة الرابعة: النسخ الاحتياطي وقاعدة 3-2-1">
        ${bannerHtml('الوحدة الرابعة — النسخ الاحتياطي', 'أنواع النسخ الاحتياطي وقاعدة النسخ الذهبية (3-2-1)')}
        <p class="prose">يمثل النسخ الاحتياطي خط الدفاع الأخير ضد أعطال الأجهزة وبرمجيات الفدية؛ ويُختار نوعه وفق حجم البيانات وزمن الاسترداد المطلوب (<bdi dir="ltr">RTO</bdi>).</p>
        ${makeTable(
          'مقارنة أنواع النسخ الاحتياطي',
          ['نوع النسخ', 'آلية الحفظ', 'الميزة الرئيسة', 'الاعتبار / العيب'],
          D.backupTypes.map((b) => [esc(b.type), esc(b.how), esc(b.pro), esc(b.con)])
        )}
        <figure class="figure-block">
          <figcaption>شكل (٣): قاعدة النسخ الاحتياطي الذهبية (<bdi dir="ltr">3-2-1</bdi>)</figcaption>
          <img data-asset="diag_backup" src="../assets/diagrams/diag_backup_321.png" alt="إنفوجرافيك من ثلاث بطاقات يشرح الاحتفاظ بثلاث نسخ من البيانات على وسيطين مختلفين مع نسخة واحدة مشفرة خارج الموقع سحابياً." />
        </figure>
        <div data-lab-id="backup321" id="lab-backup-321"></div>
        <div class="panel panel-pine">
          <div class="panel-head">مبدأ الامتياز الأقل (Principle of Least Privilege)</div>
          <div class="panel-body">
            <p class="prose" style="margin:0;">لا تعمل بحساب المدير (<bdi dir="ltr">Administrator</bdi>) أثناء التصفح اليومي أو دراسة الملفات؛ استخدم حساباً قياسياً محدود الصلاحيات لتقليل أثر أي برمجية خبيثة قد تتسلل إلى جهازك.</p>
          </div>
        </div>
        ${footerHtml(12)}
      </section>`,

      /* PAGE 13: UNIT 4 ACTIVITY + QUIZ */
      `<section class="book-page" data-book-page="13" data-active="false" aria-label="نشاط وتقويم الوحدة الرابعة">
        ${bannerHtml('تطبيق وتقويم الوحدة ٤', 'النشاط التطبيقي والتقويم البنائي للوحدة الرابعة')}
        <div id="activity-a4"></div>
        <div data-quiz-id="u4" id="quiz-u4"></div>
        <div class="panel panel-pine">
          <div class="panel-head">قائمة تحقق قبل التقويم البنائي الشامل (ص ١٤)</div>
          <div class="panel-body">
            <p class="prose" style="margin:0;">تأكد من قدرتك على: التمييز بين المجالات الأمنية الثلاثة، وتفسير آليات مثلث <bdi dir="ltr">CIA</bdi>، وترتيب خطوات الاستجابة الأربع، وكشف مؤشرات التصيد التقنية والنفسية، والمقارنة بين <bdi dir="ltr">Firewall</bdi> و<bdi dir="ltr">EDR</bdi> وشرح <bdi dir="ltr">VPN</bdi> وقاعدة <bdi dir="ltr">3-2-1</bdi>.</p>
          </div>
        </div>
        ${footerHtml(13)}
      </section>`,

      /* PAGE 14: FINAL COMPREHENSIVE EXAM */
      `<section class="book-page" data-book-page="14" data-active="false" aria-label="التقويم البنائي الشامل">
        ${bannerHtml('التقويم الختامي', 'التقويم البنائي الشامل لوحدات الكتيب الأربع')}
        <p class="prose">يقيس هذا التقويم الشامل مدى تحقق جميع الأهداف الإجرائية الثمانية عبر ٥ أسئلة اختيار من متعدد، و٤ عبارات صواب/خطأ، ودراسة حالة تطبيقية.</p>
        <div data-quiz-id="final" id="quiz-final"></div>
        ${footerHtml(14)}
      </section>`,

      /* PAGE 15: FEEDBACK KEY & REFERENCES */
      `<section class="book-page" data-book-page="15" data-active="false" aria-label="التغذية الراجعة والمراجع">
        ${bannerHtml('التغذية الراجعة والمراجع', 'مفتاح الإجابات التفسيري والمراجع العلمية المعتمدة')}
        <div id="feedback-report"></div>
        ${makeTable(
          'مفتاح الإجابات التفسيري وروابط المراجعة',
          ['التقويم', 'الإجابات الصحيحة والتفسير العلمي الموجز', 'للمراجعة'],
          D.feedbackKey.map((f) => [
            esc(f.label),
            esc(f.summary),
            `<button type="button" class="inline-link-btn" data-goto="${f.reviewPage}">${esc(f.reviewLabel)}</button>`,
          ])
        )}
        <h3 class="subhead">المراجع العلمية المعتمدة (موثقة وفق APA 7):</h3>
        <ul class="clean-list">
          ${D.references
            .map((r) =>
              r.lang === 'en'
                ? `<li class="ref-item ref-en">${esc(r.text)}</li>`
                : `<li class="ref-item">${esc(r.text)}</li>`
            )
            .join('')}
        </ul>
        <div class="cover-actions">
          <button type="button" class="btn btn-primary" id="feedback-print-btn">تصدير / طباعة نسخة PDF المصاحبة</button>
          <button type="button" class="btn" id="btn-reset-progress">إعادة تعيين التقدم والمحاولات</button>
        </div>
        ${footerHtml(15)}
      </section>`,
    ];

    stage.innerHTML = pagesHtml.join('\n');
  }

  function renderTocInto(container) {
    const D = window.BOOKLET_DATA;
    let lastUnit = '';
    const html = D.pages
      .map((p) => {
        const hdr = p.unit !== lastUnit ? `<li class="toc-group-label">${esc(p.unit)}</li>` : '';
        lastUnit = p.unit;
        return `${hdr}<li><button type="button" class="toc-link" data-page="${p.num}"><span>${esc(p.tocLabel)}</span><span class="toc-num" data-toc-badge="${p.num}">${AR_NUM(p.num)}</span></button></li>`;
      })
      .join('');
    container.innerHTML = `<ul class="toc-list">${html}</ul>`;
  }

  window.updateBookletProgress = function () {
    const st = window.BookletStorage.loadState();
    const visitedCount = st.visited.length;
    const pct = Math.round((visitedCount / 15) * 100);
    const bar = document.getElementById('progress-bar');
    const txt = document.getElementById('progress-text');
    if (bar) bar.value = visitedCount;
    if (txt) txt.textContent = `${AR_NUM(visitedCount)}/${AR_NUM(15)} (${AR_NUM(pct)}٪)`;
    document.querySelectorAll('[data-toc-badge]').forEach((el) => {
      const pNum = Number(el.getAttribute('data-toc-badge'));
      el.textContent = st.visited.includes(pNum) ? `✓ ${AR_NUM(pNum)}` : AR_NUM(pNum);
    });
  };

  function setupThemeControl() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    let saved = null;
    try {
      saved = window.localStorage.getItem('color-scheme');
    } catch (_err) {
      /* Keep system color scheme when localStorage is inaccessible */
      saved = null;
    }
    const initial = saved === 'light' || saved === 'dark' ? saved : 'system';
    const radio = document.querySelector(`input[name="theme-mode"][value="${initial}"]`);
    if (radio) radio.checked = true;

    document.querySelectorAll('input[name="theme-mode"]').forEach((input) => {
      input.addEventListener('change', () => {
        const val = input.value;
        try {
          if (val === 'system') {
            window.localStorage.removeItem('color-scheme');
            meta.content = 'light dark';
          } else {
            window.localStorage.setItem('color-scheme', val);
            meta.content = val;
          }
        } catch (_) {
          meta.content = val === 'system' ? 'light dark' : val;
        }
      });
    });

    window.addEventListener('storage', (e) => {
      if (e.key === 'color-scheme') {
        const mode = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        meta.content = mode === 'system' ? 'light dark' : mode;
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

  function setupDrawer() {
    const drawer = document.getElementById('toc-drawer');
    const openBtn = document.getElementById('drawer-open');
    const closeBtn = document.getElementById('drawer-close');
    const scroller = drawer.querySelector('.Drawer-scroller');
    const sheet = drawer.querySelector('.Drawer-sheet');

    let isOpen = false;
    async function openDrawer() {
      if (drawer.open) return;
      drawer.showModal();
      isOpen = true;
      if (!CSS.supports('scroll-initial-target', 'nearest')) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      scroller.scrollTo({ left: 0, behavior: 'auto' });
      openBtn.setAttribute('aria-expanded', 'true');
    }

    function closeDrawerImmediate() {
      if (drawer.open) drawer.close();
      isOpen = false;
      openBtn.setAttribute('aria-expanded', 'false');
    }

    function closeDrawer() {
      if (!drawer.open) return;
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
      window.setTimeout(closeDrawerImmediate, 180);
    }

    if (!CSS.supports('animation-timeline: scroll()')) {
      scroller.addEventListener('scroll', () => {
        const w = sheet.offsetWidth || 1;
        drawer.style.setProperty('--drawer-backdrop', String(Math.max(0, Math.min(1, 1 - scroller.scrollLeft / w))));
      });
    }

    if (typeof IntersectionObserver === 'function') {
      const obs = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (isOpen && entry.intersectionRatio < 0.02) closeDrawerImmediate();
        },
        { root: drawer, threshold: [0.01, 0.99] }
      );
      obs.observe(sheet);
    }

    openBtn.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', closeDrawer);
    drawer.addEventListener('click', (e) => {
      if (!sheet.contains(e.target)) closeDrawer();
    });
    drawer.addEventListener('cancel', (e) => {
      if (e.cancelable) {
        e.preventDefault();
        closeDrawerImmediate();
      }
    });
    window.__closeBookletDrawer = closeDrawerImmediate;
  }

  function setupSettingsDialog() {
    const dlg = document.getElementById('settings-dialog');
    const openBtn = document.getElementById('settings-open');
    const closeBtn = document.getElementById('settings-close');
    openBtn.addEventListener('click', () => dlg.showModal());
    closeBtn.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  }

  function mountOptionalModules() {
    if (window.BookletLabsU1U2) {
      window.BookletLabsU1U2.mountCiaExplorer(document.getElementById('lab-cia-explorer'));
      window.BookletLabsU1U2.mountSha256Lab(document.getElementById('lab-sha256'));
      window.BookletLabsU1U2.mountUnit1Storyboard(document.getElementById('lab-u1-storyboard'));
      window.BookletLabsU1U2.mountMalwareExplorer(document.getElementById('lab-malware-explorer'));
      window.BookletLabsU1U2.mountIncidentDrill(document.getElementById('lab-incident-drill'));
    }
    if (window.BookletLabsU3U4) {
      window.BookletLabsU3U4.mountPhishingLab(document.getElementById('lab-phishing'));
      window.BookletLabsU3U4.mountVishingSimulator(document.getElementById('lab-vishing'));
      window.BookletLabsU3U4.mountPasswordLab(document.getElementById('lab-password-entropy'));
      window.BookletLabsU3U4.mountFirewallEdrToggle(document.getElementById('lab-fw-edr'));
      window.BookletLabsU3U4.mountBackup321Validator(document.getElementById('lab-backup-321'));
    }
    if (window.BookletAssessments) {
      ['a1', 'a2', 'a3', 'a4'].forEach((id) => {
        window.BookletAssessments.mountActivity(document.getElementById(`activity-${id}`), id);
      });
      ['u1', 'u2', 'u3', 'u4', 'final'].forEach((id) => {
        window.BookletAssessments.mountQuiz(document.getElementById(`quiz-${id}`), id);
      });
      window.BookletAssessments.mountFeedbackKey(document.getElementById('feedback-report'));
    }
  }

  function bindGlobalClicks() {
    document.body.addEventListener('click', (e) => {
      const tocBtn = e.target.closest('.toc-link');
      if (tocBtn && tocBtn.dataset.page) {
        window.BookletRouter.goToPage(Number(tocBtn.dataset.page));
        if (window.__closeBookletDrawer) window.__closeBookletDrawer();
        return;
      }
      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) {
        window.BookletRouter.goToPage(Number(gotoBtn.dataset.goto));
      }
    });

    document.getElementById('btn-prev-page').addEventListener('click', () => {
      window.BookletRouter.goToPage(window.BookletRouter.getCurrentPage() - 1);
    });
    document.getElementById('btn-next-page').addEventListener('click', () => {
      window.BookletRouter.goToPage(window.BookletRouter.getCurrentPage() + 1);
    });

    const triggerPrint = () => {
      if (window.BookletAssessments && typeof window.BookletAssessments.openPdfOrPrint === 'function') {
        window.BookletAssessments.openPdfOrPrint();
      } else {
        window.print();
      }
    };
    document.getElementById('cover-print-btn')?.addEventListener('click', triggerPrint);
    document.getElementById('feedback-print-btn')?.addEventListener('click', triggerPrint);
    document.getElementById('settings-print-btn')?.addEventListener('click', triggerPrint);

    document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
      window.BookletStorage.resetAllProgress();
      window.location.hash = '#page=1';
      window.location.reload();
    });

    /* RTL book keyboard shortcuts: ArrowLeft = Next, ArrowRight = Prev */
    document.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        window.BookletRouter.goToPage(window.BookletRouter.getCurrentPage() + 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        window.BookletRouter.goToPage(window.BookletRouter.getCurrentPage() - 1);
      }
    });

    window.addEventListener('hashchange', () => {
      const route = window.BookletRouter.parseHash();
      window.BookletRouter.goToPage(route.page, { lab: route.lab, quiz: route.quiz, instant: true });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderPageSections();
    renderTocInto(document.getElementById('toc-desktop'));
    renderTocInto(document.getElementById('toc-mobile'));
    setupThemeControl();
    setupFontScale();
    setupDrawer();
    setupSettingsDialog();
    mountOptionalModules();
    bindGlobalClicks();

    const route = window.BookletRouter.parseHash();
    window.BookletRouter.goToPage(route.page, { lab: route.lab, quiz: route.quiz, instant: true });
  });
})();
