/* Unit 3 & Unit 4 interactive multimedia labs */
(function () {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function mountPhishingLab(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const flags = window.BOOKLET_DATA.phishingRedFlags;
    const found = new Set(window.BookletStorage ? window.BookletStorage.loadState().phishingFound || [] : []);

    container.innerHTML = `
      <div class="panel panel-warn">
        <div class="panel-head">[مختبر تفاعلي] اكتشف العلامات الحمراء الخمس داخل البريد المزيف</div>
        <div class="panel-body">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-block-end:0.6rem;">
            <span style="font-size:0.92rem;">انقر على المواضع المشبوهة الخمسة داخل الرسالة التالية لتفعيل التفسير التقني:</span>
            <strong id="phishing-score" class="mono-ltr" style="color:var(--brand-pine);">0/5</strong>
          </div>
          <div class="email-mock">
            <div class="email-row">
              <strong>من:</strong> «الدعم التقني للجامعة»
              <button type="button" class="hotspot-btn mono-ltr" data-flag="sender">&lt;helpdesk@minia-edu-reset.xyz&gt;</button>
            </div>
            <div class="email-row"><strong>الموضوع:</strong> عاجل: تجميد بريدك الجامعي اليوم!</div>
            <div class="email-row" style="border-block-end:0; padding-block-start:0.55rem; line-height:1.9;">
              <button type="button" class="hotspot-btn" data-flag="greeting">عزيزي الطالب</button>،
              نظراً لترقية الخوادم،
              <button type="button" class="hotspot-btn" data-flag="urgency">سيتم تجميد حسابك نهائياً خلال ٣ ساعات!</button>
              لتجنب حذف بياناتك، افتح الرابط التالي فوراً:
              <button type="button" class="hotspot-btn mono-ltr" data-flag="url">https://edu-portal-check.net/verify</button>
              ثم
              <button type="button" class="hotspot-btn" data-flag="secret">أدخل كلمة المرور ورمز OTP</button>
              لتأكيد هويتك.
            </div>
          </div>
          <div id="phishing-feedback" class="feedback-note" aria-live="polite">انقر على أول موضع مشبوه لعرض سبب الخطورة.</div>
          <button type="button" class="btn btn-sm" id="phishing-reset" style="margin-block-start:0.55rem;">إعادة تعيين المختبر</button>
        </div>
      </div>`;

    const scoreEl = container.querySelector('#phishing-score');
    const fb = container.querySelector('#phishing-feedback');

    const syncUI = (lastFlag) => {
      container.querySelectorAll('[data-flag]').forEach((b) => {
        b.setAttribute('data-found', found.has(b.dataset.flag) ? 'true' : 'false');
      });
      scoreEl.textContent = `${found.size}/5`;
      if (found.size === 5) {
        fb.className = 'feedback-note feedback-ok';
        fb.textContent = lastFlag
          ? `✓ أتممت اكتشاف العلامات الخمس (5/5)! آخر موضع (${lastFlag.label}): ${lastFlag.note}`
          : '✓ أتممت اكتشاف العلامات الخمس (5/5)!';
      } else if (lastFlag) {
        fb.className = 'feedback-note feedback-ok';
        fb.textContent = `✓ ${lastFlag.label}: ${lastFlag.note}`;
      } else {
        fb.className = 'feedback-note';
        fb.textContent = 'انقر على أول موضع مشبوه لعرض سبب الخطورة.';
      }
    };

    syncUI(null);
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-flag]');
      if (!btn) return;
      const key = btn.dataset.flag;
      found.add(key);
      if (window.BookletStorage) window.BookletStorage.saveState({ phishingFound: Array.from(found) });
      const info = flags.find((f) => f.id === key);
      syncUI(info);
    });
    container.querySelector('#phishing-reset').addEventListener('click', () => {
      found.clear();
      if (window.BookletStorage) window.BookletStorage.saveState({ phishingFound: [] });
      syncUI(null);
    });
  }

  function mountVishingSimulator(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const script = window.BOOKLET_DATA.vishingScript;
    const decision = script[2];
    container.innerHTML = `
      <div class="panel panel-media">
        <div class="panel-head">[محاكاة توعوية] مكالمة تصيد صوتي (Vishing) — كيف تتصرف؟</div>
        <div class="panel-body">
          <div class="step-card" style="margin-block-end:0.65rem;">
            <p class="prose" style="margin-block:0.15rem;"><strong>${esc(script[0].speaker)}:</strong> «${esc(script[0].text)}»</p>
            <p class="prose" style="margin-block:0.15rem;"><strong>${esc(script[1].speaker)}:</strong> «${esc(script[1].text)}»</p>
            <button type="button" class="btn btn-sm" id="vishing-play-btn" style="margin-block-start:0.35rem;">استماع للنص (إن توافر صوت عربي)</button>
          </div>
          <p class="prose" style="font-weight:700; margin-block-end:0.4rem;">${esc(decision.text)}</p>
          <div style="display:flex; flex-direction:column; gap:0.4rem;">
            ${decision.choices.map((c) => `
              <button type="button" class="btn" data-vchoice="${c.id}" style="justify-content:flex-start; text-align:start;">
                ${esc(c.text)}
              </button>`).join('')}
          </div>
          <div id="vishing-feedback" class="feedback-note" aria-live="polite" style="display:none;"></div>
        </div>
      </div>`;

    const fb = container.querySelector('#vishing-feedback');
    container.querySelector('#vishing-play-btn').addEventListener('click', () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(script[0].text + ' ' + script[1].text);
        u.lang = 'ar-EG';
        window.speechSynthesis.speak(u);
      }
    });
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-vchoice]');
      if (!btn) return;
      const choice = decision.choices.find((c) => c.id === btn.dataset.vchoice);
      fb.style.display = 'block';
      fb.className = choice.correct ? 'feedback-note feedback-ok' : 'feedback-note feedback-err';
      fb.textContent = (choice.correct ? '✓ ' : '✗ ') + choice.feedback;
    });
  }

  function formatCrackTimeAr(seconds) {
    if (!Number.isFinite(seconds) || seconds > 3.15e16) return 'أكثر من مليار سنة';
    if (seconds < 1) return 'أقل من ثانية واحدة';
    if (seconds < 60) return `${Math.round(seconds)} ثانية`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} دقيقة`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} ساعة`;
    if (seconds < 31536000) return `${Math.round(seconds / 86400)} يوماً`;
    const years = seconds / 31536000;
    if (years < 1000) return `${Math.round(years)} سنة`;
    if (years < 1e6) return `${Math.round(years / 1000)} ألف سنة`;
    return `${Math.round(years / 1e6)} مليون سنة`;
  }

  function calculateEntropy(password) {
    const pw = String(password || '');
    if (!pw) {
      return { bits: 0, poolSize: 0, label: 'فارغة', crackTimeAr: '—', tips: ['أدخل عبارة مرور لا تقل عن ١٤ خانة.'] };
    }
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pw)) pool += 33;

    const lower = pw.toLowerCase();
    let effectiveBits = pw.length * Math.log2(Math.max(pool, 1));
    const tips = [];

    if (/^(123456|12345678|password|qwerty|111111|admin)/.test(lower) || /^(0123456789)+$/.test(pw)) {
      effectiveBits = Math.min(effectiveBits, 18);
      tips.push('تجنب الكلمات الشائعة والتسلسلات الرقمية المتوقعة.');
    }
    if (pw.length < 12) tips.push('ارفع الطول إلى ١٤ خانة فأكثر لمقاومة هجمات التخمين.');
    if (!/[^A-Za-z0-9]/.test(pw)) tips.push('أضف رموزاً خاصة لتوسيع مساحة البحث (Character Pool).');
    if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) tips.push('امزج بين الأحرف الكبيرة والصغيرة.');

    const bits = Math.round(effectiveBits * 10) / 10;
    // Offline fast GPU hash estimate: 10^10 guesses/second
    const avgGuesses = Math.pow(2, Math.max(0, bits - 1));
    const seconds = avgGuesses / 1e10;

    let label = 'ضعيفة جداً';
    if (bits >= 80) label = 'قوية جداً';
    else if (bits >= 60) label = 'قوية';
    else if (bits >= 40) label = 'متوسطة';
    else if (bits >= 28) label = 'ضعيفة';

    return { bits, poolSize: pool, label, crackTimeAr: formatCrackTimeAr(seconds), tips };
  }

  function mountPasswordLab(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="panel panel-media">
        <div class="panel-head">[مختبر تفاعلي حي] حاسبة إنتروبيا كلمة المرور وزمن التخمين (Offline GPU)</div>
        <div class="panel-body">
          <label for="pw-input" style="display:block;font-weight:700;margin-block-end:0.35rem;">جرّب عبارة مرور افتراضية (تُحسب محلياً ولا تُرسل لأي خادم):</label>
          <input id="pw-input" class="lab-input mono-ltr" type="text" value="12345678" autocomplete="off" />
          <progress id="pw-meter" class="meter-bar" max="100" value="15" style="margin-block:0.55rem;">15</progress>
          <div id="pw-result" class="feedback-note" aria-live="polite"></div>
        </div>
      </div>`;

    const input = container.querySelector('#pw-input');
    const meter = container.querySelector('#pw-meter');
    const out = container.querySelector('#pw-result');

    const update = () => {
      const r = calculateEntropy(input.value);
      meter.value = Math.min(100, r.bits);
      const isStrong = r.bits >= 60;
      out.className = isStrong ? 'feedback-note feedback-ok' : 'feedback-note feedback-err';
      const tipsHtml = r.tips.length ? `<br><small>تحسين مقترح: ${esc(r.tips[0])}</small>` : '';
      out.innerHTML = `${isStrong ? '✓' : '✗'} التقييم: <strong>${esc(r.label)}</strong> · الإنتروبيا: <bdi dir="ltr">${r.bits} bits</bdi> · حجم المجموعة: <bdi dir="ltr">${r.poolSize}</bdi> · زمن التخمين التقديري (GPU): <strong>${esc(r.crackTimeAr)}</strong>${tipsHtml}`;
    };
    input.addEventListener('input', update);
    update();
  }

  function mountFirewallEdrToggle(container) {
    if (!container) return;
    const cases = {
      portscan: { label: 'فحص منافذ خارجي / محاولة دخول على المنفذ 3389', owner: 'Firewall (جدار الحماية)', reason: 'يعمل على طبقة الشبكة والمنافذ لحجب الاتصالات غير المصرح بها قبل وصولها لنظام التشغيل.' },
      usb_malware: { label: 'تشغيل ملف مصاب من فلاش USB على الجهاز', owner: 'Antivirus / EDR', reason: 'يعمل على طبقة الجهاز والملفات والعمليات لرصد التوقيع الخبيث أو السلوك الشاذ وعزله.' },
      exfil: { label: 'برنامج مجهول يحاول إرسال بيانات لخادم غريب', owner: 'التكامل معاً (Firewall + EDR)', reason: 'يكشف EDR العملية الخبيثة داخلياً بينما يقطع جدار الحماية الاتصال الشبكي الصادر.' },
    };
    container.innerHTML = `
      <div class="panel panel-pine">
        <div class="panel-head">[محاكي تشخيصي] أي خط دفاع يوقف التهديد؟</div>
        <div class="panel-body">
          <div class="tab-strip">
            <button type="button" class="tab-chip" data-threat="portscan" aria-pressed="true">فحص منافذ خارجي</button>
            <button type="button" class="tab-chip" data-threat="usb_malware" aria-pressed="false">ملف مصاب من USB</button>
            <button type="button" class="tab-chip" data-threat="exfil" aria-pressed="false">تسريب بيانات لخادم غريب</button>
          </div>
          <div id="fw-edr-result" class="step-card" aria-live="polite"></div>
        </div>
      </div>`;

    const res = container.querySelector('#fw-edr-result');
    const render = (key) => {
      const c = cases[key];
      container.querySelectorAll('[data-threat]').forEach((b) => {
        b.setAttribute('aria-pressed', b.dataset.threat === key ? 'true' : 'false');
      });
      res.innerHTML = `<strong>الحالة:</strong> ${esc(c.label)}<br><strong>خط الدفاع المسؤول:</strong> <span style="color:var(--brand-pine); font-weight:700;">${esc(c.owner)}</span><br>${esc(c.reason)}`;
    };
    render('portscan');
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-threat]');
      if (btn) render(btn.dataset.threat);
    });
  }

  function mountBackup321Validator(container) {
    if (!container) return;
    const saved = window.BookletStorage ? window.BookletStorage.loadState().backupPlan || {} : {};
    container.innerHTML = `
      <div class="panel panel-media">
        <div class="panel-head">[مدقق تفاعلي] اختبر خطة النسخ الاحتياطي وفق قاعدة (3-2-1)</div>
        <div class="panel-body">
          <div class="lab-grid-2">
            <div>
              <label for="bk-copies" style="display:block;font-weight:700;margin-block-end:0.3rem;">عدد النسخ الإجمالية:</label>
              <select id="bk-copies" class="lab-select">
                <option value="1">نسخة واحدة (الجهاز فقط)</option>
                <option value="2">نسختان</option>
                <option value="3">٣ نسخ فأكثر</option>
              </select>
            </div>
            <div>
              <label for="bk-media" style="display:block;font-weight:700;margin-block-end:0.3rem;">عدد أنواع الوسائط المختلفة:</label>
              <select id="bk-media" class="lab-select">
                <option value="1">وسيط واحد</option>
                <option value="2">وسيطان مختلفان (مثل SSD + قرص خارجي)</option>
              </select>
            </div>
          </div>
          <label style="display:flex; align-items:center; gap:0.45rem; margin-block:0.65rem; cursor:pointer; font-weight:700;">
            <input type="checkbox" id="bk-offsite" />
            <span>توجد نسخة واحدة مشفّرة خارج الموقع (تخزين سحابي موثوق أو مفصول جغرافياً)</span>
          </label>
          <div id="bk-result" class="feedback-note" aria-live="polite"></div>
        </div>
      </div>`;

    const cSel = container.querySelector('#bk-copies');
    const mSel = container.querySelector('#bk-media');
    const offChk = container.querySelector('#bk-offsite');
    const out = container.querySelector('#bk-result');

    cSel.value = String(saved.copies || 1);
    mSel.value = String(saved.media || 1);
    offChk.checked = Boolean(saved.offsite);

    const evaluate = () => {
      const copies = Number(cSel.value);
      const media = Number(mSel.value);
      const offsite = offChk.checked;
      if (window.BookletStorage) window.BookletStorage.saveState({ backupPlan: { copies, media, offsite } });

      const missing = [];
      if (copies < 3) missing.push('تحتاج ٣ نسخ على الأقل (الأصلية + نسختان احتياطيتان).');
      if (media < 2) missing.push('احفظ النسخ على وسيطين تخزين مختلفين على الأقل.');
      if (!offsite) missing.push('أضف نسخة واحدة مشفرة خارج الموقع لحمايتها من الفقد الشامل أو الفدية.');

      if (missing.length === 0) {
        out.className = 'feedback-note feedback-ok';
        out.textContent = '✓ خطتك مكتملة ومتوافقة تماماً مع قاعدة النسخ الاحتياطي الذهبية (3-2-1). تذكّر اختبار الاسترجاع شهرياً!';
      } else {
        out.className = 'feedback-note feedback-err';
        out.innerHTML = '✗ خطتك غير مكتملة بعد:<br>• ' + missing.map(esc).join('<br>• ');
      }
    };
    [cSel, mSel, offChk].forEach((el) => el.addEventListener('change', evaluate));
    evaluate();
  }

  window.BookletLabsU3U4 = {
    mountPhishingLab,
    mountVishingSimulator,
    calculateEntropy,
    mountPasswordLab,
    mountFirewallEdrToggle,
    mountBackup321Validator,
  };
})();
