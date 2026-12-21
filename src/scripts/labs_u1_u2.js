/* Unit 1 & Unit 2 interactive multimedia labs */
(function () {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function mountCiaExplorer(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const pillars = window.BOOKLET_DATA.ciaPillars;
    container.innerHTML = `
      <div class="panel panel-media">
        <div class="panel-head">[مختبر تفاعلي] استكشف أضلاع مثلث الحماية (CIA)</div>
        <div class="panel-body">
          <div class="tab-strip" role="tablist" aria-label="أضلاع مثلث CIA">
            ${pillars.map((p, i) => `
              <button type="button" class="tab-chip" role="tab" data-cia="${p.id}" aria-selected="${i === 0 ? 'true' : 'false'}">
                ${esc(p.ar)} (${esc(p.code)})
              </button>`).join('')}
          </div>
          <div id="cia-detail-box" class="step-card" aria-live="polite"></div>
        </div>
      </div>`;

    const detail = container.querySelector('#cia-detail-box');
    const render = (id) => {
      const p = pillars.find((x) => x.id === id) || pillars[0];
      container.querySelectorAll('[data-cia]').forEach((b) => {
        b.setAttribute('aria-selected', b.dataset.cia === p.id ? 'true' : 'false');
      });
      detail.innerHTML = `
        <strong style="color:var(--brand-pine);">${esc(p.ar)} (<bdi dir="ltr">${esc(p.en)}</bdi>)</strong>
        <p class="prose" style="margin-block:0.35rem;">${esc(p.summary)}</p>
        <p class="prose" style="margin-block:0.25rem;"><strong>الآلية التقنية:</strong> ${esc(p.mechanism)}</p>
        <p class="prose" style="margin:0;"><strong>مثال تطبيقي:</strong> ${esc(p.example)}</p>`;
    };
    render(pillars[0].id);
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cia]');
      if (btn) render(btn.dataset.cia);
    });
  }

  function mountSha256Lab(container) {
    if (!container || typeof window.sha256Hex !== 'function') return;
    container.innerHTML = `
      <div class="panel panel-media">
        <div class="panel-head">[مختبر تفاعلي حي] محاكي دالة SHA-256 وأثر الانهيار (Avalanche Effect)</div>
        <div class="panel-body">
          <p class="prose" style="font-size:0.92rem;">عدّل حرفاً واحداً فقط بين النص (أ) والنص (ب) لتشاهد تغيّر معظم خانات البصمة التشفيرية فورياً (يعمل محلياً بالكامل أوفلاين).</p>
          <div class="lab-grid-2">
            <div>
              <label for="sha-input-a" style="display:block;font-weight:700;margin-block-end:0.3rem;">النص الأصلي (أ):</label>
              <input id="sha-input-a" class="lab-input" type="text" value="درجة الطالب: 72" />
              <div id="sha-out-a" class="hash-box mono-ltr" style="margin-block-start:0.4rem;"></div>
            </div>
            <div>
              <label for="sha-input-b" style="display:block;font-weight:700;margin-block-end:0.3rem;">النص المعدّل (ب):</label>
              <input id="sha-input-b" class="lab-input" type="text" value="درجة الطالب: 92" />
              <div id="sha-out-b" class="hash-box mono-ltr" style="margin-block-start:0.4rem;"></div>
            </div>
          </div>
          <div id="sha-diff-readout" class="feedback-note" aria-live="polite" data-diff-pct="0"></div>
        </div>
      </div>`;

    const inA = container.querySelector('#sha-input-a');
    const inB = container.querySelector('#sha-input-b');
    const outA = container.querySelector('#sha-out-a');
    const outB = container.querySelector('#sha-out-b');
    const diffEl = container.querySelector('#sha-diff-readout');

    const update = () => {
      const hA = window.sha256Hex(inA.value);
      const hB = window.sha256Hex(inB.value);
      outA.textContent = hA;
      outB.textContent = hB;
      let diffHex = 0;
      for (let i = 0; i < hA.length; i++) {
        if (hA[i] !== hB[i]) diffHex++;
      }
      const pct = ((diffHex / hA.length) * 100).toFixed(1);
      diffEl.setAttribute('data-diff-pct', pct);
      if (hA === hB) {
        diffEl.className = 'feedback-note feedback-ok';
        diffEl.textContent = '✓ النصان متطابقان تماماً (نسبة الاختلاف: 0.0%) — البصمة سليمة.';
      } else {
        diffEl.className = 'feedback-note feedback-err';
        diffEl.textContent = `✗ تم رصد تعديل! اختلفت ${diffHex} من 64 خانة ست عشرية (${pct}%) — دليل قاطع على انتهاك السلامة.`;
      }
    };
    inA.addEventListener('input', update);
    inB.addEventListener('input', update);
    update();
  }

  function mountUnit1Storyboard(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const steps = window.BOOKLET_DATA.unit1Storyboard;
    let idx = 0;
    container.innerHTML = `
      <div class="panel panel-pine">
        <div class="panel-head">[وسائط متعددة أوفلاين] لوحة الشرح المتدرجة لمثلث CIA (بديل فيديو ٩٠ ثانية)</div>
        <div class="panel-body">
          <div id="sb-stage" class="step-card" aria-live="polite"></div>
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; margin-block-start:0.65rem;">
            <div style="display:flex; gap:0.45rem;">
              <button type="button" class="btn btn-sm" id="sb-prev-btn">المشهد السابق</button>
              <button type="button" class="btn btn-sm btn-primary" id="sb-next-btn">المشهد التالي</button>
              <button type="button" class="btn btn-sm" id="sb-speak-btn">قراءة صوتية</button>
            </div>
            <span id="sb-counter" class="mono-ltr" style="font-size:0.86rem; font-weight:700; color:var(--brand-navy);"></span>
          </div>
        </div>
      </div>`;

    const stage = container.querySelector('#sb-stage');
    const counter = container.querySelector('#sb-counter');
    const render = () => {
      const s = steps[idx];
      stage.innerHTML = `
        <div style="display:flex; justify-content:space-between; gap:0.5rem; margin-block-end:0.35rem; font-size:0.82rem; color:var(--text-muted);">
          <span class="mono-ltr">${esc(s.visualTag)}</span>
          <span class="mono-ltr">${esc(s.duration)}</span>
        </div>
        <strong style="color:var(--brand-pine);">${esc(s.title)}</strong>
        <p class="prose" style="margin:0.35rem 0 0;">${esc(s.narration)}</p>`;
      counter.textContent = `${idx + 1} / ${steps.length}`;
      container.querySelector('#sb-prev-btn').disabled = idx === 0;
      container.querySelector('#sb-next-btn').disabled = idx === steps.length - 1;
      if (window.BookletStorage) window.BookletStorage.saveState({ storyboardStep: idx + 1 });
    };
    container.querySelector('#sb-prev-btn').addEventListener('click', () => {
      if (idx > 0) { idx--; render(); }
    });
    container.querySelector('#sb-next-btn').addEventListener('click', () => {
      if (idx < steps.length - 1) { idx++; render(); }
    });
    container.querySelector('#sb-speak-btn').addEventListener('click', () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(steps[idx].narration);
        utt.lang = 'ar-EG';
        window.speechSynthesis.speak(utt);
      }
    });
    render();
  }

  function mountMalwareExplorer(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const list = window.BOOKLET_DATA.malwareClasses;
    container.innerHTML = `
      <div class="panel panel-media">
        <div class="panel-head">[مستكشف تفاعلي] اختر فئة من البرمجيات الخبيثة السبع لعرض أول إجراء وقائي</div>
        <div class="panel-body">
          <div class="tab-strip" role="tablist" aria-label="فئات البرمجيات الخبيثة">
            ${list.map((m, i) => `
              <button type="button" class="tab-chip" role="tab" data-malware="${m.id}" aria-selected="${i === 0 ? 'true' : 'false'}">
                ${esc(m.ar)}
              </button>`).join('')}
          </div>
          <div id="malware-detail-box" class="step-card" aria-live="polite"></div>
        </div>
      </div>`;

    const box = container.querySelector('#malware-detail-box');
    const render = (id) => {
      const m = list.find((x) => x.id === id) || list[0];
      container.querySelectorAll('[data-malware]').forEach((b) => {
        b.setAttribute('aria-selected', b.dataset.malware === m.id ? 'true' : 'false');
      });
      box.innerHTML = `
        <strong style="color:var(--brand-pine);">${esc(m.ar)} (<bdi dir="ltr">${esc(m.en)}</bdi>)</strong>
        <p class="prose" style="margin-block:0.3rem;"><strong>آلية الانتشار:</strong> ${esc(m.spread)}</p>
        <p class="prose" style="margin-block:0.2rem;"><strong>الأثر الأمني:</strong> ${esc(m.impact)}</p>
        <p class="prose" style="margin:0;"><strong>أول إجراء وقائي:</strong> ${esc(m.firstAction)}</p>`;
    };
    render(list[0].id);
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-malware]');
      if (btn) render(btn.dataset.malware);
    });
  }

  function mountIncidentDrill(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const steps = window.BOOKLET_DATA.incidentSteps;
    const displayOrder = [steps[2], steps[0], steps[3], steps[1]];
    let nextExpected = 1;

    container.innerHTML = `
      <div class="panel panel-warn">
        <div class="panel-head">[محاكي آمن] بروتوكول الاستجابة الفورية لحادثة فدية (رتّب الخطوات الأربع وفق NIST)</div>
        <div class="panel-body">
          <p class="prose" style="font-size:0.92rem;">اضغط على الخطوات بالترتيب الصحيح (من ١ إلى ٤) لاحتواء الإصابة وحماية أجهزة المعمل:</p>
          <div class="lab-grid-2" id="incident-grid">
            ${displayOrder.map((s) => `
              <button type="button" class="btn" data-step="${s.key}" data-order="${s.order}" style="justify-content:flex-start; text-align:start; padding:0.7rem;">
                ${esc(s.title)}
              </button>`).join('')}
          </div>
          <div id="incident-feedback" class="feedback-note" aria-live="polite">اختر الخطوة رقم (١) لبدء الاحتواء.</div>
          <button type="button" class="btn btn-sm" id="incident-reset" style="margin-block-start:0.6rem;">إعادة المحاولة</button>
        </div>
      </div>`;

    const fb = container.querySelector('#incident-feedback');
    const reset = () => {
      nextExpected = 1;
      container.querySelectorAll('[data-step]').forEach((b) => {
        b.disabled = false;
        b.classList.remove('btn-emerald');
      });
      fb.className = 'feedback-note';
      fb.textContent = 'اختر الخطوة رقم (١) لبدء الاحتواء.';
    };

    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-step]');
      if (!btn || btn.disabled) return;
      const ord = Number(btn.dataset.order);
      const stepObj = steps.find((s) => s.order === ord);
      if (ord === nextExpected) {
        btn.disabled = true;
        btn.classList.add('btn-emerald');
        nextExpected++;
        if (nextExpected > steps.length) {
          fb.className = 'feedback-note feedback-ok';
          fb.textContent = '✓ اكتمل البروتوكول بنجاح وفق التسلسل القياسي (عزل ← توثيق وعدم دفع ← فحص آمن ← استعادة وتغيير أسرار).';
          if (window.BookletStorage) window.BookletStorage.saveState({ incidentDone: true });
        } else {
          fb.className = 'feedback-note feedback-ok';
          fb.textContent = `✓ خطوة ${ord} صحيحة: ${stepObj.detail} الآن اختر الخطوة (${nextExpected}).`;
        }
      } else {
        fb.className = 'feedback-note feedback-err';
        fb.textContent = `✗ ترتيب خطأ: ${stepObj.wrongHint}`;
      }
    });
    container.querySelector('#incident-reset').addEventListener('click', reset);
  }

  window.BookletLabsU1U2 = {
    mountCiaExplorer,
    mountSha256Lab,
    mountUnit1Storyboard,
    mountMalwareExplorer,
    mountIncidentDrill,
  };
})();
