/* Unit 1 & Unit 2 interactive labs, animated visual explainers, and drag-and-drop board */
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

  function wireTabKeyboard(tablistEl, selector, onSelect) {
    if (!tablistEl) return;
    tablistEl.addEventListener('keydown', (e) => {
      const tabs = Array.from(tablistEl.querySelectorAll(selector));
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      let next = -1;
      if (e.key === 'ArrowLeft') next = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowRight') next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next >= 0) {
        e.preventDefault();
        e.stopPropagation();
        tabs[next].focus();
        onSelect(tabs[next]);
      }
    });
  }

  /* Page 3: Interactive Pre-Study Self-Diagnostic */
  function mountPreDiagnostic(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const list = window.BOOKLET_DATA.preDiagnostic;
    const saved = (window.BookletStorage && window.BookletStorage.loadState().preDiagnostic) || {};
    container.innerHTML = `
      <div class="panel panel-amber">
        <div class="panel-head">${I('compass')} <span>تشخيص ذاتي سريع قبل البدء</span></div>
        <div class="panel-body">
          <p class="prose" style="font-size:0.88rem;">أجب بصدق عن العبارات الثلاث لتقارن تطور وعيك الأمني عند وصولك لصفحة التغذية الراجعة (ص ١٥):</p>
          ${list.map((q) => `
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; padding:0.42rem 0; border-block-end:1px solid var(--border);">
              <span style="font-size:0.88rem; flex:1 1 260px;">${esc(q.question)}</span>
              <div style="display:flex; gap:0.35rem;">
                <button type="button" class="btn btn-sm ${saved[q.id] === 'yes' ? 'btn-emerald' : ''}" data-pd="${q.id}" data-val="yes" aria-pressed="${saved[q.id] === 'yes' ? 'true' : 'false'}">نعم</button>
                <button type="button" class="btn btn-sm ${saved[q.id] === 'no' ? 'btn-crimson' : ''}" data-pd="${q.id}" data-val="no" aria-pressed="${saved[q.id] === 'no' ? 'true' : 'false'}">لا / غير متأكد</button>
              </div>
            </div>`).join('')}
          <div id="pd-status" class="feedback-note" style="font-size:0.84rem;" aria-live="polite"></div>
        </div>
      </div>`;
    const statusEl = container.querySelector('#pd-status');
    const syncStatus = () => {
      const cur = (window.BookletStorage && window.BookletStorage.loadState().preDiagnostic) || {};
      const yesCount = list.filter((q) => cur[q.id] === 'yes').length;
      const answered = list.filter((q) => cur[q.id] === 'yes' || cur[q.id] === 'no').length;
      if (answered === 0) {
        statusEl.textContent = 'اختر إجابتك لكل عبارة لحفظها محلياً.';
        statusEl.className = 'feedback-note';
      } else {
        statusEl.className = yesCount === 3 ? 'feedback-note feedback-ok' : 'feedback-note';
        statusEl.textContent = `تم تسجيل إجاباتك (${answered}/3)، الممارسات المفعّلة حالياً: ${yesCount} من 3.`;
      }
      container.querySelectorAll('[data-pd]').forEach((b) => {
        const active = cur[b.dataset.pd] === b.dataset.val;
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        b.classList.toggle('btn-emerald', active && b.dataset.val === 'yes');
        b.classList.toggle('btn-crimson', active && b.dataset.val === 'no');
      });
    };
    syncStatus();
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pd]');
      if (!btn) return;
      const cur = Object.assign({}, (window.BookletStorage && window.BookletStorage.loadState().preDiagnostic) || {});
      cur[btn.dataset.pd] = btn.dataset.val;
      if (window.BookletStorage) window.BookletStorage.saveState({ preDiagnostic: cur });
      syncStatus();
    });
  }

  /* Page 4: CIA Explorer (proper tablist/tabpanel + SVG sync) */
  function mountCiaExplorer(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const pillars = window.BOOKLET_DATA.ciaPillars;
    container.innerHTML = `
      <div class="panel panel-teal">
        <div class="panel-head">${I('shield')} <span>مستكشف أضلاع مثلث الحماية (CIA)</span></div>
        <div class="panel-body">
          <div class="tab-strip" role="tablist" aria-label="أضلاع مثلث CIA">
            ${pillars.map((p, i) => `
              <button type="button" id="cia-tab-${p.id}" class="tab-chip" role="tab" data-cia="${p.id}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? '0' : '-1'}">
                ${esc(p.ar)} (${esc(p.code)})
              </button>`).join('')}
          </div>
          ${pillars.map((p, i) => `
            <div role="tabpanel" id="cia-panel-${p.id}" aria-labelledby="cia-tab-${p.id}" data-cia-panel="${p.id}" ${i === 0 ? '' : 'hidden="until-found"'}>
              <div class="tab-panel-inner" ${i === 0 ? 'id="cia-detail-box"' : ''}>
                <strong style="color:var(--brand-sapphire);">${esc(p.ar)} (<bdi dir="ltr">${esc(p.en)}</bdi>)</strong>
                <p class="prose" style="margin-block:0.3rem;">${esc(p.summary)}</p>
                <p class="prose" style="margin-block:0.2rem;"><strong>الآلية التقنية:</strong> ${esc(p.mechanism)}</p>
                <p class="prose" style="margin:0;"><strong>مثال تطبيقي:</strong> ${esc(p.example)}</p>
              </div>
            </div>`).join('')}
        </div>
      </div>`;

    const selectPillar = (id) => {
      const p = pillars.find((x) => x.id === id) || pillars[0];
      container.querySelectorAll('[data-cia]').forEach((b) => {
        const active = b.dataset.cia === p.id;
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      container.querySelectorAll('[data-cia-panel]').forEach((pan) => {
        const active = pan.dataset.ciaPanel === p.id;
        const inner = pan.querySelector('.tab-panel-inner');
        if (active) {
          pan.removeAttribute('hidden');
          if (inner) inner.id = 'cia-detail-box';
        } else {
          pan.setAttribute('hidden', 'until-found');
          if (inner && inner.id === 'cia-detail-box') inner.removeAttribute('id');
        }
      });
    };

    container.querySelectorAll('[data-cia-panel]').forEach((pan) => {
      pan.addEventListener('beforematch', () => selectPillar(pan.dataset.ciaPanel));
    });
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cia]');
      if (btn) selectPillar(btn.dataset.cia);
    });
    wireTabKeyboard(container.querySelector('[role="tablist"]'), '[role="tab"]', (tab) => selectPillar(tab.dataset.cia));
    window.selectCiaPillar = selectPillar;
  }

  /* Page 5: Live FIPS 180-4 SHA-256 Lab with character-level hex diff */
  function mountSha256Lab(container) {
    if (!container || typeof window.sha256Hex !== 'function') return;
    container.innerHTML = `
      <div class="panel panel-teal">
        <div class="panel-head">${I('lab')} <span>محاكي دالة SHA-256 وأثر الانهيار (Avalanche Effect)</span></div>
        <div class="panel-body">
          <p class="prose" style="font-size:0.88rem;">عدّل حرفاً واحداً بين النص (أ) والنص (ب) لتشاهد باللون الأحمر الخانات المتغيّرة من أصل ٦٤ خانة ست عشرية (تُحسب البصمة محلياً داخل جهازك):</p>
          <div class="lab-grid-2">
            <div>
              <label for="sha-input-a" style="display:block;font-weight:700;margin-block-end:0.25rem;font-size:0.88rem;">النص الأصلي (أ):</label>
              <input id="sha-input-a" class="lab-input" type="text" value="درجة الطالب: 72" />
              <div id="sha-out-a" class="hash-box mono-ltr" style="margin-block-start:0.35rem;"></div>
            </div>
            <div>
              <label for="sha-input-b" style="display:block;font-weight:700;margin-block-end:0.25rem;font-size:0.88rem;">النص المعدّل (ب):</label>
              <input id="sha-input-b" class="lab-input" type="text" value="درجة الطالب: 92" />
              <div id="sha-out-b" class="hash-box mono-ltr" style="margin-block-start:0.35rem;"></div>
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
      let diffHex = 0;
      const markedB = [];
      for (let i = 0; i < hA.length; i++) {
        if (hA[i] !== hB[i]) {
          diffHex++;
          markedB.push(`<span class="hex-diff">${esc(hB[i])}</span>`);
        } else {
          markedB.push(esc(hB[i]));
        }
      }
      outB.innerHTML = markedB.join('');
      const pct = ((diffHex / hA.length) * 100).toFixed(1);
      diffEl.setAttribute('data-diff-pct', pct);
      if (hA === hB) {
        diffEl.className = 'feedback-note feedback-ok';
        diffEl.textContent = '✓ النصان متطابقان تماماً (نسبة الاختلاف: 0.0%)، البصمة سليمة.';
      } else {
        diffEl.className = 'feedback-note feedback-err';
        diffEl.textContent = `✗ تم رصد تعديل: اختلفت ${diffHex} من 64 خانة ست عشرية (${pct}%)، وهو مؤشر مباشر على تعديل النص.`;
      }
    };
    inA.addEventListener('input', update);
    inB.addEventListener('input', update);
    update();
  }

  /* Page 5: Drag-and-Drop / Tap-to-Match 5 CIA Scenarios */
  function mountCiaDragMatch(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const items = window.BOOKLET_DATA.unit1DragMatch;
    const saved = Object.assign({}, (window.BookletStorage && window.BookletStorage.loadState().dragMatch) || {});
    let selectedId = null;

    container.innerHTML = `
      <div class="panel panel-amber" data-print-compact="true">
        <div class="panel-head">${I('activity')} <span>نشاط مطابقة: تصنيف خمسة مواقف أمنية</span></div>
        <div class="panel-body">
          <p class="print-media-summary">نشاط مطابقة تفاعلي لخمسة مواقف أمنية متاح في النسخة التفاعلية عبر رمز QR أسفل الصفحة.</p>
          <p class="prose" style="font-size:0.86rem;">اسحب كل بطاقة موقف إلى الضلع المنتهك (أو انقر البطاقة ثم انقر المربع المناسب لها):</p>
          <div id="dm-pool" class="dnd-pool"></div>
          <div class="dnd-zones">
            <div class="dnd-zone" role="button" tabindex="0" data-zone="C" aria-label="تصنيف ضمن السرية C"><span class="dnd-zone-title">السرية (C)</span><div class="dnd-dropped" data-dropped="C"></div></div>
            <div class="dnd-zone" role="button" tabindex="0" data-zone="I" aria-label="تصنيف ضمن السلامة I"><span class="dnd-zone-title">السلامة (I)</span><div class="dnd-dropped" data-dropped="I"></div></div>
            <div class="dnd-zone" role="button" tabindex="0" data-zone="A" aria-label="تصنيف ضمن التوافر A"><span class="dnd-zone-title">التوافر (A)</span><div class="dnd-dropped" data-dropped="A"></div></div>
          </div>
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; margin-block-start:0.55rem;">
            <div id="dm-feedback" class="feedback-note" style="margin:0; flex:1;" aria-live="polite">ابدأ بمطابقة المواقف الخمسة.</div>
            <button type="button" class="btn btn-sm" id="dm-reset">إعادة المطابقة</button>
          </div>
        </div>
      </div>`;

    const pool = container.querySelector('#dm-pool');
    const fb = container.querySelector('#dm-feedback');

    const assign = (itemId, zone) => {
      const it = items.find((x) => x.id === itemId);
      if (!it) return;
      if (it.pillar === zone) {
        saved[itemId] = zone;
        if (window.BookletStorage) window.BookletStorage.saveState({ dragMatch: saved });
        const matchedCount = items.filter((x) => saved[x.id] === x.pillar).length;
        if (matchedCount === items.length) {
          sfx('done');
          fb.className = 'feedback-note feedback-ok';
          fb.textContent = `✓ أحسنت! أتممت مطابقة المواقف الخمسة (5/5). آخر آلية: ${it.defense}`;
        } else {
          sfx('ok');
          fb.className = 'feedback-note feedback-ok';
          fb.textContent = `✓ صحيح (${matchedCount}/5)، الآلية الوقائية: ${it.defense}`;
        }
      } else {
        sfx('err');
        fb.className = 'feedback-note feedback-err';
        fb.textContent = '✗ غير صحيح: فكّر هل الانتهاك في كشف المعلومة (C) أم تعديلها (I) أم تعطيل الوصول إليها (A)؟';
      }
      selectedId = null;
      render();
    };

    const render = () => {
      const remaining = items.filter((x) => saved[x.id] !== x.pillar);
      pool.innerHTML = remaining.length
        ? remaining.map((it) => `
            <div class="dnd-card" draggable="true" tabindex="0" role="button" data-dm-card="${it.id}" data-selected="${selectedId === it.id ? 'true' : 'false'}" aria-pressed="${selectedId === it.id ? 'true' : 'false'}">
              <span>${esc(it.text)}</span>
              <span style="font-size:0.75rem; color:var(--brand-primary); font-weight:700; flex-shrink:0;">${selectedId === it.id ? 'اختر الضلع ←' : 'اسحب / اختر'}</span>
            </div>`).join('')
        : '<div class="feedback-note feedback-ok" style="margin:0;">✓ اكتملت جميع البطاقات الخمس بنجاح!</div>';

      ['C', 'I', 'A'].forEach((z) => {
        const box = container.querySelector(`[data-dropped="${z}"]`);
        box.innerHTML = items
          .filter((x) => saved[x.id] === z)
          .map((x) => `<div class="dnd-chip">✓ ${esc(x.text.slice(0, 34))}…</div>`)
          .join('');
      });

      pool.querySelectorAll('[data-dm-card]').forEach((card) => {
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', card.dataset.dmCard);
          selectedId = card.dataset.dmCard;
        });
        card.addEventListener('click', () => {
          selectedId = selectedId === card.dataset.dmCard ? null : card.dataset.dmCard;
          render();
        });
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectedId = selectedId === card.dataset.dmCard ? null : card.dataset.dmCard;
            render();
          }
        });
      });
    };

    container.querySelectorAll('[data-zone]').forEach((zoneEl) => {
      zoneEl.addEventListener('dragover', (e) => { e.preventDefault(); zoneEl.classList.add('drag-over'); });
      zoneEl.addEventListener('dragleave', () => zoneEl.classList.remove('drag-over'));
      zoneEl.addEventListener('drop', (e) => {
        e.preventDefault();
        zoneEl.classList.remove('drag-over');
        const id = e.dataTransfer.getData('text/plain') || selectedId;
        if (id) assign(id, zoneEl.dataset.zone);
      });
      zoneEl.addEventListener('click', () => {
        if (selectedId) assign(selectedId, zoneEl.dataset.zone);
      });
      zoneEl.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && selectedId) {
          e.preventDefault();
          assign(selectedId, zoneEl.dataset.zone);
        }
      });
    });

    container.querySelector('#dm-reset').addEventListener('click', () => {
      Object.keys(saved).forEach((k) => delete saved[k]);
      selectedId = null;
      if (window.BookletStorage) window.BookletStorage.saveState({ dragMatch: {} });
      fb.className = 'feedback-note';
      fb.textContent = 'ابدأ بمطابقة المواقف الخمسة.';
      render();
    });

    render();
  }

  /* Animated SVG scene generator for Unit 1 90s visual explainer */
  function sceneSvg(kind) {
    if (kind === 'conf') {
      return `<svg viewBox="0 0 560 110" style="max-inline-size:100%;block-size:102px;" role="img" aria-label="تمثيل اختراق السرية">
        <rect x="20" y="20" width="150" height="70" rx="12" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="2"/>
        <text x="95" y="52" text-anchor="middle" fill="var(--brand-sapphire)" font-size="13" font-weight="800" font-family="inherit">ملف الدرجات</text>
        <text x="95" y="72" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-family="inherit">AES-256</text>
        <path d="M180 55 H370" stroke="var(--brand-crimson)" stroke-width="2.5" stroke-dasharray="6 5"/>
        <circle cx="275" cy="55" r="22" fill="var(--bg-tint-crimson)" stroke="var(--brand-crimson)" stroke-width="2"/>
        <text x="275" y="60" text-anchor="middle" fill="var(--brand-crimson)" font-size="13" font-weight="800" font-family="inherit">RBAC</text>
        <rect x="380" y="20" width="160" height="70" rx="12" fill="var(--bg-tint-emerald)" stroke="var(--brand-emerald)" stroke-width="2"/>
        <text x="460" y="52" text-anchor="middle" fill="var(--brand-emerald)" font-size="13" font-weight="800" font-family="inherit">مخوّل فقط ✓</text>
        <text x="460" y="72" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-family="inherit">حجب غير المصرح</text>
      </svg>`;
    }
    if (kind === 'integ') {
      return `<svg viewBox="0 0 560 110" style="max-inline-size:100%;block-size:102px;" role="img" aria-label="تمثيل كشف التلاعب ببصمة SHA-256">
        <rect x="20" y="22" width="155" height="66" rx="12" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="2"/>
        <text x="97" y="51" text-anchor="middle" fill="var(--brand-sapphire)" font-size="14" font-weight="800" font-family="inherit">درجة: 72</text>
        <text x="97" y="71" text-anchor="middle" fill="var(--brand-teal)" font-size="10.5" font-family="monospace">31cd...cb6de</text>
        <text x="205" y="60" text-anchor="middle" fill="var(--brand-crimson)" font-size="20" font-weight="800">≠</text>
        <rect x="235" y="22" width="155" height="66" rx="12" fill="var(--bg-tint-crimson)" stroke="var(--brand-crimson)" stroke-width="2"/>
        <text x="312" y="51" text-anchor="middle" fill="var(--brand-crimson)" font-size="14" font-weight="800" font-family="inherit">درجة: 92</text>
        <text x="312" y="71" text-anchor="middle" fill="var(--brand-crimson)" font-size="10.5" font-family="monospace">fc69...a448</text>
        <rect x="415" y="22" width="125" height="66" rx="12" fill="var(--bg-tint-teal)" stroke="var(--brand-teal)" stroke-width="2"/>
        <text x="477" y="51" text-anchor="middle" fill="var(--brand-teal)" font-size="12.5" font-weight="800" font-family="inherit">رصد فوري!</text>
        <text x="477" y="71" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="inherit">SHA-256</text>
      </svg>`;
    }
    if (kind === 'avail') {
      return `<svg viewBox="0 0 560 110" style="max-inline-size:100%;block-size:102px;" role="img" aria-label="تمثيل صد هجوم حجب الخدمة">
        <rect x="20" y="22" width="145" height="66" rx="12" fill="var(--bg-tint-crimson)" stroke="var(--brand-crimson)" stroke-width="2"/>
        <text x="92" y="51" text-anchor="middle" fill="var(--brand-crimson)" font-size="13" font-weight="800" font-family="inherit">طلبات DDoS</text>
        <text x="92" y="71" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="inherit">ملايين/ثانية</text>
        <text x="190" y="60" text-anchor="middle" fill="var(--brand-teal)" font-size="18" font-weight="800">→</text>
        <rect x="215" y="22" width="145" height="66" rx="12" fill="var(--bg-tint-teal)" stroke="var(--brand-teal)" stroke-width="2"/>
        <text x="287" y="51" text-anchor="middle" fill="var(--brand-teal)" font-size="12.5" font-weight="800" font-family="inherit">توزيع الأحمال</text>
        <text x="287" y="71" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="inherit">Load Balancer</text>
        <text x="385" y="60" text-anchor="middle" fill="var(--brand-emerald)" font-size="18" font-weight="800">→</text>
        <rect x="410" y="22" width="130" height="66" rx="12" fill="var(--bg-tint-emerald)" stroke="var(--brand-emerald)" stroke-width="2"/>
        <text x="475" y="51" text-anchor="middle" fill="var(--brand-emerald)" font-size="12.5" font-weight="800" font-family="inherit">خدمة متاحة ✓</text>
        <text x="475" y="71" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="inherit">Failover</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 560 110" style="max-inline-size:100%;block-size:102px;" role="img" aria-label="نظرة عامة على معمل الحاسب">
      <rect x="30" y="20" width="148" height="70" rx="12" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="2"/>
      <text x="104" y="51" text-anchor="middle" fill="var(--brand-primary)" font-size="13.5" font-weight="800" font-family="inherit">١. السرية</text>
      <text x="104" y="71" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-family="inherit">منع الاطلاع</text>
      <rect x="206" y="20" width="148" height="70" rx="12" fill="var(--bg-tint-teal)" stroke="var(--brand-teal)" stroke-width="2"/>
      <text x="280" y="51" text-anchor="middle" fill="var(--brand-teal)" font-size="13.5" font-weight="800" font-family="inherit">٢. السلامة</text>
      <text x="280" y="71" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-family="inherit">منع التعديل</text>
      <rect x="382" y="20" width="148" height="70" rx="12" fill="var(--bg-tint-emerald)" stroke="var(--brand-emerald)" stroke-width="2"/>
      <text x="456" y="51" text-anchor="middle" fill="var(--brand-emerald)" font-size="13.5" font-weight="800" font-family="inherit">٣. التوافر</text>
      <text x="456" y="71" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-family="inherit">استمرار الخدمة</text>
    </svg>`;
  }

  /* Page 5: Animated 90s Visual Theater */
  function mountUnit1Storyboard(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const steps = window.BOOKLET_DATA.unit1Storyboard;
    const savedStep = window.BookletStorage ? (window.BookletStorage.loadState().storyboardStep || 1) : 1;
    let idx = Math.max(0, Math.min(steps.length - 1, savedStep - 1));
    let timer = null;

    container.innerHTML = `
      <div class="panel" data-print-compact="true">
        <div class="panel-head">${I('video')} <span>شرح بصري متحرك لمثلث CIA</span></div>
        <div class="panel-body">
          <p class="print-media-summary">شرح بصري من أربعة مشاهد (٩٠ ثانية) يقارن بين اختراق السرية وتزوير SHA-256 وتعطيل DDoS مع قراءة صوتية اختيارية. متاح عبر رمز QR أسفل الصفحة.</p>
          <p class="prose" style="font-size:0.84rem; color:var(--text-muted); margin-block-end:0.5rem;">أربعة مشاهد متسلسلة (٩٠ ثانية) مع إمكانية القراءة الصوتية.</p>
          <div class="theater-screen">
            <div class="theater-visual" id="sb-visual"></div>
            <div id="sb-stage" aria-live="polite"></div>
            <div class="theater-timeline" id="sb-timeline">
              ${steps.map((_, i) => `<button type="button" class="timeline-seg" data-sb-jump="${i}" aria-label="المشهد ${i + 1}"></button>`).join('')}
            </div>
            <div class="theater-controls">
              <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
                <button type="button" class="btn btn-sm btn-primary" id="sb-play-btn">${I('play', 15)} تشغيل تلقائي</button>
                <button type="button" class="btn btn-sm" id="sb-prev-btn">السابق</button>
                <button type="button" class="btn btn-sm" id="sb-next-btn">التالي</button>
                <button type="button" class="btn btn-sm" id="sb-speak-btn">${I('volume', 15)} قراءة</button>
                <button type="button" class="btn btn-sm" id="sb-stop-btn" style="display:none;">${I('stop', 14)} إيقاف</button>
              </div>
              <span id="sb-counter" class="mono-ltr" style="font-size:0.84rem; font-weight:700; color:var(--brand-sapphire);"></span>
            </div>
          </div>
        </div>
      </div>`;

    const vis = container.querySelector('#sb-visual');
    const stage = container.querySelector('#sb-stage');
    const counter = container.querySelector('#sb-counter');
    const playBtn = container.querySelector('#sb-play-btn');
    const stopSpeakBtn = container.querySelector('#sb-stop-btn');

    const stopAuto = () => {
      if (timer) { clearInterval(timer); timer = null; }
      playBtn.innerHTML = `${I('play', 15)} تشغيل تلقائي`;
    };

    const render = () => {
      const s = steps[idx];
      vis.innerHTML = sceneSvg(s.sceneKind);
      stage.innerHTML = `
        <div style="display:flex; justify-content:space-between; gap:0.5rem; margin-block-end:0.25rem; font-size:0.78rem; color:var(--text-muted);">
          <span class="mono-ltr">${esc(s.visualTag)}</span>
          <span class="mono-ltr">${esc(s.duration)}</span>
        </div>
        <strong style="color:var(--brand-sapphire); font-size:0.95rem;">${esc(s.title)}</strong>
        <p class="prose" style="margin:0.25rem 0 0; font-size:0.88rem;">${esc(s.narration)}</p>`;
      counter.textContent = `${idx + 1} / ${steps.length}`;
      container.querySelector('#sb-prev-btn').disabled = idx === 0;
      container.querySelector('#sb-next-btn').disabled = idx === steps.length - 1;
      container.querySelectorAll('.timeline-seg').forEach((seg, i) => {
        seg.setAttribute('data-current', i === idx ? 'true' : 'false');
        seg.setAttribute('data-done', i < idx ? 'true' : 'false');
      });
      if (window.BookletStorage) window.BookletStorage.saveState({ storyboardStep: idx + 1 });
    };

    playBtn.addEventListener('click', () => {
      if (timer) { stopAuto(); return; }
      playBtn.innerHTML = `${I('pause', 15)} إيقاف مؤقت`;
      timer = setInterval(() => {
        if (idx < steps.length - 1) { idx++; render(); }
        else { stopAuto(); }
      }, 4000);
    });
    container.querySelector('#sb-prev-btn').addEventListener('click', () => { stopAuto(); if (idx > 0) { idx--; render(); } });
    container.querySelector('#sb-next-btn').addEventListener('click', () => { stopAuto(); if (idx < steps.length - 1) { idx++; render(); } });
    container.querySelectorAll('[data-sb-jump]').forEach((seg) => {
      seg.addEventListener('click', () => { stopAuto(); idx = Number(seg.dataset.sbJump); render(); });
    });
    container.querySelector('#sb-speak-btn').addEventListener('click', () => {
      if (!('speechSynthesis' in window)) {
        if (!stage.querySelector('.tts-warn')) {
          stage.insertAdjacentHTML('beforeend', '<p class="prose tts-warn" style="color:var(--brand-amber);font-size:0.8rem;margin:0.25rem 0 0;">متصفحك لا يدعم القراءة الصوتية المدمجة.</p>');
        }
        return;
      }
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(steps[idx].narration);
      utt.lang = 'ar-EG';
      stopSpeakBtn.style.display = 'inline-flex';
      utt.onend = () => { stopSpeakBtn.style.display = 'none'; };
      utt.onerror = () => { stopSpeakBtn.style.display = 'none'; };
      window.speechSynthesis.speak(utt);
    });
    stopSpeakBtn.addEventListener('click', () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      stopSpeakBtn.style.display = 'none';
    });
    window.addEventListener('booklet:pagechange', (e) => {
      if (e.detail && e.detail.page !== 5) {
        stopAuto();
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        stopSpeakBtn.style.display = 'none';
      }
    });
    render();
  }

  /* Page 7: Malware 7-Class Explorer (proper tablist/tabpanel + SVG sync) */
  function mountMalwareExplorer(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const list = window.BOOKLET_DATA.malwareClasses;
    container.innerHTML = `
      <div class="panel panel-teal">
        <div class="panel-head">${I('bug')} <span>مستكشف البرمجيات الخبيثة السبع</span></div>
        <div class="panel-body">
          <div class="tab-strip" role="tablist" aria-label="فئات البرمجيات الخبيثة">
            ${list.map((m, i) => `
              <button type="button" id="mw-tab-${m.id}" class="tab-chip" role="tab" data-malware="${m.id}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? '0' : '-1'}">
                ${esc(m.ar)}
              </button>`).join('')}
          </div>
          ${list.map((m, i) => `
            <div role="tabpanel" aria-labelledby="mw-tab-${m.id}" data-mw-panel="${m.id}" ${i === 0 ? '' : 'hidden="until-found"'}>
              <div class="tab-panel-inner" ${i === 0 ? 'id="malware-detail-box"' : ''}>
                <strong style="color:var(--brand-sapphire);">${esc(m.ar)} (<bdi dir="ltr">${esc(m.en)}</bdi>)</strong>
                <p class="prose" style="margin-block:0.25rem;"><strong>آلية الانتشار:</strong> ${esc(m.spread)}</p>
                <p class="prose" style="margin-block:0.18rem;"><strong>الأثر الأمني:</strong> ${esc(m.impact)}</p>
                <p class="prose" style="margin:0;"><strong>أول إجراء وقائي:</strong> ${esc(m.firstAction)}</p>
              </div>
            </div>`).join('')}
        </div>
      </div>`;

    const selectMw = (id) => {
      const m = list.find((x) => x.id === id) || list[0];
      container.querySelectorAll('[data-malware]').forEach((b) => {
        const active = b.dataset.malware === m.id;
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      container.querySelectorAll('[data-mw-panel]').forEach((pan) => {
        const active = pan.dataset.mwPanel === m.id;
        const inner = pan.querySelector('.tab-panel-inner');
        if (active) {
          pan.removeAttribute('hidden');
          if (inner) inner.id = 'malware-detail-box';
        } else {
          pan.setAttribute('hidden', 'until-found');
          if (inner && inner.id === 'malware-detail-box') inner.removeAttribute('id');
        }
      });
    };
    container.querySelectorAll('[data-mw-panel]').forEach((pan) => {
      pan.addEventListener('beforematch', () => selectMw(pan.dataset.mwPanel));
    });
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-malware]');
      if (btn) selectMw(btn.dataset.malware);
    });
    wireTabKeyboard(container.querySelector('[role="tablist"]'), '[role="tab"]', (tab) => selectMw(tab.dataset.malware));
    window.selectMalwareClass = selectMw;
  }

  /* Page 7: Animated 3-Way Virus vs Worm vs Rootkit Visual Comparator */
  function mountMalwareComparator(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const rows = window.BOOKLET_DATA.malwareCompare3;
    container.innerHTML = `
      <div class="panel" data-print-compact="true">
        <div class="panel-head">${I('diagram')} <span>مقارنة بين الفيروس والدودة ومجموعة الجذور</span></div>
        <div class="panel-body">
          <p class="print-media-summary">مقارنة تفاعلية بين الفيروس (يحتاج ملفاً مضيفاً) والدودة (تنتشر ذاتياً) ومجموعة الجذور (تختبئ في نواة النظام Kernel). متاحة عبر رمز QR.</p>
          <div class="tab-strip" role="group" aria-label="اختر للمقارنة">
            ${rows.map((r, i) => `<button type="button" class="tab-chip" data-cmp="${r.key}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(r.title)}</button>`).join('')}
          </div>
          <div id="mw-cmp-stage" class="step-card" aria-live="polite"></div>
        </div>
      </div>`;
    const stage = container.querySelector('#mw-cmp-stage');
    const render = (key) => {
      const r = rows.find((x) => x.key === key) || rows[0];
      container.querySelectorAll('[data-cmp]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cmp === r.key ? 'true' : 'false'));
      const layers = r.key === 'rootkit' ? ['التطبيقات', 'نظام التشغيل', 'النواة (Kernel) ◄ هنا يختبئ'] : (r.key === 'worm' ? ['الشبكة والثغرات ◄ انتشار ذاتي', 'نظام التشغيل', 'الملفات'] : ['التطبيقات', 'ملف تنفيذي مضيف ◄ هنا يلتصق', 'نظام التشغيل']);
      stage.innerHTML = `
        <div class="lab-grid-2" style="align-items:center;">
          <div>
            <strong style="color:var(--brand-sapphire);">${esc(r.title)}</strong>
            <p class="prose" style="margin:0.25rem 0; font-size:0.86rem;"><strong>الحاجة لمضيف:</strong> ${esc(r.hostNeed)}</p>
            <p class="prose" style="margin:0.2rem 0; font-size:0.86rem;"><strong>الانتشار:</strong> ${esc(r.spread)}</p>
            <p class="prose" style="margin:0.2rem 0 0; font-size:0.86rem;">${esc(r.summary)}</p>
          </div>
          <div style="display:flex; flex-direction:column; gap:0.35rem;">
            ${layers.map((l) => `<div style="padding:0.42rem 0.65rem; border-radius:8px; border:1px solid ${l.includes('◄') ? 'var(--brand-crimson)' : 'var(--border)'}; background:${l.includes('◄') ? 'var(--bg-tint-crimson)' : 'var(--bg-subtle)'}; color:${l.includes('◄') ? 'var(--brand-crimson)' : 'var(--text-muted)'}; font-weight:700; font-size:0.82rem;">${esc(l)}</div>`).join('')}
          </div>
        </div>`;
    };
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmp]');
      if (btn) render(btn.dataset.cmp);
    });
    render('virus');
  }

  /* Page 8: Ransomware 60s Timeline Player + Interactive 4-Step Ordering Drill */
  function mountIncidentDrill(container) {
    if (!container || !window.BOOKLET_DATA) return;
    const steps = window.BOOKLET_DATA.incidentSteps;
    const displayOrder = [steps[2], steps[0], steps[3], steps[1]];
    let nextExpected = 1;
    let simTimer = null;
    let simIdx = 0;

    container.innerHTML = `
      <div class="panel panel-crimson">
        <div class="panel-head">${I('alert')} <span>محاكي الاستجابة لحادثة فدية</span></div>
        <div class="panel-body">
          <p class="prose" style="font-size:0.88rem;">اضغط على الخطوات الأربع بالترتيب الصحيح وفق إرشادات <bdi dir="ltr">NIST</bdi> لاحتواء الإصابة وحماية أجهزة المعمل:</p>
          <div class="lab-grid-2" id="incident-grid">
            ${displayOrder.map((s) => `
              <button type="button" class="btn" data-step="${s.key}" data-order="${s.order}" style="justify-content:flex-start; text-align:start; padding:0.65rem 0.8rem;">
                ${esc(s.title)}
              </button>`).join('')}
          </div>
          <div id="incident-feedback" class="feedback-note" aria-live="polite">اختر الخطوة رقم (١) لبدء الاحتواء.</div>
          <div style="display:flex; flex-wrap:wrap; gap:0.45rem; margin-block-start:0.55rem;" data-print-hide="true">
            <button type="button" class="btn btn-sm btn-primary" id="incident-sim-btn">${I('play', 14)} عرض تسلسل ٦٠ ثانية</button>
            <button type="button" class="btn btn-sm" id="incident-reset">إعادة المحاولة</button>
          </div>
        </div>
      </div>`;

    const fb = container.querySelector('#incident-feedback');
    const simBtn = container.querySelector('#incident-sim-btn');
    const stopSim = () => {
      if (simTimer) { clearInterval(simTimer); simTimer = null; }
      simBtn.innerHTML = `${I('play', 14)} عرض تسلسل ٦٠ ثانية`;
    };
    const reset = () => {
      stopSim();
      nextExpected = 1;
      container.querySelectorAll('[data-step]').forEach((b) => {
        b.disabled = false;
        b.classList.remove('btn-emerald');
      });
      fb.className = 'feedback-note';
      fb.textContent = 'اختر الخطوة رقم (١) لبدء الاحتواء.';
    };

    simBtn.addEventListener('click', () => {
      if (simTimer) { stopSim(); return; }
      simIdx = 0;
      simBtn.innerHTML = `${I('pause', 14)} إيقاف العرض`;
      const show = () => {
        const s = steps[simIdx];
        fb.className = 'feedback-note feedback-ok';
        fb.textContent = `(${s.duration}) خطوة ${s.order}: ${s.title}. ${s.detail}`;
      };
      show();
      simTimer = setInterval(() => {
        simIdx++;
        if (simIdx >= steps.length) stopSim();
        else show();
      }, 2800);
    });
    window.addEventListener('booklet:pagechange', (e) => {
      if (e.detail && e.detail.page !== 8) stopSim();
    });

    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-step]');
      if (!btn || btn.disabled) return;
      stopSim();
      const ord = Number(btn.dataset.order);
      const stepObj = steps.find((s) => s.order === ord);
      if (ord === nextExpected) {
        btn.disabled = true;
        btn.classList.add('btn-emerald');
        nextExpected++;
        if (nextExpected > steps.length) {
          sfx('done');
          fb.className = 'feedback-note feedback-ok';
          fb.textContent = '✓ اكتمل البروتوكول بنجاح وفق التسلسل القياسي (عزل ← توثيق وعدم دفع ← فحص آمن ← استعادة وتغيير أسرار).';
          if (window.BookletStorage) window.BookletStorage.saveState({ incidentDone: true });
        } else {
          sfx('ok');
          fb.className = 'feedback-note feedback-ok';
          fb.textContent = `✓ خطوة ${ord} صحيحة: ${stepObj.detail} الآن اختر الخطوة (${nextExpected}).`;
        }
      } else {
        sfx('err');
        fb.className = 'feedback-note feedback-err';
        fb.textContent = `✗ ترتيب خطأ: ${stepObj.wrongHint}`;
      }
    });
    container.querySelector('#incident-reset').addEventListener('click', reset);
  }

  window.BookletLabsU1U2 = {
    mountPreDiagnostic,
    mountCiaExplorer,
    mountSha256Lab,
    mountCiaDragMatch,
    mountUnit1Storyboard,
    mountMalwareExplorer,
    mountMalwareComparator,
    mountIncidentDrill,
  };
})();
