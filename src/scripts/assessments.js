/* Activities (with dual Activity 1 requirements), auto-graded quizzes + restored analytical Q4s, feedback dashboard */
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
  const BIDI_RE = /\b(Zero-Day Vulnerability|HTTPS\/TLS|SPF، DKIM|AES-256|RSA\/ECC|SHA-256|Confidentiality|Availability|Encryption|Ransomware|Integrity|Firewall|Rootkits|Smishing|Vishing|Trojans|Worms|TOTP|MitM|DDoS|NIST|HTTP|3-2-1|2FA|VPN|EDR|SMS|AES|RSA)\b/g;
  const fmtBidi = (s) =>
    esc(s).replace(BIDI_RE, (m) => `<bdi dir="ltr" class="bidi-keep">${m.replace(/-/g, '&#8209;')}</bdi>`);

  function openPdfOrPrint() {
    window.print();
  }

  function mountActivity(container, activityId) {
    if (!container || !window.BOOKLET_DATA) return;
    const act = window.BOOKLET_DATA.activities[activityId];
    if (!act) return;
    const saved = (window.BookletStorage.loadState().activities || {})[activityId] || {};

    if (act.kind === 'match') {
      const defOpts = act.defenseOptions || [];
      container.innerHTML = `
        <div class="panel panel-amber">
          <div class="panel-head">${I('activity')} <span>${esc(act.title)}</span></div>
          <div class="panel-body">
            <p class="prose">${esc(act.prompt)}</p>
            ${act.items.map((it) => `
              <div class="quiz-item">
                <p class="quiz-stem">${esc(it.label)}</p>
                <div class="lab-grid-2">
                  <div>
                    <label for="act-${it.id}" style="display:block;font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-block-end:0.18rem;">(١) الضلع المنتهك</label>
                    <select id="act-${it.id}" class="lab-select" data-match-id="${it.id}">
                      <option value="">اختر الضلع...</option>
                      <option value="C" ${saved[it.id] === 'C' ? 'selected' : ''}>السرية (Confidentiality)</option>
                      <option value="I" ${saved[it.id] === 'I' ? 'selected' : ''}>السلامة (Integrity)</option>
                      <option value="A" ${saved[it.id] === 'A' ? 'selected' : ''}>التوافر (Availability)</option>
                    </select>
                  </div>
                  <div>
                    <label for="act-${it.id}-def" style="display:block;font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-block-end:0.18rem;">(٢) الآلية الدفاعية الموصى بها</label>
                    <select id="act-${it.id}-def" class="lab-select" data-match-def="${it.id}">
                      <option value="">اختر الآلية...</option>
                      ${defOpts.map((d) => `<option value="${esc(d.key)}" ${saved[`${it.id}-def`] === d.key ? 'selected' : ''}>${esc(d.label)}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <span class="match-fb" id="match-fb-${it.id}" style="display:block;font-size:0.84rem;margin-block-start:0.3rem;"></span>
              </div>`).join('')}
            <button type="button" class="btn btn-amber btn-sm" id="act-check-${activityId}">تحقق من الإجابات</button>
            <div id="act-summary-${activityId}" class="feedback-note" aria-live="polite" style="display:none;"></div>
          </div>
        </div>`;

      container.querySelector(`#act-check-${activityId}`).addEventListener('click', () => {
        const answers = {};
        let score = 0;
        const labelMap = { C: 'السرية', I: 'السلامة', A: 'التوافر' };
        act.items.forEach((it) => {
          const val = container.querySelector(`#act-${it.id}`).value;
          const defVal = container.querySelector(`#act-${it.id}-def`).value;
          answers[it.id] = val;
          answers[`${it.id}-def`] = defVal;
          const fb = container.querySelector(`#match-fb-${it.id}`);
          const okPillar = val === it.answer;
          const okDef = defVal === it.defenseKey;
          if (okPillar && okDef) {
            score++;
            fb.style.color = 'var(--brand-emerald)';
            fb.textContent = `✓ ممتاز، الضلع: ${labelMap[it.answer]}، الآلية: ${it.defense}`;
          } else {
            fb.style.color = 'var(--brand-crimson)';
            fb.textContent = `✗ الصحيح: ${labelMap[it.answer]}، الآلية: ${it.defense}`;
          }
        });
        const all = Object.assign({}, window.BookletStorage.loadState().activities, { [activityId]: answers });
        window.BookletStorage.saveState({ activities: all });
        const sum = container.querySelector(`#act-summary-${activityId}`);
        sum.style.display = 'block';
        sum.className = score === act.items.length ? 'feedback-note feedback-ok' : 'feedback-note feedback-err';
        sum.textContent = `النتيجة الكاملة (الضلع + الآلية): ${score} / ${act.items.length}`;
      });
      return;
    }

    if (act.kind === 'diagnosis') {
      container.innerHTML = `
        <div class="panel panel-amber">
          <div class="panel-head">${I('activity')} <span>${esc(act.title)}</span></div>
          <div class="panel-body">
            <p class="prose">${esc(act.prompt)}</p>
            ${act.items.map((it, idx) => `
              <div class="quiz-item">
                <p class="quiz-stem">الحالة ${AR_NUM(idx + 1)}: ${esc(it.scenario)}</p>
                <div class="lab-grid-2">
                  <input id="act-${activityId}-${it.id}-type" class="lab-input" type="text" data-diag="${it.id}-type" aria-label="الحالة ${AR_NUM(idx + 1)}: البرمجية المرجّحة" value="${esc(saved[`${it.id}-type`] || '')}" placeholder="البرمجية المرجّحة..." />
                  <input id="act-${activityId}-${it.id}-act" class="lab-input" type="text" data-diag="${it.id}-act" aria-label="الحالة ${AR_NUM(idx + 1)}: أول إجراء وقائي" value="${esc(saved[`${it.id}-act`] || '')}" placeholder="أول إجراء وقائي..." />
                </div>
                <div class="diag-model feedback-note" style="display:none; margin-block-start:0.4rem;">
                  <strong>الإجابة النموذجية:</strong> ${esc(it.modelType)}؛ <strong>أول إجراء:</strong> ${esc(it.modelAction)}
                </div>
              </div>`).join('')}
            <button type="button" class="btn btn-amber btn-sm" id="act-reveal-${activityId}">حفظ إجاباتي وعرض نموذج التحليل</button>
          </div>
        </div>`;

      container.querySelectorAll('[data-diag]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const all = Object.assign({}, window.BookletStorage.loadState().activities);
          all[activityId] = Object.assign({}, all[activityId], { [inp.dataset.diag]: inp.value });
          window.BookletStorage.saveState({ activities: all });
        });
      });
      container.querySelector(`#act-reveal-${activityId}`).addEventListener('click', () => {
        container.querySelectorAll('.diag-model').forEach((el) => { el.style.display = 'block'; });
      });
      return;
    }

    /* reflection activity */
    const safeBidi = (s) => esc(s).replace(/3-2-1/g, '<bdi dir="ltr" class="bidi-keep">3&#8209;2&#8209;1</bdi>');
    container.innerHTML = `
      <div class="panel panel-amber">
        <div class="panel-head">${I('activity')} <span>${safeBidi(act.title)}</span></div>
        <div class="panel-body">
          <p class="prose">${safeBidi(act.prompt)}</p>
          ${act.fields.map((f) => `
            <div style="margin-block-end:0.5rem;">
              <label for="act-${activityId}-${f.id}" style="display:block;font-weight:700;margin-block-end:0.2rem;font-size:0.88rem;">${safeBidi(f.label)}</label>
              <textarea id="act-${activityId}-${f.id}" class="lab-textarea" data-ref="${f.id}" placeholder="${esc(f.placeholder)}">${esc(saved[f.id] || '')}</textarea>
            </div>`).join('')}
          <button type="button" class="btn btn-amber btn-sm" id="act-model-${activityId}">حفظ إجابتي وعرض نموذج الحل</button>
          <div id="act-model-box-${activityId}" class="feedback-note feedback-ok" style="display:none;">
            <strong>نموذج الحل:</strong> ${esc(act.modelAnswer)}
          </div>
        </div>
      </div>`;

    container.querySelectorAll('[data-ref]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const all = Object.assign({}, window.BookletStorage.loadState().activities);
        all[activityId] = Object.assign({}, all[activityId], { [ta.dataset.ref]: ta.value });
        window.BookletStorage.saveState({ activities: all });
      });
    });
    container.querySelector(`#act-model-${activityId}`).addEventListener('click', () => {
      container.querySelector(`#act-model-box-${activityId}`).style.display = 'block';
    });
  }

  function mountQuiz(container, quizId) {
    if (!container || !window.BOOKLET_DATA) return;
    const quiz = window.BOOKLET_DATA.quizzes[quizId];
    if (!quiz) return;
    const st = window.BookletStorage.loadState();
    const savedQuiz = (st.quizzes || {})[quizId] || null;
    const savedShort = st.shortAnswers || {};

    const itemsHtml = quiz.items
      .map((item) => {
        const opts = item.type === 'tf'
          ? [{ val: 'true', text: 'صواب (✓)' }, { val: 'false', text: 'خطأ (✗)' }]
          : item.options.map((o, idx) => ({ val: String(idx), text: o }));
        const prev = savedQuiz && savedQuiz.answers ? savedQuiz.answers[item.id] : null;
        return `
          <div class="quiz-item">
            <fieldset class="quiz-fieldset">
              <legend class="quiz-stem">${fmtBidi(item.stem)}</legend>
              <div class="quiz-options">
                ${opts.map((o) => `
                  <label class="quiz-opt">
                    <input type="radio" name="${item.id}" value="${o.val}" ${prev === o.val ? 'checked' : ''} />
                    <span>${fmtBidi(o.text)}</span>
                  </label>`).join('')}
              </div>
            </fieldset>
            <div class="quiz-fb-slot" id="fb-${item.id}"></div>
          </div>`;
      })
      .join('');

    const shortHtml = (quiz.shortItems || [])
      .map((sh) => `
        <div class="quiz-item">
          <label for="short-${sh.id}" class="quiz-stem" style="display:block;">${fmtBidi(sh.stem)}</label>
          <textarea id="short-${sh.id}" class="lab-textarea" data-short="${sh.id}" placeholder="اكتب إجابتك التحليلية هنا...">${esc(savedShort[sh.id] || '')}</textarea>
          <button type="button" class="btn btn-sm btn-soft short-reveal-btn" data-short-reveal="${sh.id}" style="margin-block-start:0.35rem;">عرض نموذج الإجابة</button>
          <div id="short-fb-${sh.id}" class="feedback-note feedback-ok" style="display:none;">
            <strong>نموذج الإجابة:</strong> ${fmtBidi(sh.model)}
            <button type="button" class="inline-link-btn" data-goto="${sh.reviewPage}" style="margin-inline-start:0.4rem;">مراجعة ص ${AR_NUM(sh.reviewPage)}</button>
          </div>
        </div>`)
      .join('');

    const caseHtml = quiz.caseStudy
      ? `<div class="panel panel-amber" style="margin-block-start:0.75rem;">
          <div class="panel-head">${I('example')} <span>دراسة حالة تطبيقية</span></div>
          <div class="panel-body">
            <p class="prose">${esc(quiz.caseStudy.scenario)}</p>
            <label for="case-study-input" style="display:block;font-weight:700;margin-block-end:0.25rem;">اذكر ٣ أخطاء أمنية و٣ إجراءات وقائية:</label>
            <textarea id="case-study-input" class="lab-textarea" placeholder="اكتب تحليلك هنا...">${esc((savedQuiz && savedQuiz.caseText) || '')}</textarea>
            <button type="button" class="btn btn-amber btn-sm" id="case-reveal-btn" style="margin-block-start:0.45rem;">عرض نموذج تحليل دراسة الحالة</button>
            <div id="case-model-box" class="feedback-note feedback-ok" style="display:none;">
              <strong>نموذج التحليل:</strong> ${esc(quiz.caseStudy.modelAnswer)}
            </div>
          </div>
        </div>`
      : '';

    const quizPanelTitle = quizId === 'final' ? 'أسئلة التقويم الشامل' : quiz.title;
    container.innerHTML = `
      <div class="panel panel-emerald">
        <div class="panel-head">${I('quiz')} <span>${esc(quizPanelTitle)}</span></div>
        <div class="panel-body">
          ${itemsHtml}
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.55rem; margin-block-start:0.55rem;">
            <button type="button" class="btn btn-emerald btn-sm" data-quiz-submit="${quizId}">تحقق من الإجابة</button>
            <button type="button" class="btn btn-sm" data-quiz-reset="${quizId}">إعادة المحاولة</button>
            <span id="quiz-${quizId}-summary" style="font-weight:700; color:var(--brand-sapphire); font-size:0.9rem;" aria-live="polite"></span>
          </div>
          ${shortHtml ? `<div style="margin-block-start:0.65rem;">${shortHtml}</div>` : ''}
          ${caseHtml}
        </div>
      </div>`;

    const evaluateAndRender = (answers, save) => {
      let score = 0;
      quiz.items.forEach((item) => {
        const chosen = answers[item.id];
        const expected = String(item.answer);
        const ok = chosen === expected;
        if (ok) score++;
        const slot = container.querySelector(`#fb-${item.id}`);
        slot.innerHTML = `
          <div class="feedback-note ${ok ? 'feedback-ok' : 'feedback-err'}">
            <strong>${ok ? '✓ إجابة صحيحة' : '✗ إجابة غير صحيحة'}:</strong> ${fmtBidi(item.explanation)}
            <button type="button" class="inline-link-btn" data-goto="${item.reviewPage}" style="margin-inline-start:0.45rem;">مراجعة ص ${AR_NUM(item.reviewPage)}</button>
          </div>`;
      });
      const total = quiz.items.length;
      const pct = Math.round((score / total) * 100);
      const sumEl = container.querySelector(`#quiz-${quizId}-summary`);
      sumEl.textContent = `النتيجة: ${score} / ${total} (${pct}%)`;

      if (save) {
        const stateQ = Object.assign({}, window.BookletStorage.loadState().quizzes);
        const caseInp = container.querySelector('#case-study-input');
        stateQ[quizId] = { score, total, pct, answers, caseText: caseInp ? caseInp.value : '' };
        window.BookletStorage.saveState({ quizzes: stateQ });
        mountFeedbackKey(document.getElementById('feedback-report'));
      }
    };

    if (savedQuiz && savedQuiz.answers && Object.keys(savedQuiz.answers).length > 0) {
      evaluateAndRender(savedQuiz.answers, false);
    }

    container.querySelector(`[data-quiz-submit="${quizId}"]`).addEventListener('click', () => {
      const answers = {};
      quiz.items.forEach((item) => {
        const sel = container.querySelector(`input[name="${item.id}"]:checked`);
        if (sel) answers[item.id] = sel.value;
      });
      evaluateAndRender(answers, true);
    });

    container.querySelector(`[data-quiz-reset="${quizId}"]`).addEventListener('click', () => {
      container.querySelectorAll('input[type="radio"]').forEach((r) => { r.checked = false; });
      container.querySelectorAll('.quiz-fb-slot').forEach((s) => { s.innerHTML = ''; });
      container.querySelector(`#quiz-${quizId}-summary`).textContent = '';
      const caseInp = container.querySelector('#case-study-input');
      if (caseInp) caseInp.value = '';
      const caseBox = container.querySelector('#case-model-box');
      if (caseBox) caseBox.style.display = 'none';
      const curShort = Object.assign({}, window.BookletStorage.loadState().shortAnswers);
      (quiz.shortItems || []).forEach((sh) => {
        const ta = container.querySelector(`#short-${sh.id}`);
        if (ta) ta.value = '';
        const box = container.querySelector(`#short-fb-${sh.id}`);
        if (box) box.style.display = 'none';
        delete curShort[sh.id];
      });
      const stateQ = Object.assign({}, window.BookletStorage.loadState().quizzes);
      delete stateQ[quizId];
      window.BookletStorage.saveState({ quizzes: stateQ, shortAnswers: curShort });
      mountFeedbackKey(document.getElementById('feedback-report'));
    });

    container.querySelectorAll('[data-short]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const cur = Object.assign({}, window.BookletStorage.loadState().shortAnswers);
        cur[ta.dataset.short] = ta.value;
        window.BookletStorage.saveState({ shortAnswers: cur });
      });
    });
    container.querySelectorAll('[data-short-reveal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const box = container.querySelector(`#short-fb-${btn.dataset.shortReveal}`);
        if (box) box.style.display = 'block';
      });
    });

    const saveCaseDraft = () => {
      const caseInp = container.querySelector('#case-study-input');
      if (!caseInp) return;
      const stateQ = Object.assign({}, window.BookletStorage.loadState().quizzes);
      const prev = stateQ[quizId] || { score: 0, total: quiz.items.length, pct: 0, answers: {} };
      stateQ[quizId] = Object.assign({}, prev, { caseText: caseInp.value });
      window.BookletStorage.saveState({ quizzes: stateQ });
    };
    const caseInput = container.querySelector('#case-study-input');
    if (caseInput) caseInput.addEventListener('input', saveCaseDraft);
    const caseBtn = container.querySelector('#case-reveal-btn');
    if (caseBtn) {
      caseBtn.addEventListener('click', () => {
        saveCaseDraft();
        container.querySelector('#case-model-box').style.display = 'block';
      });
    }
  }

  function mountFeedbackKey(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const st = window.BookletStorage.loadState();
    const qs = st.quizzes || {};
    const keys = ['u1', 'u2', 'u3', 'u4', 'final'];
    let got = 0;
    let total = 0;
    const chips = keys
      .map((k) => {
        const q = qs[k];
        const hasAnswers = q && q.total > 0 && Object.keys(q.answers || {}).length > 0;
        const sc = hasAnswers ? Math.max(0, Number(q.score) || 0) : 0;
        const tot = hasAnswers ? Math.max(0, Number(q.total) || 0) : 0;
        const pctVal = hasAnswers ? Math.max(0, Number(q.pct) || 0) : 0;
        if (hasAnswers) { got += sc; total += tot; }
        const label = k === 'final' ? 'الشامل' : `وحدة ${k.slice(1)}`;
        return `<span class="step-card" style="font-size:0.84rem;"><strong>${esc(label)}:</strong> ${hasAnswers ? `${esc(sc)}/${esc(tot)} (${esc(pctVal)}%)` : 'لم يُحَل بعد'}</span>`;
      })
      .join('');

    const pd = st.preDiagnostic || {};
    const pdCount = ['pd1', 'pd2', 'pd3'].filter((id) => pd[id] === 'yes').length;
    const pdLine = Object.keys(pd).length
      ? `، التشخيص التمهيدي (ص ٣): ${AR_NUM(pdCount)}/٣ ممارسات مفعّلة`
      : '';
    const overallPct = total > 0 ? Math.round((got / total) * 100) : 0;
    container.innerHTML = `
      <div class="panel">
        <div class="panel-head">${I('shield')} <span>لوحة متابعة الإتقان الذاتي</span></div>
        <div class="panel-body">
          <div class="lab-grid-2" style="margin-block-end:0.55rem;">${chips}</div>
          <progress class="meter-bar" max="100" value="${overallPct}" aria-label="نسبة الإتقان الكلية" style="margin-block-end:0.45rem;"></progress>
          <p class="prose" style="margin:0; font-weight:700; font-size:0.88rem;">
            ${total > 0 ? `المجموع: ${got} / ${total} (${overallPct}%)، الصفحات المزارة: ${AR_NUM(st.visited.length)}/${AR_NUM(15)}${esc(pdLine)}.` : `الصفحات المزارة: ${AR_NUM(st.visited.length)}/${AR_NUM(15)}${esc(pdLine)}.`}
          </p>
        </div>
      </div>`;
  }

  window.BookletAssessments = {
    mountActivity,
    mountQuiz,
    mountFeedbackKey,
    openPdfOrPrint,
  };
})();
