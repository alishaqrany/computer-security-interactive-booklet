/* Unit 3 & Unit 4 interactive labs: Phishing w/ URL tooltip, Smartphone Vishing, Entropy, FW/EDR, 120s Walkthrough, 3-2-1, Checklist */
(function () {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  const I = (name, sz) => (window.BookletIcons ? window.BookletIcons.icon(name, sz) : '');
  const sfx = (kind) => {
    if (!window.BookletSound) return;
    if (kind === 'ok') window.BookletSound.playCorrect();
    else if (kind === 'err') window.BookletSound.playWrong();
    else if (kind === 'done') window.BookletSound.playComplete();
  };

  /* Page 10: Phishing Lab with native popover="hint" URL preview tooltip */
  function mountPhishingLab(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const flags = window.BOOKLET_DATA.phishingRedFlags;
    const found = new Set(window.BookletStorage ? window.BookletStorage.loadState().phishingFound || [] : []);

    container.innerHTML = `
      <div class="panel panel-crimson">
        <div class="panel-head">${I('mail')} <span>مختبر كشف التصيد داخل البريد المزيف</span></div>
        <div class="panel-body">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-block-end:0.5rem;">
            <span style="font-size:0.86rem;">اختر المواضع المشبوهة الخمسة:</span>
            <strong id="phishing-score" class="mono-ltr" style="color:var(--brand-primary);">0/5</strong>
          </div>
          <div class="email-mock">
            <div class="email-chrome">
              <span>صندوق الوارد: رسالة للمعاينة</span>
              <span class="mono-ltr" style="color:var(--brand-crimson);">Unverified Sender</span>
            </div>
            <div class="email-row">
              <strong>من:</strong> «الدعم التقني للجامعة»
              <button type="button" class="hotspot-btn mono-ltr" data-flag="sender">&lt;helpdesk@minia-edu-reset.xyz&gt;</button>
            </div>
            <div class="email-row"><strong>الموضوع:</strong> عاجل: تجميد بريدك الجامعي اليوم!</div>
            <div class="email-row" style="border-block-end:0; padding-block-start:0.5rem; line-height:1.9;">
              <button type="button" class="hotspot-btn" data-flag="greeting">عزيزي الطالب</button>،
              نظراً لترقية الخوادم،
              <button type="button" class="hotspot-btn" data-flag="urgency">سيتم تجميد حسابك نهائياً خلال ٣ ساعات!</button>
              لتجنب حذف بياناتك، افتح الرابط التالي فوراً:
              <button type="button" class="hotspot-btn mono-ltr" data-flag="url" popovertarget="url-real-tip" popovertargetaction="show" interestfor="url-real-tip" title="معاينة الرابط: https://edu-portal-check.net/verify">https://edu-portal-check.net/verify</button>
              <span id="url-real-tip" class="url-tooltip" popover="hint" role="tooltip">الوجهة الحقيقية: <strong class="mono-ltr">edu-portal-check.net</strong>، نطاق خارجي لا يطابق نطاق الجامعة الرسمي.</span>
              ثم
              <button type="button" class="hotspot-btn" data-flag="secret">أدخل كلمة المرور ورمز OTP</button>
              لتأكيد هويتك.
            </div>
          </div>
          <div id="phishing-feedback" class="feedback-note" style="display:none;" aria-live="polite"></div>
          <button type="button" class="btn btn-sm" id="phishing-reset" style="margin-block-start:0.48rem;">إعادة</button>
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
        fb.style.display = 'block';
        fb.className = 'feedback-note feedback-ok';
        fb.textContent = lastFlag
          ? `✓ أتممت اكتشاف العلامات الخمس (5/5)! آخر موضع (${lastFlag.label}): ${lastFlag.note}`
          : '✓ أتممت اكتشاف العلامات الخمس (5/5)!';
      } else if (lastFlag) {
        fb.style.display = 'block';
        fb.className = 'feedback-note feedback-ok';
        fb.textContent = `✓ ${lastFlag.label}: ${lastFlag.note}`;
      } else {
        fb.style.display = 'none';
        fb.className = 'feedback-note';
        fb.textContent = '';
      }
    };

    syncUI(null);
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-flag]');
      if (!btn) return;
      const key = btn.dataset.flag;
      const isNew = !found.has(key);
      found.add(key);
      if (window.BookletStorage) window.BookletStorage.saveState({ phishingFound: Array.from(found) });
      const info = flags.find((f) => f.id === key);
      if (found.size === 5 && isNew) sfx('done');
      else if (isNew) sfx('ok');
      syncUI(info);
    });
    container.querySelector('#phishing-reset').addEventListener('click', () => {
      found.clear();
      if (window.BookletStorage) window.BookletStorage.saveState({ phishingFound: [] });
      syncUI(null);
    });
  }

  /* Page 10: Realistic Smartphone Vishing Simulator */
  function mountVishingSimulator(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const script = window.BOOKLET_DATA.vishingScript;
    const decision = script[2];
    container.innerHTML = `
      <div class="panel" data-print-compact="true">
        <div class="panel-head">${I('phone')} <span>محاكاة مكالمة تصيد صوتي (<bdi dir="ltr">Vishing</bdi>)</span></div>
        <div class="panel-body">
          <p class="print-media-summary">محاكاة لمكالمة تصيد صوتي (٤٥ ثانية) يطلب فيها المتصل رمز التحقق OTP مع خيارات التصرف الآمن. متاحة عبر رمز QR.</p>
          <div class="phone-sim">
            <div class="phone-top">
              <div class="caller-info">
                <span class="caller-avatar">${I('phone', 18)}</span>
                <div style="line-height:1.2;">
                  <strong style="font-size:0.9rem; color:var(--brand-sapphire);">متصل يدّعي أنه الدعم الفني</strong>
                  <div class="mono-ltr" style="font-size:0.74rem; color:var(--brand-crimson);">Spoofed Caller ID</div>
                </div>
              </div>
              <div class="waveform" id="vishing-wave" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
            </div>
            <div class="call-bubble"><strong>${esc(script[0].speaker)}:</strong> «${esc(script[0].text)}»</div>
            <div class="call-bubble"><strong>${esc(script[1].speaker)}:</strong> «${esc(script[1].text)}»</div>
            <audio id="vishing-audio" class="booklet-audio" controls preload="metadata" src="../assets/media/audio_vishing_call.mp3" aria-label="تسجيل صوتي واقعي لمحاكاة مكالمة تصيد صوتي"></audio>
            <div style="display:flex; gap:0.4rem; margin-block:0.3rem 0.45rem;">
              <button type="button" class="btn btn-sm btn-soft" id="vishing-play-btn">${I('volume', 14)} استماع للمكالمة</button>
              <button type="button" class="btn btn-sm" id="vishing-stop-btn" style="display:none;">${I('stop', 13)} إيقاف</button>
            </div>
            <p class="prose" style="font-weight:700; margin-block:0.4rem 0.35rem; font-size:0.9rem;">${esc(decision.text)}</p>
            <div style="display:flex; flex-direction:column; gap:0.38rem;">
              ${decision.choices.map((c) => `
                <button type="button" class="btn btn-sm" data-vchoice="${c.id}" style="justify-content:flex-start; text-align:start; padding:0.48rem 0.7rem;">
                  ${esc(c.text)}
                </button>`).join('')}
            </div>
            <div id="vishing-feedback" class="feedback-note" aria-live="polite" style="display:none;"></div>
          </div>
        </div>
      </div>`;

    const fb = container.querySelector('#vishing-feedback');
    const wave = container.querySelector('#vishing-wave');
    const audioEl = container.querySelector('#vishing-audio');
    const stopBtn = container.querySelector('#vishing-stop-btn');
    let fallbackTimer = null;
    const stopAudio = () => {
      if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
      if (audioEl && !audioEl.paused) {
        audioEl.pause();
        try { audioEl.currentTime = 0; } catch (_err) { /* ignore */ }
      }
      wave.classList.remove('playing');
      stopBtn.style.display = 'none';
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
    if (audioEl) {
      audioEl.addEventListener('play', () => {
        wave.classList.add('playing');
        stopBtn.style.display = 'inline-flex';
      });
      audioEl.addEventListener('pause', () => {
        wave.classList.remove('playing');
        stopBtn.style.display = 'none';
      });
      audioEl.addEventListener('ended', () => {
        wave.classList.remove('playing');
        stopBtn.style.display = 'none';
      });
    }
    container.querySelector('#vishing-play-btn').addEventListener('click', () => {
      if (audioEl) {
        try { audioEl.currentTime = 0; } catch (_err) { /* ignore */ }
        const p = audioEl.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            wave.classList.add('playing');
            stopBtn.style.display = 'inline-flex';
            if ('speechSynthesis' in window) {
              const u = new SpeechSynthesisUtterance(script[0].text + ' ' + script[1].text);
              u.lang = 'ar-EG';
              u.onend = stopAudio;
              u.onerror = stopAudio;
              window.speechSynthesis.speak(u);
            } else {
              fallbackTimer = setTimeout(stopAudio, 4000);
            }
          });
        }
        return;
      }
      stopAudio();
    });
    stopBtn.addEventListener('click', stopAudio);
    window.addEventListener('booklet:pagechange', (e) => {
      if (e.detail && e.detail.page !== 10) stopAudio();
    });
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-vchoice]');
      if (!btn) return;
      stopAudio();
      const choice = decision.choices.find((c) => c.id === btn.dataset.vchoice);
      fb.style.display = 'block';
      fb.className = choice.correct ? 'feedback-note feedback-ok' : 'feedback-note feedback-err';
      fb.textContent = (choice.correct ? '✓ ' : '✗ ') + choice.feedback;
      sfx(choice.correct ? 'ok' : 'err');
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
    if (/[!-/:-@[-`{-~]/.test(pw)) pool += 32;
    if (/[^\x00-\x7F]/.test(pw)) pool += 38;

    const lower = pw.toLowerCase();
    let effectiveBits = pw.length * Math.log2(Math.max(pool, 1));
    const tips = [];

    if (/^(123456|12345678|password|qwerty|111111|admin)/.test(lower) || /^(0123456789)+$/.test(pw)) {
      effectiveBits = Math.min(effectiveBits, 18);
      tips.push('تجنب الكلمات الشائعة والتسلسلات الرقمية المتوقعة.');
    } else if (/^[a-z]{2,10}(19|20)\d{2}$/.test(lower)) {
      effectiveBits = Math.min(effectiveBits, 26);
      tips.push('الاسم المتبوع بسنة ميلاد سهل التخمين جداً في هجمات القاموس.');
    }
    if (pw.length < 12) tips.push('ارفع الطول إلى ١٤ خانة فأكثر لمقاومة هجمات التخمين.');
    if (!/[^A-Za-z0-9]/.test(pw)) tips.push('أضف رموزاً خاصة لتوسيع مساحة البحث (Character Pool).');
    if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) tips.push('امزج بين الأحرف الكبيرة والصغيرة.');

    const bits = Math.round(effectiveBits * 10) / 10;
    const avgGuesses = Math.pow(2, Math.max(0, bits - 1));
    const seconds = avgGuesses / 1e10;

    let label = 'ضعيفة جداً';
    if (bits >= 80) label = 'قوية جداً';
    else if (bits >= 60) label = 'قوية';
    else if (bits >= 40) label = 'متوسطة';
    else if (bits >= 28) label = 'ضعيفة';

    return { bits, poolSize: pool, label, crackTimeAr: formatCrackTimeAr(seconds), tips };
  }

  /* Page 11: Password Entropy Calculator */
  function mountPasswordLab(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="panel panel-teal">
        <div class="panel-head">${I('key')} <span>حاسبة إنتروبيا كلمة المرور وزمن التخمين</span></div>
        <div class="panel-body">
          <label for="pw-input" style="display:block;font-weight:700;margin-block-end:0.3rem;font-size:0.88rem;">اختبر عبارة مرور (محلياً):</label>
          <input id="pw-input" class="lab-input mono-ltr" type="text" value="12345678" autocomplete="off" />
          <progress id="pw-meter" class="meter-bar" max="100" value="15" style="margin-block:0.5rem;"></progress>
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
      out.innerHTML = `${isStrong ? '✓' : '✗'} التقييم: <strong>${esc(r.label)}</strong>، الإنتروبيا: <bdi dir="ltr">${r.bits} bits</bdi>، حجم المجموعة: <bdi dir="ltr">${r.poolSize}</bdi>، زمن التخمين التقديري (<bdi dir="ltr">GPU</bdi>): <strong>${esc(r.crackTimeAr)}</strong>${tipsHtml}`;
    };
    input.addEventListener('input', update);
    update();
  }

  /* Page 11: Firewall vs EDR Diagnostic Toggle */
  function mountFirewallEdrToggle(container) {
    if (!container) return;
    const cases = {
      portscan: { label: 'فحص منافذ خارجي / محاولة دخول على المنفذ 3389', owner: 'Firewall (جدار الحماية)', reason: 'يعمل على طبقة الشبكة والمنافذ لحجب الاتصالات غير المصرح بها قبل وصولها لنظام التشغيل.' },
      usb_malware: { label: 'تشغيل ملف مصاب من فلاش USB على الجهاز', owner: 'Antivirus / EDR', reason: 'يعمل على طبقة الجهاز والملفات والعمليات لرصد التوقيع الخبيث أو السلوك الشاذ وعزله.' },
      exfil: { label: 'برنامج مجهول يحاول إرسال بيانات لخادم غريب', owner: 'التكامل معاً (Firewall + EDR)', reason: 'يكشف EDR العملية الخبيثة داخلياً بينما يقطع جدار الحماية الاتصال الشبكي الصادر.' },
    };
    container.innerHTML = `
      <div class="panel">
        <div class="panel-head">${I('shield')} <span>أي خط دفاع يوقف التهديد؟</span></div>
        <div class="panel-body">
          <div class="tab-strip" role="group" aria-label="سيناريوهات الدفاع بين Firewall وEDR">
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
      container.querySelectorAll('[data-threat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.threat === key ? 'true' : 'false'));
      res.innerHTML = `<strong>الحالة:</strong> ${esc(c.label)}<br><strong>خط الدفاع المسؤول:</strong> <span style="color:var(--brand-primary); font-weight:700;">${esc(c.owner)}</span><br>${esc(c.reason)}`;
    };
    render('portscan');
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-threat]');
      if (btn) render(btn.dataset.threat);
    });
  }

  /* Page 12: Restored 120s Practical Walkthrough (Live TOTP + HTTPS Inspector + Firewall Ports) */
  function mountUnit4Walkthrough(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const W = window.BOOKLET_DATA.unit4Walkthrough;
    let totpTimer = null;
    let activeTab = 'totp';
    let secLeft = 30;
    let code = '482 917';
    let fwBlocked = { '3389': true, '445': true, '443': false };

    const randCode = () => {
      const a = String(Math.floor(100 + Math.random() * 900));
      const b = String(Math.floor(100 + Math.random() * 900));
      return `${a} ${b}`;
    };

    const stopTotp = () => {
      if (totpTimer) { clearInterval(totpTimer); totpTimer = null; }
    };

    container.innerHTML = `
      <div class="panel" data-print-compact="true">
        <div class="panel-head">${I('video')} <span>${esc(W.title)}</span></div>
        <div class="panel-body">
          <p class="print-media-summary">جولة تطبيقية: رمز TOTP متجدد، وفحص شهادة HTTPS/TLS، وضبط المنافذ (3389، 445، 443)، متاحة عبر رمز QR.</p>
          <div class="tab-strip" role="tablist" aria-label="خطوات الجولة التطبيقية">
            <button type="button" id="u4w-tab-totp" class="tab-chip" role="tab" data-wtab="totp" aria-selected="true" tabindex="0">${esc(W.totp.label)}</button>
            <button type="button" id="u4w-tab-tls" class="tab-chip" role="tab" data-wtab="tls" aria-selected="false" tabindex="-1">${esc(W.tls.label)}</button>
            <button type="button" id="u4w-tab-fw" class="tab-chip" role="tab" data-wtab="fw" aria-selected="false" tabindex="-1">${esc(W.fw.label)}</button>
          </div>
          <div id="u4w-body" class="step-card" role="tabpanel" aria-labelledby="u4w-tab-totp"></div>
        </div>
      </div>`;

    const body = container.querySelector('#u4w-body');
    const startTotpIfVisible = () => {
      stopTotp();
      if (activeTab !== 'totp') return;
      if (window.BookletRouter && window.BookletRouter.getCurrentPage() !== 12) return;
      const tick = () => {
        secLeft--;
        if (secLeft <= 0) { secLeft = 30; code = randCode(); }
        const v = body.querySelector('#totp-val');
        const s = body.querySelector('#totp-sec');
        if (v) v.textContent = code;
        if (s) s.textContent = String(secLeft);
      };
      totpTimer = setInterval(tick, 1000);
    };

    const renderTab = (tab) => {
      activeTab = tab;
      stopTotp();
      container.querySelectorAll('[data-wtab]').forEach((b) => {
        const active = b.dataset.wtab === tab;
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      body.setAttribute('aria-labelledby', `u4w-tab-${tab}`);
      if (tab === 'totp') {
        body.innerHTML = `
          <p class="prose" style="font-size:0.86rem; margin-block-end:0.5rem;">${esc(W.totp.note)}</p>
          <div class="totp-display">
            <div>
              <div style="font-size:0.78rem; color:var(--text-muted);">مثال لرمز تحقق مؤقت</div>
              <div class="totp-code" id="totp-val">${code}</div>
            </div>
            <div style="text-align:center;">
              <div style="font-size:0.82rem; font-weight:700; color:var(--brand-sapphire);">يتجدد خلال <span id="totp-sec">${secLeft}</span> ث</div>
              <button type="button" class="btn btn-sm btn-teal" id="totp-refresh" style="margin-block-start:0.25rem;">توليد رمز جديد</button>
            </div>
          </div>`;
        body.querySelector('#totp-refresh').addEventListener('click', () => {
          secLeft = 30; code = randCode();
          body.querySelector('#totp-val').textContent = code;
          body.querySelector('#totp-sec').textContent = '30';
        });
        startTotpIfVisible();
      } else if (tab === 'tls') {
        body.innerHTML = `
          <p class="prose" style="font-size:0.86rem; margin-block-end:0.5rem;">${esc(W.tls.note)}</p>
          <div class="lab-grid-2">
            <div class="feedback-note feedback-ok" style="margin:0;">
              <strong class="mono-ltr">https://portal.minia.edu.eg</strong><br>
              <small>✓ قناة مشفّرة (<bdi dir="ltr">TLS 1.3</bdi>) بشهادة موثّقة تمنع التنصت وتعديل البيانات.</small>
            </div>
            <div class="feedback-note feedback-err" style="margin:0;">
              <strong class="mono-ltr">http://free-wifi-login.local</strong><br>
              <small>✗ اتصال غير مشفّر؛ تظهر كلمات المرور كنص واضح لمن يتنصت على الشبكة.</small>
            </div>
          </div>`;
      } else {
        const ports = [
          { num: '3389', name: 'RDP (سطح المكتب البعيد)', advice: 'يفضّل إغلاقه أمام الإنترنت العام.' },
          { num: '445', name: 'SMB (مشاركة الملفات)', advice: 'يُحجب خارجياً لمنع انتشار برمجيات الفدية.' },
          { num: '443', name: 'HTTPS (ويب مشفّر)', advice: 'يبقى مفتوحاً للاتصال الآمن بالخدمات.' },
        ];
        body.innerHTML = `
          <p class="prose" style="font-size:0.86rem; margin-block-end:0.45rem;">${esc(W.fw.note)}</p>
          ${ports.map((p) => `
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; padding:0.4rem 0; border-block-end:1px solid var(--border);">
              <div><strong class="mono-ltr">Port ${p.num}</strong>: ${esc(p.name)} <small style="color:var(--text-muted);">(${esc(p.advice)})</small></div>
              <button type="button" class="btn btn-sm ${fwBlocked[p.num] ? 'btn-emerald' : 'btn-crimson'}" data-port="${p.num}">
                ${fwBlocked[p.num] ? '✓ محجوب (Blocked)' : 'مفتوح (Allowed)'}
              </button>
            </div>`).join('')}`;
        body.querySelectorAll('[data-port]').forEach((b) => {
          b.addEventListener('click', () => {
            fwBlocked[b.dataset.port] = !fwBlocked[b.dataset.port];
            renderTab('fw');
          });
        });
      }
    };

    container.addEventListener('click', (e) => {
      const t = e.target.closest('[data-wtab]');
      if (t) renderTab(t.dataset.wtab);
    });
    const tablist = container.querySelector('[role="tablist"]');
    if (tablist) {
      tablist.addEventListener('keydown', (e) => {
        const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        const i = tabs.indexOf(document.activeElement);
        if (i === -1) return;
        let next = -1;
        if (e.key === 'ArrowLeft') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowRight') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next >= 0) {
          e.preventDefault();
          e.stopPropagation();
          tabs[next].focus();
          renderTab(tabs[next].dataset.wtab);
        }
      });
    }
    window.addEventListener('booklet:pagechange', (e) => {
      if (e.detail && e.detail.page === 12) startTotpIfVisible();
      else stopTotp();
    });
    renderTab('totp');
  }

  /* Page 12: 3-2-1 Backup Validator (syncs SVG Shape 3 live!) */
  function mountBackup321Validator(container) {
    if (!container) return;
    const saved = window.BookletStorage ? window.BookletStorage.loadState().backupPlan || {} : {};
    container.innerHTML = `
      <div class="panel panel-teal">
        <div class="panel-head">${I('cloud')} <span>مدقق خطة النسخ الاحتياطي وفق قاعدة (<bdi dir="ltr" class="bidi-keep">3&#8209;2&#8209;1</bdi>)</span></div>
        <div class="panel-body">
          <div class="lab-grid-2">
            <div>
              <label for="bk-copies" style="display:block;font-weight:700;margin-block-end:0.25rem;font-size:0.86rem;">عدد النسخ الإجمالية:</label>
              <select id="bk-copies" class="lab-select">
                <option value="1">نسخة واحدة (الجهاز فقط)</option>
                <option value="2">نسختان</option>
                <option value="3">٣ نسخ فأكثر</option>
              </select>
            </div>
            <div>
              <label for="bk-media" style="display:block;font-weight:700;margin-block-end:0.25rem;font-size:0.86rem;">عدد أنواع الوسائط المختلفة:</label>
              <select id="bk-media" class="lab-select">
                <option value="1">وسيط واحد</option>
                <option value="2">وسيطان مختلفان (مثل SSD + قرص خارجي)</option>
              </select>
            </div>
          </div>
          <label style="display:flex; align-items:center; gap:0.45rem; margin-block:0.55rem; cursor:pointer; font-weight:700; font-size:0.88rem;">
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

      if (window.BookletSvg) {
        window.BookletSvg.mountBackup321Svg(document.getElementById('svg-backup-wrap'), {
          ok3: copies >= 3,
          ok2: media >= 2,
          ok1: offsite,
        });
      }

      const missing = [];
      if (copies < 3) missing.push('تحتاج ٣ نسخ على الأقل (الأصلية + نسختان احتياطيتان).');
      if (media < 2) missing.push('احفظ النسخ على وسيطين تخزين مختلفين على الأقل.');
      if (!offsite) missing.push('أضف نسخة واحدة مشفرة خارج الموقع لحمايتها من الفقد الشامل أو الفدية.');

      if (missing.length === 0) {
        out.className = 'feedback-note feedback-ok';
        out.innerHTML = '✓ خطتك مكتملة ومتوافقة مع قاعدة النسخ الاحتياطي الذهبية (<bdi dir="ltr" class="bidi-keep">3&#8209;2&#8209;1</bdi>). اختبر الاسترجاع شهرياً.';
      } else {
        out.className = 'feedback-note feedback-err';
        out.innerHTML = '✗ خطتك غير مكتملة بعد:<br>• ' + missing.map(esc).join('<br>• ');
      }
    };
    [cSel, mSel, offChk].forEach((el) => el.addEventListener('change', evaluate));
    evaluate();
  }

  /* Page 13: Interactive Readiness Checklist before Final Exam */
  function mountReadinessChecklist(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const list = window.BOOKLET_DATA.readinessChecklist;
    const checked = new Set(window.BookletStorage ? window.BookletStorage.loadState().readinessChecks || [] : []);
    container.innerHTML = `
      <div class="panel panel-emerald">
        <div class="panel-head">${I('checkSquare')} <span>قائمة تحقق قبل التقويم الشامل (ص ١٤)</span></div>
        <div class="panel-body">
          ${list.map((it) => `
            <label class="checklist-row">
              <input type="checkbox" data-rc="${it.id}" ${checked.has(it.id) ? 'checked' : ''} />
              <span>${esc(it.text)}</span>
            </label>`).join('')}
          <div id="rc-status" class="feedback-note" style="font-size:0.84rem;" aria-live="polite"></div>
        </div>
      </div>`;
    const stEl = container.querySelector('#rc-status');
    const sync = () => {
      stEl.className = checked.size === list.length ? 'feedback-note feedback-ok' : 'feedback-note';
      stEl.textContent = checked.size === list.length
        ? '✓ جاهز للتقويم الشامل (ص ١٤).'
        : `${checked.size} / ${list.length}`;
    };
    sync();
    container.addEventListener('change', (e) => {
      const inp = e.target.closest('[data-rc]');
      if (!inp) return;
      if (inp.checked) checked.add(inp.dataset.rc);
      else checked.delete(inp.dataset.rc);
      if (window.BookletStorage) window.BookletStorage.saveState({ readinessChecks: Array.from(checked) });
      sync();
    });
  }

  /* Page 11: Real Arabic-Narrated Unit 4 Defense Video */
  function mountUnit4Video(container) {
    if (!container) return;
    const chs = [
      { label: 'مقدمة', t: 0.0 },
      { label: 'كلمات المرور و2FA', t: 13.94 },
      { label: 'Firewall وEDR', t: 27.09 },
      { label: 'HTTPS وVPN', t: 40.05 },
    ];
    container.innerHTML = `
      <div class="panel" data-print-compact="true">
        <div class="panel-head">${I('video')} <span>فيديو تعليمي: طبقات الحماية العملية وتأمين الاتصال</span></div>
        <div class="panel-body">
          <p class="print-media-summary">فيديو تعليمي ناطق بالعربية (٥٤ ثانية) يشرح عبارات المرور وTOTP وجدار الحماية وEDR وتأمين الشبكات، متاح عبر رمز QR أو النسخة التفاعلية.</p>
          <div class="video-player-box" style="margin-block-end:0;">
            <video id="video-u4" class="booklet-video" controls preload="metadata" poster="../assets/media/poster_u4_defense.jpg" src="../assets/media/video_u4_defense.mp4" aria-label="فيديو شرح طبقات الحماية العملية وتأمين الاتصال بالصوت العربي"></video>
          </div>
          <div class="video-chapter-row" role="group" aria-label="فصول فيديو الحماية العملية">
            ${chs.map((c, i) => `<button type="button" class="video-chapter-btn" data-u4v-t="${c.t}" aria-current="${i === 0 ? 'true' : 'false'}">${esc(c.label)}</button>`).join('')}
          </div>
        </div>
      </div>`;
    const video = container.querySelector('#video-u4');
    const btns = Array.from(container.querySelectorAll('[data-u4v-t]'));
    const syncActive = (t) => {
      let cur = 0;
      chs.forEach((c, i) => { if (t + 0.15 >= c.t) cur = i; });
      btns.forEach((b, i) => b.setAttribute('aria-current', i === cur ? 'true' : 'false'));
    };
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = Number(btn.dataset.u4vT);
        try { video.currentTime = t; } catch (_err) { /* ignore before metadata */ }
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        syncActive(t);
      });
    });
    video.addEventListener('timeupdate', () => syncActive(video.currentTime));
  }

  window.BookletLabsU3U4 = {
    mountPhishingLab,
    mountVishingSimulator,
    calculateEntropy,
    mountPasswordLab,
    mountFirewallEdrToggle,
    mountUnit4Walkthrough,
    mountUnit4Video,
    mountBackup321Validator,
    mountReadinessChecklist,
  };
})();
