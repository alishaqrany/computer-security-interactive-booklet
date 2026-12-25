/* 4 Distinct Visual Arcade / Simulation Educational Games (Offline HTML5, zero CDNs) */
(function () {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  const AR_NUM = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const I = (name, sz) => (window.BookletIcons ? window.BookletIcons.icon(name, sz) : '');
  const sfx = (kind) => {
    if (!window.BookletSound) return;
    if (kind === 'ok') window.BookletSound.playCorrect();
    else if (kind === 'err') window.BookletSound.playWrong();
    else if (kind === 'done') window.BookletSound.playComplete();
  };
  const REDUCED_MOTION = () =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const GAME_META = {
    cia: { medalTitle: 'حارس مثلث الحماية', page: 5 },
    malware: { medalTitle: 'قائد الاستجابة للحوادث', page: 8 },
    phishing: { medalTitle: 'صائد الهندسة الاجتماعية', page: 10 },
    firewall: { medalTitle: 'مهندس الحماية العملية', page: 11 },
  };

  function getSavedGame(key) {
    if (!window.BookletStorage) return { best: 0, medal: false };
    const st = window.BookletStorage.loadState();
    return (st.games && st.games[key]) || { best: 0, medal: false };
  }

  function persistGame(key, score, total) {
    if (!window.BookletStorage) return;
    const st = window.BookletStorage.loadState();
    const games = Object.assign({}, st.games || {});
    const prev = games[key] || { best: 0, medal: false };
    const best = Math.max(prev.best || 0, score);
    const medal = Boolean(prev.medal || score >= 4);
    games[key] = { score, total, best, medal };
    window.BookletStorage.saveState({ games });
    window.dispatchEvent(new CustomEvent('booklet:gamestate', { detail: { games } }));
  }

  function heartsHtml(lives, maxLives) {
    let out = '';
    for (let i = 0; i < maxLives; i++) {
      out += `<span class="game-heart ${i < lives ? 'is-full' : 'is-lost'}" aria-hidden="true">${I('heart', 14)}</span>`;
    }
    return out;
  }

  function arcadeStartCard(key, iconName, title, desc, controlHint) {
    const saved = getSavedGame(key);
    const statusLine = saved.medal
      ? `الوسام مكتسب (أفضل نتيجة: ${AR_NUM(saved.best)}/٦)`
      : saved.best > 0
        ? `أفضل نتيجة: ${AR_NUM(saved.best)}/٦`
        : 'احرز ٤ من ٦ لفتح الوسام';
    return `
      <div class="arcade-start">
        <div class="arcade-start-icon">${I(iconName, 30)}</div>
        <h4 class="arcade-start-title">${esc(title)}</h4>
        <p class="arcade-start-desc">${esc(desc)}</p>
        <div class="arcade-start-meta">
          <span>${esc(controlHint)}</span>
          <span class="arcade-best">${esc(statusLine)}</span>
        </div>
        <button type="button" class="btn btn-primary arcade-play-btn" data-game-start="${key}">
          ${I('play', 16)} <span>ابدأ اللعب</span>
        </button>
      </div>`;
  }

  function arcadeEndCard(key, score, total, points) {
    const won = score >= 4;
    persistGame(key, score, total);
    sfx(won ? 'done' : 'err');
    return `
      <div class="game-finish ${won ? 'is-win' : 'is-retry'}">
        <div class="game-finish-icon">${I(won ? 'trophy' : 'shield', 28)}</div>
        <h4>${won ? `حصلت على وسام «${esc(GAME_META[key].medalTitle)}»` : 'أعد الجولة لفتح الوسام'}</h4>
        <p class="prose" style="margin:0.28rem 0 0.75rem; font-size:0.88rem;">
          صددت <strong>${AR_NUM(score)} من ${AR_NUM(total)}</strong> بنجاح
          ${points ? `(${AR_NUM(points)} نقطة)` : ''}
        </p>
        <button type="button" class="btn btn-primary btn-sm" data-game-restart="${key}">${I('play', 14)} <span>العب مجدداً</span></button>
      </div>`;
  }

  /* =========================================================================
     GAME 1 (Page 5): «درع الكنترول» — Real-Time Animated Lane Shield Catcher
     ========================================================================= */
  function mountCiaDefenderGame(container) {
    if (!container) return;
    const threats = [
      { id: 1, label: 'تسريب ملف الدرجات', sub: 'مجلد مشترك بلا كلمة مرور', answer: 'C', lane: 0, explain: 'حماية السرية بـ AES / RBAC.' },
      { id: 2, label: 'تعديل درجة أثناء النقل', sub: 'عبث بقيم الملف الرقمي', answer: 'I', lane: 1, explain: 'كشف التعديل ببصمة SHA-256.' },
      { id: 3, label: 'طوفان طلبات DDoS', sub: 'تعطيل بوابة الامتحانات', answer: 'A', lane: 2, explain: 'حماية التوافر بتوزيع الأحمال.' },
      { id: 4, label: 'تغيير رقم حساب الفاتورة', sub: 'تزوير محتوى PDF', answer: 'I', lane: 1, explain: 'التحقق بالبصمة والتوقيع الرقمي.' },
      { id: 5, label: 'تجسس على جلسة مفتوحة', sub: 'قراءة محادثات خاصة', answer: 'C', lane: 0, explain: 'قفل الجلسة وتشفير القرص.' },
      { id: 6, label: 'تعطل خادم المكتبة', sub: 'انعدام الخادم البديل', answer: 'A', lane: 2, explain: 'تكرار RAID والتحويل Failover.' },
    ];

    container.innerHTML = `
      <div class="panel panel-game arcade-panel" data-print-compact="true" id="game-cia-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I('shield', 17)} <span>لعبة درع الكنترول: صدّ الهجمات الحية</span></span>
          <div class="game-hud" id="game-cia-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">لعبة درع الكنترول (صد ٦ هجمات حية بأدرع مثلث CIA) متاحة في النسخة التفاعلية عبر رمز QR أسفل الصفحة.</p>
          <div id="game-cia-stage"></div>
        </div>
      </div>`;

    const hudEl = container.querySelector('#game-cia-hud');
    const stageEl = container.querySelector('#game-cia-stage');
    let rafId = null;
    let state = null;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const updateHud = () => {
      if (!state) { hudEl.innerHTML = ''; return; }
      hudEl.innerHTML = `
        <span class="game-stat" data-game-score="cia">${AR_NUM(state.score)}/${AR_NUM(threats.length)}</span>
        <span class="game-pts">${AR_NUM(state.points)} ن</span>
        ${state.streak >= 2 ? `<span class="game-streak">×${AR_NUM(state.streak)}</span>` : ''}
        <span class="game-hearts">${heartsHtml(state.lives, 3)}</span>`;
    };

    const renderStart = () => {
      stopLoop();
      state = null;
      updateHud();
      stageEl.innerHTML = arcadeStartCard(
        'cia',
        'shield',
        'درع الكنترول: صدّ الهجمات الحية',
        'تهبط ٦ هجمات نحو خادم الجامعة؛ اضغط الدرع المناسب (السرية / السلامة / التوافر) أو المفاتيح 1، 2، 3 لإطلاق شعاع الصد قبل الارتطام.',
        'تحكم: نقر الدرع أو مفاتيح 1 / 2 / 3'
      );
      stageEl.querySelector('[data-game-start="cia"]').addEventListener('click', startGame);
    };

    const renderArena = () => {
      stageEl.innerHTML = `
        <div class="cia-arena" id="cia-arena" tabindex="0" aria-label="ساحة صد الهجمات">
          <div class="cia-lanes-bg">
            <div class="cia-lane-line"></div>
            <div class="cia-lane-line"></div>
            <div class="cia-lane-line"></div>
          </div>
          <div class="cia-pod" id="cia-pod" style="top: 8px;">
            <span class="cia-pod-title" id="cia-pod-title"></span>
            <small class="cia-pod-sub" id="cia-pod-sub"></small>
          </div>
          <div class="cia-beam" id="cia-beam" aria-hidden="true"></div>
          <div class="cia-burst" id="cia-burst" aria-hidden="true"></div>
          <div class="cia-server-core">${I('cloud', 18)} <span>خادم الكنترول الجامعي</span></div>
        </div>
        <div class="cia-shields" data-game-opts="cia">
          <button type="button" class="cia-shield-btn is-c" data-lane="C" data-opt-val="C">${I('lock', 16)} <strong>١. السرية (C)</strong><small>AES / RBAC</small></button>
          <button type="button" class="cia-shield-btn is-i" data-lane="I" data-opt-val="I">${I('fingerprint', 16)} <strong>٢. السلامة (I)</strong><small>SHA-256</small></button>
          <button type="button" class="cia-shield-btn is-a" data-lane="A" data-opt-val="A">${I('network', 16)} <strong>٣. التوافر (A)</strong><small>صد DDoS</small></button>
        </div>
        <div class="feedback-note game-fb" id="game-cia-fb" aria-live="polite" style="display:none;"></div>`;

      const arena = stageEl.querySelector('#cia-arena');
      const pod = stageEl.querySelector('#cia-pod');
      const podTitle = stageEl.querySelector('#cia-pod-title');
      const podSub = stageEl.querySelector('#cia-pod-sub');
      const beam = stageEl.querySelector('#cia-beam');
      const burst = stageEl.querySelector('#cia-burst');
      const fb = stageEl.querySelector('#game-cia-fb');

      const launchPod = () => {
        if (state.idx >= threats.length || state.lives <= 0) {
          stopLoop();
          stageEl.innerHTML = arcadeEndCard('cia', state.score, threats.length, state.points);
          updateHud();
          stageEl.querySelector('[data-game-restart="cia"]').addEventListener('click', startGame);
          return;
        }
        state.locked = false;
        state.y = 8;
        state.lastTs = performance.now();
        const t = threats[state.idx];
        podTitle.textContent = t.label;
        podSub.textContent = t.sub;
        pod.style.top = '8px';
        pod.style.display = 'flex';
        pod.classList.remove('is-hit', 'is-shatter');
        // Lane x-position (0 right, 1 center, 2 left in RTL)
        const xPct = [80, 50, 20][t.lane];
        pod.style.left = `${xPct}%`;

        const dropDuration = REDUCED_MOTION() ? 60000 : 12000;
        const speedPxPerMs = 178 / dropDuration;

        const tick = (now) => {
          if (!state || state.locked) return;
          const dt = Math.min(80, now - state.lastTs);
          state.lastTs = now;
          state.y += dt * speedPxPerMs;
          pod.style.top = `${state.y}px`;
          if (state.y >= 186) {
            resolveShot(null);
            return;
          }
          rafId = requestAnimationFrame(tick);
        };
        stopLoop();
        rafId = requestAnimationFrame(tick);
      };

      const resolveShot = (pickedLane) => {
        if (!state || state.locked) return;
        state.locked = true;
        stopLoop();
        const t = threats[state.idx];
        const ok = pickedLane === t.answer;
        const xPct = [80, 50, 20][t.lane];

        if (pickedLane) {
          beam.style.left = `${xPct}%`;
          beam.className = `cia-beam ${ok ? 'is-ok' : 'is-bad'} is-fire`;
        }
        burst.style.left = `${xPct}%`;
        burst.style.top = `${Math.min(182, state.y + 18)}px`;
        burst.className = `cia-burst ${ok ? 'is-ok' : 'is-bad'} is-pop`;

        if (ok) {
          state.score++;
          state.streak++;
          state.points += 100 * Math.min(3, state.streak);
          pod.classList.add('is-shatter');
          sfx('ok');
          fb.className = 'feedback-note game-fb feedback-ok';
          fb.textContent = `✓ تم الصد (+${100 * Math.min(3, state.streak)}): ${t.explain}`;
        } else {
          state.lives = Math.max(0, state.lives - 1);
          state.streak = 0;
          arena.classList.add('is-shake');
          setTimeout(() => arena.classList.remove('is-shake'), 320);
          sfx('err');
          fb.className = 'feedback-note game-fb feedback-err';
          fb.textContent = pickedLane ? `✗ درع غير مناسب: ${t.explain}` : `✗ اصطدم الهجوم بالخادم: ${t.explain}`;
        }
        fb.style.display = 'block';
        updateHud();

        setTimeout(() => {
          beam.className = 'cia-beam';
          burst.className = 'cia-burst';
          if (!state) return;
          state.idx++;
          launchPod();
        }, 1250);
      };

      stageEl.querySelectorAll('[data-lane]').forEach((btn) => {
        btn.addEventListener('click', () => resolveShot(btn.dataset.lane));
      });
      arena.addEventListener('keydown', (e) => {
        if (e.key === '1') resolveShot('C');
        else if (e.key === '2') resolveShot('I');
        else if (e.key === '3') resolveShot('A');
      });
      launchPod();
    };

    const startGame = () => {
      state = { idx: 0, score: 0, points: 0, lives: 3, streak: 0, locked: false, y: 8, lastTs: 0 };
      updateHud();
      renderArena();
    };

    renderStart();
  }

  /* =========================================================================
     GAME 2 (Page 8): «غرفة الطوارئ» — Interactive 3×3 Lab Infection Containment
     ========================================================================= */
  function mountMalwareRadarGame(container) {
    if (!container) return;
    const incidents = [
      { pc: 4, tag: 'فدية: تشفير ملفات!', desc: 'تتغير امتدادات الملفات داخل المجلد المشترك.', tool: 'isolate', explain: 'الأولوية لعزل الجهاز عن الشبكة لمنع تشفير باقي المعمل.' },
      { pc: 1, tag: 'دودة: إغراق الشبكة!', desc: 'تتكاثر ذاتياً عبر منافذ الشبكة دون نقر.', tool: 'isolate', explain: 'افصل الشبكة المحلية فوراً لإيقاف انتشار الدودة.' },
      { pc: 6, tag: 'فيروس: ملف تنفيذي', desc: 'أصاب برنامجاً محلياً فقط دون انتشار شبكي.', tool: 'scan', explain: 'يُفحص ويُزال بمكافح محدّث في الوضع الآمن.' },
      { pc: 2, tag: 'تجسس: مسجّل مفاتيح', desc: 'يراقب ضغطات المفاتيح بصمت بالخلفية.', tool: 'scan', explain: 'الفحص العميق وتغيير كلمات المرور من جهاز سليم.' },
      { pc: 8, tag: 'جذور: تخفٍ بالنواة!', desc: 'Rootkit يعطّل أدوات الفحص التقليدية.', tool: 'wipe', explain: 'يتطلب فحصاً من بيئة إقلاع نظيفة أو إعادة تهيئة النظام.' },
      { pc: 0, tag: 'طروادة: باب خلفي!', desc: 'تسلل عبر أداة مجانية وفتح تحكماً عن بُعد.', tool: 'wipe', explain: 'إزالة الأداة المشبوهة والتطهير العميق وتدوير الأسرار.' },
    ];
    const tools = [
      { key: 'isolate', label: 'عزل الشبكة', sub: 'للفدية والديدان', icon: 'network' },
      { key: 'scan', label: 'فحص آمن', sub: 'للفيروس والتجسس', icon: 'radar' },
      { key: 'wipe', label: 'تهيئة نظيفة', sub: 'للجذور وطروادة', icon: 'shield' },
    ];

    container.innerHTML = `
      <div class="panel panel-game arcade-panel" data-print-compact="true" id="game-radar-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I('radar', 17)} <span>غرفة الطوارئ: احتواء عدوى المعمل</span></span>
          <div class="game-hud" id="game-radar-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">لعبة غرفة الطوارئ (احتواء ٦ إصابات برمجية على شبكة معمل ٣×٣) متاحة في النسخة التفاعلية عبر رمز QR.</p>
          <div id="game-radar-stage"></div>
        </div>
      </div>`;

    const hudEl = container.querySelector('#game-radar-hud');
    const stageEl = container.querySelector('#game-radar-stage');
    let state = null;

    const updateHud = () => {
      if (!state) { hudEl.innerHTML = ''; return; }
      hudEl.innerHTML = `
        <span class="game-stat" data-game-score="malware">${AR_NUM(state.score)}/${AR_NUM(incidents.length)}</span>
        <span class="game-pts">العدوى ${AR_NUM(state.infection)}%</span>
        <span class="game-hearts">${heartsHtml(state.lives, 3)}</span>`;
    };

    const renderStart = () => {
      state = null;
      updateHud();
      stageEl.innerHTML = arcadeStartCard(
        'malware',
        'radar',
        'غرفة الطوارئ: احتواء عدوى المعمل',
        'تضيء أجهزة معمل الكلية (٣×٣) بأعراض إصابة متتالية؛ اختر أداة الاستجابة الصحيحة من الحزام السفلي لإخماد العدوى قبل وصولها إلى ١٠٠٪.',
        'تحكم: انقر الأداة ثم الجهاز المصاب (أو الأداة مباشرة)'
      );
      stageEl.querySelector('[data-game-start="malware"]').addEventListener('click', startGame);
    };

    const renderBoard = () => {
      if (state.idx >= incidents.length || state.lives <= 0 || state.infection >= 100) {
        stageEl.innerHTML = arcadeEndCard('malware', state.score, incidents.length, state.score * 120);
        updateHud();
        stageEl.querySelector('[data-game-restart="malware"]').addEventListener('click', startGame);
        return;
      }
      const inc = incidents[state.idx];
      const nodesHtml = Array.from({ length: 9 }, (_, i) => {
        const isInfected = i === inc.pc;
        const isCured = state.cured.includes(i);
        const cls = isInfected ? 'is-infected' : isCured ? 'is-cured' : '';
        return `
          <button type="button" class="lab-pc-node ${cls}" data-pc="${i}" aria-label="جهاز معمل ${AR_NUM(i + 1)}">
            ${I(isInfected ? 'alert' : isCured ? 'shield' : 'bookSingle', 18)}
            <strong>PC-${AR_NUM(i + 1)}</strong>
            <small>${isInfected ? esc(inc.tag) : isCured ? 'مؤمّن ✓' : 'مستقر'}</small>
          </button>`;
      }).join('');

      stageEl.innerHTML = `
        <div class="lab-alert-bar">
          <span><strong>بلاغ #${AR_NUM(state.idx + 1)} (PC-${AR_NUM(inc.pc + 1)}):</strong> ${esc(inc.desc)}</span>
          <div class="infection-track"><div class="infection-fill" style="inline-size:${state.infection}%;"></div></div>
        </div>
        <div class="lab-grid-3x3">${nodesHtml}</div>
        <div class="toolbelt-row" data-game-opts="malware">
          ${tools.map((t) => `
            <button type="button" class="toolbelt-btn" data-tool="${t.key}" data-opt-val="${t.key}">
              ${I(t.icon, 16)} <strong>${esc(t.label)}</strong><small>${esc(t.sub)}</small>
            </button>`).join('')}
        </div>
        <div class="feedback-note game-fb" id="game-radar-fb" aria-live="polite" style="display:none;"></div>`;

      const fb = stageEl.querySelector('#game-radar-fb');
      const applyTool = (toolKey) => {
        if (state.locked) return;
        state.locked = true;
        const ok = toolKey === inc.tool;
        stageEl.querySelectorAll('[data-tool]').forEach((b) => {
          b.disabled = true;
          if (b.dataset.tool === inc.tool) b.classList.add('is-win');
          else if (b.dataset.tool === toolKey && !ok) b.classList.add('is-bad');
        });
        if (ok) {
          state.score++;
          state.cured.push(inc.pc);
          state.infection = Math.max(0, state.infection - 10);
          sfx('ok');
          fb.className = 'feedback-note game-fb feedback-ok';
          fb.textContent = `✓ تم احتواء PC-${AR_NUM(inc.pc + 1)}: ${inc.explain}`;
        } else {
          state.lives = Math.max(0, state.lives - 1);
          state.infection = Math.min(100, state.infection + 25);
          sfx('err');
          fb.className = 'feedback-note game-fb feedback-err';
          fb.textContent = `✗ أداة غير مناسبة: ${inc.explain}`;
        }
        fb.style.display = 'block';
        updateHud();
        setTimeout(() => {
          if (!state) return;
          state.idx++;
          state.locked = false;
          renderBoard();
        }, 1250);
      };

      stageEl.querySelectorAll('[data-tool]').forEach((b) => {
        b.addEventListener('click', () => applyTool(b.dataset.tool));
      });
    };

    const startGame = () => {
      state = { idx: 0, score: 0, lives: 3, infection: 20, cured: [], locked: false };
      updateHud();
      renderBoard();
    };

    renderStart();
  }

  /* =========================================================================
     GAME 3 (Page 10): «صائد التصيد» — Tactile Swipe & Ink-Stamp Inspection Desk
     ========================================================================= */
  function mountPhishingHunterGame(container) {
    if (!container) return;
    const cards = [
      { kind: 'بريد إلكتروني', from: 'admin@minia-edu-alert.xyz', msg: '«عزيزي الطالب، سيُحذف حسابك خلال ساعتين! أدخل كلمة المرور هنا.»', clue: 'النطاق الحقيقي .xyz وليس minia.edu.eg مع ضغط زمني.', answer: 'phish' },
      { kind: 'بريد رسمي', from: 'no-reply@minia.edu.eg', msg: '«مرحباً علي، تم نشر جدول امتحانات الفصل على البوابة الرسمية. لا يلزم الرد.»', clue: 'نطاق رسمي، مخاطبة بالاسم، ولا طلب لأسرار أو روابط غريبة.', answer: 'safe' },
      { kind: 'رسالة SMS', from: 'رسالة قصيرة غير معروفة', msg: '«ربحت جائزة كبرى! اضغط bit.ly/win-now وأدخل رقم بطاقتك البنكية.»', clue: 'تصيد نصي (Smishing): رابط مختصر مع إغراء وطلب بطاقة.', answer: 'phish' },
      { kind: 'مكالمة هاتفية', from: 'رقم ينتحل الدعم الفني', msg: '«أرسلنا لك رمزاً من ٦ أرقام، اقرأه لي حالاً لإيقاف اختراق حسابك.»', clue: 'تصيد صوتي (Vishing): لا تطلب الجهات الرسمية رمز OTP أبداً.', answer: 'phish' },
      { kind: 'بريد المكتبة', from: 'library@minia.edu.eg', msg: '«تذكير بموعد إعادة الكتاب المستعار يوم الخميس بمقر المكتبة.»', clue: 'رسالة طبيعية بدون تهديد أو روابط خارجية أو طلب بيانات.', answer: 'safe' },
      { kind: 'بريد إلكتروني', from: 'security@paypa1-support.net', msg: '«حسابك موقوف مؤقتاً، نزّل المرفق لتأكيد هويتك.»', clue: 'هجوم Homograph واضح (رقم 1 مكان حرف l في paypa1).', answer: 'phish' },
    ];

    container.innerHTML = `
      <div class="panel panel-game arcade-panel" data-print-compact="true" id="game-phish-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I('hook', 17)} <span>صائد التصيد: طاولة الفحص والختم</span></span>
          <div class="game-hud" id="game-phish-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">لعبة صائد التصيد (طاولة فحص وختم ٦ رسائل واقعية) متاحة في النسخة التفاعلية عبر رمز QR.</p>
          <div id="game-phish-stage"></div>
        </div>
      </div>`;

    const hudEl = container.querySelector('#game-phish-hud');
    const stageEl = container.querySelector('#game-phish-stage');
    let state = null;
    let timerId = null;

    const clearTimer = () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
    };

    const updateHud = () => {
      if (!state) { hudEl.innerHTML = ''; return; }
      hudEl.innerHTML = `
        <span class="game-stat" data-game-score="phishing">${AR_NUM(state.score)}/${AR_NUM(cards.length)}</span>
        <span class="game-hearts">${heartsHtml(state.lives, 3)}</span>`;
    };

    const renderStart = () => {
      clearTimer();
      state = null;
      updateHud();
      stageEl.innerHTML = arcadeStartCard(
        'phishing',
        'hook',
        'صائد التصيد: طاولة الفحص والختم',
        'افحص ٦ بطاقات بريد ورسائل ومكالمات، واستخدم عدسة التلميح عند الحاجة ثم اسحب البطاقة أو اضغط الختم: «آمن» أو «تصيد».',
        'تحكم: اسحب البطاقة يميناً/يساراً أو اضغط الختم'
      );
      stageEl.querySelector('[data-game-start="phishing"]').addEventListener('click', startGame);
    };

    const renderDesk = () => {
      clearTimer();
      if (state.idx >= cards.length || state.lives <= 0) {
        stageEl.innerHTML = arcadeEndCard('phishing', state.score, cards.length, state.score * 100);
        updateHud();
        stageEl.querySelector('[data-game-restart="phishing"]').addEventListener('click', startGame);
        return;
      }
      const c = cards[state.idx];
      let timeLeft = 15;
      stageEl.innerHTML = `
        <div class="desk-top">
          <span>البطاقة ${AR_NUM(state.idx + 1)} من ${AR_NUM(cards.length)}</span>
          <div class="desk-timer"><div class="desk-timer-fill" id="desk-timer-fill" style="inline-size:100%;"></div></div>
          <span id="desk-sec" class="game-pts">${AR_NUM(timeLeft)} ث</span>
        </div>
        <div class="desk-surface">
          <div class="swipe-card" id="swipe-card">
            <div class="swipe-card-head">
              <span class="swipe-kind">${esc(c.kind)}</span>
              <span class="mono-ltr swipe-from">${esc(c.from)}</span>
            </div>
            <p class="swipe-msg">${esc(c.msg)}</p>
            <button type="button" class="btn btn-sm desk-clue-btn" id="desk-clue-btn">${I('lab', 14)} <span>تكبير الدليل</span></button>
            <div class="desk-clue-box" id="desk-clue-box" hidden>${esc(c.clue)}</div>
            <div class="stamp-seal" id="stamp-seal" aria-hidden="true"></div>
          </div>
        </div>
        <div class="stamp-actions" data-game-opts="phishing">
          <button type="button" class="stamp-btn is-safe" data-opt-val="safe">${I('check', 17)} <span>ختم: آمن وموثوق</span></button>
          <button type="button" class="stamp-btn is-phish" data-opt-val="phish">${I('alert', 17)} <span>ختم: تصيد احتيالي</span></button>
        </div>
        <div class="feedback-note game-fb" id="game-phish-fb" aria-live="polite" style="display:none;"></div>`;

      const cardEl = stageEl.querySelector('#swipe-card');
      const sealEl = stageEl.querySelector('#stamp-seal');
      const fb = stageEl.querySelector('#game-phish-fb');
      const timerFill = stageEl.querySelector('#desk-timer-fill');
      const secEl = stageEl.querySelector('#desk-sec');

      stageEl.querySelector('#desk-clue-btn').addEventListener('click', () => {
        const box = stageEl.querySelector('#desk-clue-box');
        box.hidden = !box.hidden;
      });

      const stampCard = (choice) => {
        if (state.locked) return;
        state.locked = true;
        clearTimer();
        const ok = choice === c.answer;
        sealEl.textContent = choice === 'phish' ? 'تصيد ✗' : 'آمن ✓';
        sealEl.className = `stamp-seal is-stamped ${choice === 'phish' ? 'is-phish' : 'is-safe'}`;
        cardEl.classList.add(choice === 'phish' ? 'is-fly-left' : 'is-fly-right');
        stageEl.querySelectorAll('.stamp-btn').forEach((b) => { b.disabled = true; });
        if (ok) {
          state.score++;
          sfx('ok');
          fb.className = 'feedback-note game-fb feedback-ok';
          fb.textContent = `✓ حكم دقيق: ${c.clue}`;
        } else {
          state.lives = Math.max(0, state.lives - 1);
          sfx('err');
          fb.className = 'feedback-note game-fb feedback-err';
          fb.textContent = choice ? `✗ فاتتك العلامة: ${c.clue}` : `✗ انتهى الوقت: ${c.clue}`;
        }
        fb.style.display = 'block';
        updateHud();
        setTimeout(() => {
          if (!state) return;
          state.idx++;
          state.locked = false;
          renderDesk();
        }, 1250);
      };

      // Drag/swipe support directly on card
      let startX = null;
      cardEl.addEventListener('pointerdown', (e) => {
        if (state.locked || e.target.closest('button')) return;
        startX = e.clientX;
        cardEl.setPointerCapture(e.pointerId);
      });
      cardEl.addEventListener('pointermove', (e) => {
        if (startX === null || state.locked) return;
        const dx = e.clientX - startX;
        cardEl.style.transform = `translateX(${dx}px) rotate(${dx * 0.04}deg)`;
        cardEl.classList.toggle('is-tilt-safe', dx > 45);
        cardEl.classList.toggle('is-tilt-phish', dx < -45);
      });
      cardEl.addEventListener('pointerup', (e) => {
        if (startX === null) return;
        const dx = e.clientX - startX;
        startX = null;
        if (dx > 75) stampCard('safe');
        else if (dx < -75) stampCard('phish');
        else {
          cardEl.style.transform = '';
          cardEl.classList.remove('is-tilt-safe', 'is-tilt-phish');
        }
      });

      stageEl.querySelectorAll('.stamp-btn').forEach((b) => {
        b.addEventListener('click', () => stampCard(b.dataset.optVal));
      });

      if (!REDUCED_MOTION()) {
        timerId = setInterval(() => {
          timeLeft--;
          if (secEl) secEl.textContent = `${AR_NUM(Math.max(0, timeLeft))} ث`;
          if (timerFill) timerFill.style.inlineSize = `${Math.max(0, (timeLeft / 15) * 100)}%`;
          if (timeLeft <= 0) stampCard(null);
        }, 1000);
      }
    };

    const startGame = () => {
      state = { idx: 0, score: 0, lives: 3, locked: false };
      updateHud();
      renderDesk();
    };

    renderStart();
  }

  /* =========================================================================
     GAME 4 (Page 11): «بوابة الجدار الناري» — Live Packet Highway & Gate Switcher
     ========================================================================= */
  function mountFirewallGuardGame(container) {
    if (!container) return;
    const packets = [
      { label: 'HTTPS :443', sub: 'بوابة الجامعة + TOTP', answer: 'allow', explain: 'قناة مشفرة موثقة؛ يسمح بالمرور.' },
      { label: 'RDP :3389', sub: 'دخول خارجي مجهول', answer: 'fw', explain: 'تصفية المنافذ من اختصاص جدار الحماية (Firewall).' },
      { label: 'setup_free.exe', sub: 'تشفير صامت من فلاش', answer: 'edr', explain: 'رصد سلوك الملف وعزله على الجهاز مهمة أنظمة EDR.' },
      { label: 'SMB :445', sub: 'فحص ديدان خارجي', answer: 'fw', explain: 'يحجب Firewall المنفذ 445 خارجياً لصد الديدان.' },
      { label: 'Keylogger.dll', sub: 'يسجل ضغطات المفاتيح', answer: 'edr', explain: 'إيقاف برامج التجسس في الذاكرة مهمة EDR.' },
      { label: 'VPN Tunnel', sub: 'رفع مشروع التخرج مشفّراً', answer: 'allow', explain: 'اتصال آمن ومشفر؛ يسمح بالمرور.' },
    ];

    container.innerHTML = `
      <div class="panel panel-game arcade-panel" data-print-compact="true" id="game-fw-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I('network', 17)} <span>بوابة الجدار الناري: فرز الحزم الحية</span></span>
          <div class="game-hud" id="game-fw-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">لعبة بوابة الجدار الناري (فرز ٦ حزم شبكة وطرفية) متاحة في النسخة التفاعلية عبر رمز QR.</p>
          <div id="game-fw-stage"></div>
        </div>
      </div>`;

    const hudEl = container.querySelector('#game-fw-hud');
    const stageEl = container.querySelector('#game-fw-stage');
    let state = null;

    const updateHud = () => {
      if (!state) { hudEl.innerHTML = ''; return; }
      hudEl.innerHTML = `
        <span class="game-stat" data-game-score="firewall">${AR_NUM(state.score)}/${AR_NUM(packets.length)}</span>
        <span class="game-hearts">${heartsHtml(state.lives, 3)}</span>`;
    };

    const renderStart = () => {
      state = null;
      updateHud();
      stageEl.innerHTML = arcadeStartCard(
        'firewall',
        'network',
        'بوابة الجدار الناري: فرز الحزم الحية',
        'تعبر ٦ حزم وأحداث الطريق السريع نحو حاسوبك؛ حرّك مفتاح البوابة: سماح آمن، حجب جدار الحماية (Firewall)، أو عزل الجهاز (EDR).',
        'تحكم: نقر ذراع البوابة المناسب لكل حزمة'
      );
      stageEl.querySelector('[data-game-start="firewall"]').addEventListener('click', startGame);
    };

    const renderHighway = () => {
      if (state.idx >= packets.length || state.lives <= 0) {
        stageEl.innerHTML = arcadeEndCard('firewall', state.score, packets.length, state.score * 100);
        updateHud();
        stageEl.querySelector('[data-game-restart="firewall"]').addEventListener('click', startGame);
        return;
      }
      const pk = packets[state.idx];
      stageEl.innerHTML = `
        <div class="fw-highway">
          <div class="fw-endpoint">${I('cloud', 22)}<span>الإنترنت</span></div>
          <div class="fw-track">
            <div class="fw-packet" id="fw-packet">
              <strong class="mono-ltr">${esc(pk.label)}</strong>
              <small>${esc(pk.sub)}</small>
            </div>
            <div class="fw-gate" id="fw-gate">${I('shield', 22)}</div>
          </div>
          <div class="fw-endpoint is-safe">${I('bookSingle', 22)}<span>حاسوب الطالب</span></div>
        </div>
        <div class="fw-levers" data-game-opts="firewall">
          <button type="button" class="fw-lever is-allow" data-opt-val="allow">${I('check', 16)} <span>سماح آمن</span></button>
          <button type="button" class="fw-lever is-block" data-opt-val="fw">${I('filter', 16)} <span>حجب Firewall</span></button>
          <button type="button" class="fw-lever is-edr" data-opt-val="edr">${I('shield', 16)} <span>عزل EDR</span></button>
        </div>
        <div class="feedback-note game-fb" id="game-fw-fb" aria-live="polite" style="display:none;"></div>`;

      const packetEl = stageEl.querySelector('#fw-packet');
      const gateEl = stageEl.querySelector('#fw-gate');
      const fb = stageEl.querySelector('#game-fw-fb');

      const routePacket = (action) => {
        if (state.locked) return;
        state.locked = true;
        const ok = action === pk.answer;
        stageEl.querySelectorAll('.fw-lever').forEach((b) => { b.disabled = true; });
        packetEl.classList.add(action === 'allow' ? 'is-pass' : action === 'fw' ? 'is-bounce' : 'is-quarantine');
        gateEl.classList.add(ok ? 'is-ok' : 'is-bad');
        if (ok) {
          state.score++;
          sfx('ok');
          fb.className = 'feedback-note game-fb feedback-ok';
          fb.textContent = `✓ قرار صائب: ${pk.explain}`;
        } else {
          state.lives = Math.max(0, state.lives - 1);
          sfx('err');
          fb.className = 'feedback-note game-fb feedback-err';
          fb.textContent = `✗ قرار غير دقيق: ${pk.explain}`;
        }
        fb.style.display = 'block';
        updateHud();
        setTimeout(() => {
          if (!state) return;
          state.idx++;
          state.locked = false;
          renderHighway();
        }, 1250);
      };

      stageEl.querySelectorAll('.fw-lever').forEach((b) => {
        b.addEventListener('click', () => routePacket(b.dataset.optVal));
      });
    };

    const startGame = () => {
      state = { idx: 0, score: 0, lives: 3, locked: false };
      updateHud();
      renderHighway();
    };

    renderStart();
  }

  window.BookletGames = {
    GAME_META,
    mountCiaDefenderGame,
    mountMalwareRadarGame,
    mountPhishingHunterGame,
    mountFirewallGuardGame,
  };
})();
