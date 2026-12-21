/* Activities, auto-graded formative/final quizzes, feedback report, and PDF bridge */
(function () {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const AR_NUM = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

  function openPdfOrPrint() {
    window.print();
  }

  function mountActivity(container, activityId) {
    if (!container || !window.BOOKLET_DATA) return;
    const act = window.BOOKLET_DATA.activities[activityId];
    if (!act) return;
    const saved = (window.BookletStorage.loadState().activities || {})[activityId] || {};

    if (act.kind === 'match') {
      container.innerHTML = `
        <div class="panel panel-activity">
          <div class="panel-head">${esc(act.title)}</div>
          <div class="panel-body">
            <p class="prose">${esc(act.prompt)}</p>
            ${act.items.map((it) => `
              <div class="quiz-item">
                <p class="quiz-stem">${esc(it.label)}</p>
                <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.5rem;">
                  <label for="act-${it.id}" class="sr-only">الضلع المنتهك</label>
                  <select id="act-${it.id}" class="lab-select" data-match-id="${it.id}" style="max-inline-size:220px;">
                    <option value="">اختر الضلع...</option>
                    <option value="C" ${saved[it.id] === 'C' ? 'selected' : ''}>السرية (Confidentiality)</option>
                    <option value="I" ${saved[it.id] === 'I' ? 'selected' : ''}>السلامة (Integrity)</option>
                    <option value="A" ${saved[it.id] === 'A' ? 'selected' : ''}>التوافر (Availability)</option>
                  </select>
                  <span class="match-fb" id="match-fb-${it.id}" style="font-size:0.88rem;"></span>
                </div>
              </div>`).join('')}
            <button type="button" class="btn btn-terra btn-sm" id="act-check-${activityId}">تحقق من المطابقة</button>
            <div id="act-summary-${activityId}" class="feedback-note" aria-live="polite" style="display:none;"></div>
          </div>
        </div>`;

      container.querySelector(`#act-check-${activityId}`).addEventListener('click', () => {
        const answers = {};
        let score = 0;
        act.items.forEach((it) => {
          const val = container.querySelector(`#act-${it.id}`).value;
          answers[it.id] = val;
          const fb = container.querySelector(`#match-fb-${it.id}`);
          if (val === it.answer) {
            score++;
            fb.style.color = 'var(--brand-emerald)';
            fb.textContent = `✓ صحيح — الآلية: ${it.defense}`;
          } else {
            fb.style.color = 'var(--brand-terra)';
            const labelMap = { C: 'السرية', I: 'السلامة', A: 'التوافر' };
            fb.textContent = `✗ الصحيح: ${labelMap[it.answer]} — الآلية: ${it.defense}`;
          }
        });
        const all = Object.assign({}, window.BookletStorage.loadState().activities, { [activityId]: answers });
        window.BookletStorage.saveState({ activities: all });
        const sum = container.querySelector(`#act-summary-${activityId}`);
        sum.style.display = 'block';
        sum.className = score === act.items.length ? 'feedback-note feedback-ok' : 'feedback-note feedback-err';
        sum.textContent = `النتيجة: ${score} / ${act.items.length}`;
      });
      return;
    }

    if (act.kind === 'diagnosis') {
      container.innerHTML = `
        <div class="panel panel-activity">
          <div class="panel-head">${esc(act.title)}</div>
          <div class="panel-body">
            <p class="prose">${esc(act.prompt)}</p>
            ${act.items.map((it, idx) => `
              <div class="quiz-item">
                <p class="quiz-stem">الحالة ${AR_NUM(idx + 1)}: ${esc(it.scenario)}</p>
                <div class="lab-grid-2">
                  <input id="act-${activityId}-${it.id}-type" class="lab-input" type="text" data-diag="${it.id}-type" aria-label="الحالة ${AR_NUM(idx + 1)}: البرمجية المرجّحة" value="${esc(saved[`${it.id}-type`] || '')}" placeholder="البرمجية المرجّحة..." />
                  <input id="act-${activityId}-${it.id}-act" class="lab-input" type="text" data-diag="${it.id}-act" aria-label="الحالة ${AR_NUM(idx + 1)}: أول إجراء وقائي" value="${esc(saved[`${it.id}-act`] || '')}" placeholder="أول إجراء وقائي..." />
                </div>
                <div class="diag-model feedback-note" style="display:none; margin-block-start:0.45rem;">
                  <strong>الإجابة النموذجية:</strong> ${esc(it.modelType)} — <strong>أول إجراء:</strong> ${esc(it.modelAction)}
                </div>
              </div>`).join('')}
            <button type="button" class="btn btn-terra btn-sm" id="act-reveal-${activityId}">حفظ إجاباتي وعرض نموذج التحليل</button>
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
    container.innerHTML = `
      <div class="panel panel-activity">
        <div class="panel-head">${esc(act.title)}</div>
        <div class="panel-body">
          <p class="prose">${esc(act.prompt)}</p>
          ${act.fields.map((f) => `
            <div style="margin-block-end:0.6rem;">
              <label for="act-${activityId}-${f.id}" style="display:block;font-weight:700;margin-block-end:0.25rem;font-size:0.92rem;">${esc(f.label)}</label>
              <textarea id="act-${activityId}-${f.id}" class="lab-textarea" data-ref="${f.id}" placeholder="${esc(f.placeholder)}">${esc(saved[f.id] || '')}</textarea>
            </div>`).join('')}
          <button type="button" class="btn btn-terra btn-sm" id="act-model-${activityId}">حفظ إجابتي وعرض نموذج الحل</button>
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
    const savedQuiz = (window.BookletStorage.loadState().quizzes || {})[quizId] || null;

    const itemsHtml = quiz.items
      .map((item) => {
        const opts = item.type === 'tf'
          ? [{ val: 'true', text: 'صواب (✓)' }, { val: 'false', text: 'خطأ (✗)' }]
          : item.options.map((o, idx) => ({ val: String(idx), text: o }));
        const prev = savedQuiz && savedQuiz.answers ? savedQuiz.answers[item.id] : null;
        return `
          <fieldset class="quiz-item" style="border:1px solid var(--border); margin-inline:0;">
            <legend class="quiz-stem" style="padding-inline:0.2rem;">${esc(item.stem)}</legend>
            <div class="quiz-options">
              ${opts.map((o) => `
                <label class="quiz-opt">
                  <input type="radio" name="${item.id}" value="${o.val}" ${prev === o.val ? 'checked' : ''} />
                  <span>${esc(o.text)}</span>
                </label>`).join('')}
            </div>
            <div class="quiz-fb-slot" id="fb-${item.id}"></div>
          </fieldset>`;
      })
      .join('');

    const caseHtml = quiz.caseStudy
      ? `<div class="panel panel-warn" style="margin-block-start:0.8rem;">
          <div class="panel-head">دراسة حالة تطبيقية شاملة (الهدف الإجرائي ٨)</div>
          <div class="panel-body">
            <p class="prose">${esc(quiz.caseStudy.scenario)}</p>
            <label for="case-study-input" style="display:block;font-weight:700;margin-block-end:0.3rem;">اذكر ٣ أخطاء أمنية و٣ إجراءات وقائية متكاملة:</label>
            <textarea id="case-study-input" class="lab-textarea" placeholder="اكتب تحليلك هنا...">${esc((savedQuiz && savedQuiz.caseText) || '')}</textarea>
            <button type="button" class="btn btn-terra btn-sm" id="case-reveal-btn" style="margin-block-start:0.5rem;">عرض نموذج تحليل دراسة الحالة</button>
            <div id="case-model-box" class="feedback-note feedback-ok" style="display:none;">
              <strong>نموذج التحليل:</strong> ${esc(quiz.caseStudy.modelAnswer)}
            </div>
          </div>
        </div>`
      : '';

    container.innerHTML = `
      <div class="panel panel-quiz">
        <div class="panel-head">${esc(quiz.title)}</div>
        <div class="panel-body">
          ${itemsHtml}
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.6rem; margin-block-start:0.6rem;">
            <button type="button" class="btn btn-emerald" data-quiz-submit="${quizId}">تحقق من الإجابة</button>
            <button type="button" class="btn btn-sm" data-quiz-reset="${quizId}">إعادة المحاولة</button>
            <span id="quiz-${quizId}-summary" style="font-weight:700; color:var(--brand-pine);" aria-live="polite"></span>
          </div>
          ${caseHtml}
        </div>
      </div>`;

    const evaluateAndRender = (answers, save) => {
      let score = 0;
      quiz.items.forEach((item) => {
        const chosen = answers[item.id];
        const expected = item.type === 'tf' ? String(item.answer) : String(item.answer);
        const ok = chosen === expected;
        if (ok) score++;
        const slot = container.querySelector(`#fb-${item.id}`);
        slot.innerHTML = `
          <div class="feedback-note ${ok ? 'feedback-ok' : 'feedback-err'}">
            <strong>${ok ? '✓ إجابة صحيحة' : '✗ إجابة غير صحيحة'}</strong> — ${esc(item.explanation)}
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

    if (savedQuiz && savedQuiz.answers) {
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
      const stateQ = Object.assign({}, window.BookletStorage.loadState().quizzes);
      delete stateQ[quizId];
      window.BookletStorage.saveState({ quizzes: stateQ });
      mountFeedbackKey(document.getElementById('feedback-report'));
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
    if (caseInput) {
      caseInput.addEventListener('input', saveCaseDraft);
    }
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
        return `<span class="step-card" style="font-size:0.86rem;"><strong>${esc(label)}:</strong> ${hasAnswers ? `${esc(sc)}/${esc(tot)} (${esc(pctVal)}%)` : 'لم يُحَل بعد'}</span>`;
      })
      .join('');

    const overallPct = total > 0 ? Math.round((got / total) * 100) : 0;
    container.innerHTML = `
      <div class="panel panel-pine">
        <div class="panel-head">تقرير الإتقان الذاتي للمتعلم</div>
        <div class="panel-body">
          <div class="lab-grid-2" style="margin-block-end:0.65rem;">${chips}</div>
          <p class="prose" style="margin:0; font-weight:700;">
            ${total > 0 ? `المجموع المحسوب حتى الآن: ${got} / ${total} (${overallPct}%) — تمت زيارة ${AR_NUM(st.visited.length)} من ${AR_NUM(15)} صفحة.` : 'ابدأ بحل التقويمات المرحلية في نهاية كل وحدة والتقويم الشامل في ص ١٤ ليظهر تقرير إتقانك هنا تلقائياً.'}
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
