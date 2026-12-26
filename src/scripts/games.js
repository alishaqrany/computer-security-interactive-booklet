/* 4 Flagship 60FPS Canvas Educational Arcade Games ported from Qafza (Offline HTML5, zero CDNs) */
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
  const GAME_FONT = '"Segoe UI", "IBM Plex Sans Arabic", "Cairo", Tahoma, sans-serif';

  const sfx = (kind) => {
    if (!window.BookletSound) return;
    if (kind === 'ok') window.BookletSound.playCorrect();
    else if (kind === 'err') window.BookletSound.playWrong();
    else if (kind === 'done') window.BookletSound.playComplete();
    else if (kind === 'jump' && window.BookletSound.playJump) window.BookletSound.playJump();
    else if (kind === 'click' && window.BookletSound.playClick) window.BookletSound.playClick();
  };

  const REDUCED_MOTION = () =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const GAME_META = {
    cia: { medalTitle: 'حارس مثلث الحماية', page: 5 },
    malware: { medalTitle: 'قائد الاستجابة للحوادث', page: 8 },
    phishing: { medalTitle: 'صائد الهندسة الاجتماعية', page: 10 },
    firewall: { medalTitle: 'مهندس الحماية العملية', page: 11 },
  };

  const IMG_CACHE = new Map();
  function loadImg(url) {
    const key = String(url || '');
    if (!key) return Promise.resolve(null);
    if (IMG_CACHE.has(key)) return IMG_CACHE.get(key);
    const p = new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = key;
    });
    IMG_CACHE.set(key, p);
    return p;
  }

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

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function wrapArabicLines(ctx, text, maxWidth) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (words.length <= 1) return [String(text || '')];
    const lines = [];
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width <= maxWidth) line = test;
      else {
        if (line) lines.push(line);
        line = words[i];
      }
    }
    if (line) lines.push(line);
    return lines.slice(0, 2);
  }

  function spawnParticles(list, x, y, color, count) {
    if (REDUCED_MOTION()) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 140;
      list.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        size: 4 + Math.random() * 4,
        color,
      });
    }
  }

  function updateAndDrawParticles(ctx, list, dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= dt;
      if (p.life <= 0) {
        list.splice(i, 1);
        continue;
      }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function createCanvasStage(container, logicalW, logicalH, ariaLabel) {
    const frame = document.createElement('div');
    frame.className = 'qafza-canvas-frame';
    frame.style.setProperty('--canvas-ratio', logicalW + ' / ' + logicalH);

    const canvas = document.createElement('canvas');
    canvas.className = 'qafza-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', ariaLabel);
    frame.appendChild(canvas);
    container.appendChild(frame);

    const ctx = canvas.getContext('2d');
    function resize() {
      const rawDpr = window.devicePixelRatio || 1;
      const dpr = Math.min(2, Math.max(1, rawDpr));
      canvas.width = Math.round(logicalW * dpr);
      canvas.height = Math.round(logicalH * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    let ro = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(resize);
      ro.observe(frame);
    }

    function getLogicalPoint(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
      return {
        x: ((clientX - rect.left) / rect.width) * logicalW,
        y: ((clientY - rect.top) / rect.height) * logicalH,
      };
    }

    function destroy() {
      if (ro) {
        ro.disconnect();
        ro = null;
      }
      frame.remove();
    }

    return { frame, canvas, ctx, width: logicalW, height: logicalH, getLogicalPoint, destroy };
  }

  function createGameLoop(onUpdate, onRender) {
    let running = false;
    let rafId = null;
    let lastTs = 0;
    let elapsed = 0;

    function tick(ts) {
      if (!running) return;
      const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
      lastTs = ts;
      elapsed += dt;
      onUpdate(dt, elapsed);
      if (!running) return;
      onRender(dt, elapsed);
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (running) return;
      running = true;
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    return { start, stop, isRunning: () => running };
  }

  /* Active game lifecycle registry so Arrow keys yield to running games and stop on page turn */
  const activeControllers = new Map();
  function registerActive(key, pageNum, stopFn) {
    activeControllers.set(key, { pageNum, stopFn });
  }
  function unregisterActive(key) {
    activeControllers.delete(key);
  }
  function hasActiveGame() {
    for (const [, ctrl] of activeControllers) {
      const sec = document.querySelector(`[data-book-page="${ctrl.pageNum}"]`);
      if (sec && sec.getAttribute('data-active') === 'true') return true;
    }
    return false;
  }

  function exitAllFullscreen() {
    document.querySelectorAll('.panel-game.is-fullscreen').forEach((card) => {
      card.classList.remove('is-fullscreen');
      const btn = card.querySelector('[data-game-fs]');
      if (btn) {
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = 'ملء الشاشة';
      }
    });
    document.documentElement.classList.remove('has-game-fullscreen');
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => { /* ignore */ });
    }
    try { screen.orientation?.unlock?.(); } catch (_err) { /* ignore */ }
  }

  function toggleGameFullscreen(cardEl, btnEl) {
    if (!cardEl) return;
    const entering = !cardEl.classList.contains('is-fullscreen');
    if (entering) {
      exitAllFullscreen();
      cardEl.classList.add('is-fullscreen');
      document.documentElement.classList.add('has-game-fullscreen');
      if (btnEl) {
        btnEl.setAttribute('aria-pressed', 'true');
        btnEl.textContent = 'إنهاء التكبير';
      }
      if (cardEl.requestFullscreen) {
        cardEl.requestFullscreen().then(() => {
          if (window.innerWidth < 900 && screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => { /* ignore */ });
          }
        }).catch(() => { /* CSS fullscreen fallback already active */ });
      }
    } else {
      exitAllFullscreen();
    }
    setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
  }

  function bindFsButton(cardEl, key) {
    const btn = cardEl?.querySelector(`[data-game-fs="${key}"]`);
    if (!btn) return;
    btn.addEventListener('click', () => toggleGameFullscreen(cardEl, btn));
  }

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      exitAllFullscreen();
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.documentElement.classList.contains('has-game-fullscreen')) {
      exitAllFullscreen();
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    }
  });

  window.addEventListener('booklet:pagechange', (ev) => {
    const visible = (ev.detail && ev.detail.visiblePages) || [];
    for (const [key, ctrl] of Array.from(activeControllers.entries())) {
      if (!visible.includes(ctrl.pageNum)) {
        ctrl.stopFn();
        activeControllers.delete(key);
      }
    }
    const fsCard = document.querySelector('.panel-game.is-fullscreen');
    const fsPage = fsCard && fsCard.closest('[data-book-page]');
    if (fsPage && !visible.includes(Number(fsPage.getAttribute('data-book-page')))) {
      exitAllFullscreen();
    }
  });

  function arcadeStartCard(key, previewHtml, title, desc, controlHint) {
    const saved = getSavedGame(key);
    const statusLine = saved.medal
      ? `الوسام مكتسب (أفضل نتيجة: ${AR_NUM(saved.best)}/٦)`
      : saved.best > 0
        ? `أفضل نتيجة: ${AR_NUM(saved.best)}/٦`
        : 'احرز ٤ من ٦ لفتح الوسام';
    return `
      <div class="arcade-start">
        <div class="arcade-preview" aria-hidden="true">${previewHtml}</div>
        <div class="arcade-start-copy">
          <h4 class="arcade-start-title">${esc(title)}</h4>
          <p class="arcade-start-desc">${esc(desc)}</p>
          <div class="arcade-start-meta">
            <span>${esc(controlHint)}</span>
            <span class="arcade-best">${esc(statusLine)}</span>
          </div>
          <button type="button" class="btn btn-primary arcade-play-btn" data-game-start="${key}">
            ${I('play', 16)} <span>ابدأ اللعب</span>
          </button>
        </div>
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
        <p class="prose" style="margin:0.28rem 0 0.75rem; font-size:0.9rem;">
          أصبت <strong>${AR_NUM(score)} من ${AR_NUM(total)}</strong> بنجاح
          ${points ? `(${AR_NUM(points)} نقطة)` : ''}
        </p>
        <button type="button" class="btn btn-primary btn-sm" data-game-restart="${key}">${I('play', 14)} <span>العب مجدداً</span></button>
      </div>`;
  }

  function fsBtnHtml(key) {
    const isFs = document.querySelector(`[data-game-fs="${key}"]`)?.getAttribute('aria-pressed') === 'true';
    return `<button type="button" class="game-fs-btn" data-game-fs="${key}" aria-pressed="${isFs ? 'true' : 'false'}" aria-label="ملء الشاشة">${isFs ? 'إنهاء التكبير' : 'ملء الشاشة'}</button>`;
  }

  function hudMarkup(key, score, total, points) {
    return `
      <span class="game-stat" data-game-score="${key}">${AR_NUM(score)}/${AR_NUM(total)}</span>
      <span class="game-pts">${AR_NUM(points)} ن</span>
      ${fsBtnHtml(key)}
      <button type="button" class="game-exit-btn" data-game-exit="${key}" aria-label="إنهاء الجولة">خروج</button>`;
  }

  /* =========================================================================
     GAME 1 (Page 5): AIRPLANE — Qafza `shooter` (Unit 1: CIA Triad & Hashing)
     ========================================================================= */
  function mountCiaDefenderGame(container) {
    if (!container) return;
    const questions = [
      { prompt: 'منع كشف ملف درجات الطلاب لغير المصرح لهم يحقق مبدأ:', choices: ['السرية', 'التوافر', 'السلامة', 'التكرار'], correct: 0 },
      { prompt: 'أي خوارزمية تكشف تعديل درجة واحدة في الملف عبر بصمة رقمية؟', choices: ['RAID', 'HTTPS', 'SHA-256', 'DHCP'], correct: 2 },
      { prompt: 'تعطل بوابة الامتحانات بسبب طوفان طلبات DDoS ينتهك مبدأ:', choices: ['السرية', 'التوافر', 'المصادقة', 'السلامة'], correct: 1 },
      { prompt: 'التشفير المتماثل السريع مثل AES يعتمد على:', choices: ['مفتاحين', 'دالة تجزئة', 'كلمة واحدة', 'مفتاح واحد'], correct: 3 },
      { prompt: 'إثبات هوية مرسل المعاملة الرقمية ومنع إنكارها يرتبط بـ:', choices: ['التوقيع الرقمي', 'النسخ الاحتياطي', 'جدار الحماية', 'فحص الفيروسات'], correct: 0 },
      { prompt: 'تحويل النص الواضح إلى شفرة لحمايته أثناء التخزين يسمى:', choices: ['التجزئة', 'التعطيل', 'التشفير', 'الضغط'], correct: 2 },
    ];
    const LOGICAL_W = 1000;
    const LOGICAL_H = 540;
    const PLANE_X = 138;
    const PLANE_W = 178;
    const PLANE_H = 95;
    const CLOUD_W = 244;
    const CLOUD_H = 152;
    const LANES_Y = [184, 268, 352, 436];

    container.innerHTML = `
      <div class="panel panel-game arcade-panel" data-print-compact="true" id="game-cia-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I('gamepad', 17)} <span>لعبة الطائرة: سحب مثلث الحماية (CIA)</span></span>
          <div class="game-hud" id="game-cia-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">لعبة الطائرة التفاعلية لمراجعة مثلث CIA والتشفير وبصمة SHA-256 متاحة في النسخة الإلكترونية.</p>
          <div id="game-cia-stage"></div>
        </div>
      </div>`;

    const hudEl = container.querySelector('#game-cia-hud');
    const stageEl = container.querySelector('#game-cia-stage');
    let loop = null;
    let stage = null;
    let boardAc = null;
    let timers = [];
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

    const stopAll = () => {
      if (loop) { loop.stop(); loop = null; }
      clearTimers();
      if (boardAc) { boardAc.abort(); boardAc = null; }
      if (stage) { stage.destroy(); stage = null; }
      unregisterActive('cia');
    };

    const previewHtml = `
      <div class="preview-sky">
        <img src="../assets/games/airplane/skyline.png" alt="أفق مدينة ساحلية في لعبة الطائرة" class="preview-skyline" />
        <img src="../assets/games/airplane/plane.png" alt="طائرة حمراء كلاسيكية" class="preview-plane" />
        <img src="../assets/games/airplane/cloud-answer.png" alt="سحابة إجابة" class="preview-cloud" />
      </div>`;

    const renderStart = () => {
      stopAll();
      hudEl.innerHTML = fsBtnHtml('cia');
      bindFsButton(container.querySelector('#game-cia-card'), 'cia');
      stageEl.innerHTML = arcadeStartCard(
        'cia',
        previewHtml,
        'الطائرة: سحب مثلث الحماية',
        'وجّه الطائرة داخل السحابة التي تحمل الإجابة الصحيحة لمفاهيم السرية والسلامة والتوافر والتشفير.',
        'تحكم: الفأرة أو الأسهم ↑↓ أو مفاتيح 1–4 (مسافة للتسريع)'
      );
      stageEl.querySelector('[data-game-start="cia"]').addEventListener('click', startGame);
    };

    async function startGame() {
      stopAll();
      sfx('click');
      const [plane, cloudAnswer, cloudDeco, cloudCeiling, skyline] = await Promise.all([
        loadImg('../assets/games/airplane/plane.png'),
        loadImg('../assets/games/airplane/cloud-answer.png'),
        loadImg('../assets/games/airplane/cloud-deco.png'),
        loadImg('../assets/games/airplane/cloud-ceiling.png'),
        loadImg('../assets/games/airplane/skyline.png'),
      ]);
      const art = { plane, cloudAnswer, cloudDeco, cloudCeiling, skyline };
      boardAc = new AbortController();
      const signal = boardAc.signal;

      const s = {
        idx: 0, score: 0, points: 0, lives: 3,
        phase: 'flying', stateT: 0, scrollDist: 0,
        ship: { x: PLANE_X, y: 270, targetY: 270, vy: 0, tilt: 0 },
        targets: [], retiring: [], exhaust: [], speedLines: [],
        stamps: [], particles: [], popups: [],
        keys: new Set(), autopilotIdx: -1,
        exhaustCd: 0, speedCd: 0, recoilT: 0, graceT: 0, shakeT: 0,
        deco: [
          { x: 240, y: 158, scale: 0.62, speed: 34, alpha: 0.72 },
          { x: 660, y: 235, scale: 0.76, speed: 46, alpha: 0.78 },
          { x: 920, y: 145, scale: 0.54, speed: 28, alpha: 0.65 },
          { x: 480, y: 340, scale: 0.68, speed: 52, alpha: 0.62 },
        ],
      };

      stageEl.innerHTML = `
        <div class="sht-board">
          <div class="sht-banner-status" id="sht-status" hidden aria-live="polite"></div>
          <section class="sht-prompt-overlay" id="sht-prompt-wrap" aria-label="سؤال المرحلة">
            <div class="sht-prompt-meta">
              <span class="sht-step-badge" id="sht-step"></span>
              <h4 class="sht-prompt-text" id="sht-prompt"></h4>
            </div>
          </section>
          <div class="sht-canvas-mount" id="sht-canvas-mount"></div>
          <div class="sht-control-hint" id="sht-hint">حرّك الفأرة أو الأسهم ↑↓ أو اضغط 1–4 للطيران نحو السحابة الصحيحة (مسافة للتسريع)</div>
        </div>`;

      const statusEl = stageEl.querySelector('#sht-status');
      const promptWrap = stageEl.querySelector('#sht-prompt-wrap');
      const stepEl = stageEl.querySelector('#sht-step');
      const promptEl = stageEl.querySelector('#sht-prompt');
      const hintEl = stageEl.querySelector('#sht-hint');
      stage = createCanvasStage(stageEl.querySelector('#sht-canvas-mount'), LOGICAL_W, LOGICAL_H, 'ساحة لعبة الطائرة وسحب الإجابات');

      const updateHud = () => {
        hudEl.innerHTML = `${hudMarkup('cia', s.score, questions.length, s.points)}<span class="game-hearts">${heartsHtml(s.lives, 3)}</span>`;
        hudEl.querySelector('[data-game-exit="cia"]')?.addEventListener('click', renderStart);
        bindFsButton(container.querySelector('#game-cia-card'), 'cia');
      };

      const finish = () => {
        stopAll();
        stageEl.innerHTML = arcadeEndCard('cia', s.score, questions.length, s.points);
        hudEl.innerHTML = `<span class="game-stat" data-game-score="cia">${AR_NUM(s.score)}/${AR_NUM(questions.length)}</span><span class="game-pts">${AR_NUM(s.points)} ن</span>`;
        stageEl.querySelector('[data-game-restart="cia"]')?.addEventListener('click', startGame);
      };

      const loadQ = (idx) => {
        const q = questions[idx];
        if (!q) { finish(); return; }
        s.idx = idx;
        s.phase = 'flying';
        s.stateT = 0;
        s.autopilotIdx = -1;
        s.graceT = 0;
        statusEl.hidden = true;
        statusEl.className = 'sht-banner-status';
        promptWrap.classList.remove('is-hidden');
        stepEl.textContent = `السؤال ${AR_NUM(idx + 1)} / ${AR_NUM(questions.length)}`;
        promptEl.textContent = q.prompt;
        const xOff = idx === 0 ? [580, 825, 1070, 1315] : [1050, 1300, 1550, 1800];
        s.targets = q.choices.map((text, tIdx) => ({
          idx: tIdx,
          x: xOff[tIdx],
          y: LANES_Y[tIdx],
          vx: -(120 + (tIdx % 2) * 14),
          text,
          isCorrect: tIdx === q.correct,
          hit: false,
          ghosted: false,
          alpha: 1,
        }));
      };

      const onHit = (tgt) => {
        if (tgt.hit || tgt.ghosted || s.phase !== 'flying') return;
        tgt.hit = true;
        const q = questions[s.idx];
        if (tgt.isCorrect) {
          s.phase = 'celebrating';
          s.stateT = 0;
          s.score++;
          s.points += 100;
          sfx('ok');
          updateHud();
          promptWrap.classList.add('is-hidden');
          statusEl.textContent = 'أحسنت! +100';
          statusEl.className = 'sht-banner-status is-correct';
          statusEl.hidden = false;
          s.stamps.push({ x: tgt.x, y: tgt.y, type: 'check', life: 1.0, maxLife: 1.0 });
          s.popups.push({ x: tgt.x, y: tgt.y - 46, text: '+100', color: '#15803D', life: 1.0, maxLife: 1.0 });
          spawnParticles(s.particles, tgt.x, tgt.y, '#22C55E', 18);
          spawnParticles(s.particles, tgt.x, tgt.y, '#FDE047', 10);
          s.targets.forEach((other) => {
            other.ghosted = true;
            if (other !== tgt) s.retiring.push(other);
          });
          s.targets = [];
          return;
        }
        sfx('err');
        s.lives = Math.max(0, s.lives - 1);
        s.recoilT = 0.45;
        s.graceT = 0.75;
        s.shakeT = 0.28;
        tgt.ghosted = true;
        updateHud();
        s.stamps.push({ x: tgt.x, y: tgt.y, type: 'cross', life: 1.0, maxLife: 1.0 });
        spawnParticles(s.particles, tgt.x, tgt.y, '#DC2626', 12);
        if (s.lives <= 0) {
          s.phase = 'ended';
          promptWrap.classList.add('is-hidden');
          statusEl.textContent = `انتهت المحاولات — الصحيح: ${q.choices[q.correct]}`;
          statusEl.className = 'sht-banner-status is-wrong';
          statusEl.hidden = false;
          later(finish, 800);
        } else {
          statusEl.textContent = 'سحابة خاطئة — حاول مجدداً';
          statusEl.className = 'sht-banner-status is-wrong';
          statusEl.hidden = false;
          later(() => { if (s.phase === 'flying') statusEl.hidden = true; }, 950);
        }
      };

      const steerPointer = (e) => {
        if (!stage) return;
        const pt = stage.getLogicalPoint(e.clientX, e.clientY);
        s.ship.targetY = Math.max(82, Math.min(LOGICAL_H - 64, pt.y));
        s.autopilotIdx = -1;
        hintEl.classList.add('is-faded');
      };
      stage.canvas.addEventListener('pointermove', steerPointer, { signal });
      stage.canvas.addEventListener('pointerdown', steerPointer, { signal });

      document.addEventListener('keydown', (e) => {
        if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
        if (['ArrowUp', 'ArrowDown', 'ArrowRight', 'w', 'W', 's', 'S', 'd', 'D', ' '].includes(e.key)) {
          e.preventDefault();
          s.keys.add(e.key);
          if (e.key !== ' ' && e.key !== 'ArrowRight' && e.key !== 'd' && e.key !== 'D') s.autopilotIdx = -1;
          hintEl.classList.add('is-faded');
          return;
        }
        if (e.key >= '1' && e.key <= '4' && !e.altKey && !e.ctrlKey && !e.metaKey) {
          const idx = Number(e.key) - 1;
          if (idx < s.targets.length) {
            e.preventDefault();
            s.autopilotIdx = idx;
            sfx('jump');
            hintEl.classList.add('is-faded');
          }
        }
      }, { signal });
      document.addEventListener('keyup', (e) => s.keys.delete(e.key), { signal });

      const drawTiled = (ctx, img, scrollX, y, drawH, alpha) => {
        if (!img || !img.naturalWidth) return;
        const drawW = Math.max(60, Math.round(drawH * (img.naturalWidth / img.naturalHeight)));
        const offset = ((scrollX % drawW) + drawW) % drawW;
        ctx.save();
        ctx.globalAlpha = alpha;
        for (let x = -offset; x < LOGICAL_W + drawW; x += drawW) ctx.drawImage(img, x, y, drawW + 1, drawH);
        ctx.restore();
      };

      const drawCloud = (ctx, t, time, ghost) => {
        const cy = t.y + Math.sin(time * 2.1 + t.idx * 1.4) * 5;
        ctx.save();
        ctx.globalAlpha = t.alpha;
        if (art.cloudAnswer && art.cloudAnswer.naturalWidth) {
          ctx.drawImage(art.cloudAnswer, t.x - CLOUD_W / 2, cy - CLOUD_H / 2, CLOUD_W, CLOUD_H);
          if (ghost || t.ghosted) {
            ctx.fillStyle = 'rgba(104, 163, 220, 0.45)';
            ctx.beginPath();
            ctx.ellipse(t.x, cy + 4, CLOUD_W * 0.42, CLOUD_H * 0.36, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(t.x, cy, 108, 52, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!ghost && !t.ghosted) {
          ctx.direction = 'rtl';
          ctx.fillStyle = '#132A46';
          ctx.font = `800 ${t.text.length > 14 ? 17 : 21}px ${GAME_FONT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const lines = wrapArabicLines(ctx, t.text, CLOUD_W - 72);
          if (lines.length === 1) ctx.fillText(lines[0], t.x, cy + 4, CLOUD_W - 64);
          else {
            ctx.fillText(lines[0], t.x, cy - 9, CLOUD_W - 64);
            ctx.fillText(lines[1], t.x, cy + 16, CLOUD_W - 64);
          }
          ctx.direction = 'ltr';
          ctx.fillStyle = 'rgba(224, 242, 254, 0.94)';
          ctx.strokeStyle = '#7DD3FC';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(t.x + 68, cy + 28, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#0369A1';
          ctx.font = `800 13px ${GAME_FONT}`;
          ctx.fillText(String(t.idx + 1), t.x + 68, cy + 29);
        }
        ctx.restore();
      };

      const update = (dt) => {
        const turbo = s.keys.has(' ') || s.keys.has('ArrowRight') || s.keys.has('d') || s.keys.has('D') || s.autopilotIdx >= 0;
        const speedK = turbo ? 1.85 : 1.0;
        s.scrollDist += dt * 70 * speedK;
        if (s.recoilT > 0) s.recoilT = Math.max(0, s.recoilT - dt);
        if (s.graceT > 0) s.graceT = Math.max(0, s.graceT - dt);
        if (s.shakeT > 0) s.shakeT = Math.max(0, s.shakeT - dt);

        s.deco.forEach((c) => {
          c.x -= c.speed * (turbo ? 1.7 : 1.0) * dt;
          if (c.x < -190) c.x = LOGICAL_W + 170;
        });

        if (turbo && s.phase === 'flying') {
          s.speedCd -= dt;
          if (s.speedCd <= 0) {
            s.speedCd = 0.055;
            s.speedLines.push({ x: LOGICAL_W + 40, y: 90 + Math.random() * 380, len: 55 + Math.random() * 65, life: 0.45 });
          }
        }
        for (let i = s.speedLines.length - 1; i >= 0; i--) {
          s.speedLines[i].life -= dt;
          s.speedLines[i].x -= 820 * dt;
          if (s.speedLines[i].life <= 0) s.speedLines.splice(i, 1);
        }

        s.exhaustCd -= dt;
        if (s.exhaustCd <= 0) {
          s.exhaustCd = turbo ? 0.04 : 0.08;
          s.exhaust.push({
            x: s.ship.x - Math.cos(s.ship.tilt) * 82,
            y: s.ship.y - Math.sin(s.ship.tilt) * 82 + 4,
            r: 7 + Math.random() * 5,
            vx: -140 * speedK,
            vy: (Math.random() - 0.5) * 18,
            smoke: s.recoilT > 0,
            life: 0.52,
            maxLife: 0.52,
          });
        }
        for (let i = s.exhaust.length - 1; i >= 0; i--) {
          const e = s.exhaust[i];
          e.life -= dt; e.x += e.vx * dt; e.y += e.vy * dt; e.r += 11 * dt;
          if (e.life <= 0) s.exhaust.splice(i, 1);
        }
        for (let i = s.stamps.length - 1; i >= 0; i--) {
          s.stamps[i].life -= dt;
          if (s.stamps[i].life <= 0) s.stamps.splice(i, 1);
        }
        for (let i = s.popups.length - 1; i >= 0; i--) {
          s.popups[i].life -= dt; s.popups[i].y -= 44 * dt;
          if (s.popups[i].life <= 0) s.popups.splice(i, 1);
        }
        for (let i = s.retiring.length - 1; i >= 0; i--) {
          const rt = s.retiring[i];
          rt.x -= 235 * dt;
          rt.alpha = Math.max(0.22, rt.alpha - 1.6 * dt);
          if (rt.x < -220) s.retiring.splice(i, 1);
        }

        let move = 0;
        if (s.keys.has('ArrowUp') || s.keys.has('w') || s.keys.has('W')) move -= 1;
        if (s.keys.has('ArrowDown') || s.keys.has('s') || s.keys.has('S')) move += 1;
        if (move !== 0) s.ship.targetY = Math.max(82, Math.min(LOGICAL_H - 64, s.ship.targetY + move * 420 * dt));
        else if (s.autopilotIdx >= 0 && s.phase === 'flying') {
          const tc = s.targets[s.autopilotIdx];
          if (tc && !tc.hit) s.ship.targetY = tc.y;
        }
        const prevY = s.ship.y;
        s.ship.y += (s.ship.targetY - s.ship.y) * Math.min(1, 10 * dt);
        s.ship.vy = (s.ship.y - prevY) / Math.max(dt, 0.001);
        const recoilTilt = s.recoilT > 0 ? Math.sin((s.recoilT / 0.45) * Math.PI * 2) * 0.24 : 0;
        const targetTilt = Math.max(-0.34, Math.min(0.34, s.ship.vy * 0.0011)) + recoilTilt;
        s.ship.tilt += (targetTilt - s.ship.tilt) * Math.min(1, 14 * dt);

        if (s.phase === 'celebrating') {
          s.stateT += dt;
          if (s.stateT >= 0.8) {
            if (s.idx + 1 >= questions.length) { s.phase = 'ended'; finish(); return; }
            s.phase = 'countdown';
            s.stateT = 0;
            statusEl.textContent = 'المرحلة التالية...';
            statusEl.className = 'sht-banner-status';
            statusEl.hidden = false;
          }
          return;
        }
        if (s.phase === 'countdown') {
          s.stateT += dt;
          if (s.stateT >= 0.35) loadQ(s.idx + 1);
          return;
        }
        if (s.phase !== 'flying') return;

        let maxRight = LOGICAL_W;
        s.targets.forEach((t) => { if (t.x > maxRight) maxRight = t.x; });
        s.targets.forEach((t) => {
          t.x += t.vx * (turbo ? 2.1 : 1.0) * dt;
          if (t.ghosted) t.alpha = Math.max(0.18, t.alpha - 1.8 * dt);
          if (t.x < -190) {
            t.x = Math.max(LOGICAL_W + 160, maxRight + 250);
            maxRight = t.x;
          }
          if (!t.hit && !t.ghosted && s.graceT <= 0) {
            if (Math.abs(s.ship.x - t.x) < 118 && Math.abs(s.ship.y - t.y) < 66) onHit(t);
          }
        });
      };

      const render = (dt, time) => {
        const ctx = stage && stage.ctx;
        if (!ctx) return;
        ctx.save();
        if (s.shakeT > 0) {
          const mag = (s.shakeT / 0.28) * 6;
          ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
        }

        const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
        sky.addColorStop(0, '#3D82C4');
        sky.addColorStop(0.55, '#6AAAE4');
        sky.addColorStop(1, '#BCE0FB');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

        ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
        ctx.beginPath(); ctx.arc(LOGICAL_W - 76, 86, 56, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(254, 240, 138, 0.65)';
        ctx.beginPath(); ctx.arc(LOGICAL_W - 76, 86, 26, 0, Math.PI * 2); ctx.fill();

        if (art.skyline) {
          drawTiled(ctx, art.skyline, s.scrollDist * 0.32 + 240, LOGICAL_H - 188, 166, 0.45);
          drawTiled(ctx, art.skyline, s.scrollDist * 0.72, LOGICAL_H - 172, 152, 0.94);
        }
        ctx.fillStyle = '#7999B5';
        ctx.fillRect(0, LOGICAL_H - 24, LOGICAL_W, 24);

        if (art.cloudDeco) {
          s.deco.forEach((c) => {
            ctx.save(); ctx.globalAlpha = c.alpha;
            const w = 220 * c.scale; const h = 132 * c.scale;
            ctx.drawImage(art.cloudDeco, c.x - w / 2, c.y - h / 2, w, h);
            ctx.restore();
          });
        }

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2.5;
        s.speedLines.forEach((sl) => {
          ctx.beginPath(); ctx.moveTo(sl.x, sl.y); ctx.lineTo(sl.x + sl.len, sl.y); ctx.stroke();
        });

        s.retiring.forEach((rt) => drawCloud(ctx, rt, time, true));
        s.targets.forEach((t) => drawCloud(ctx, t, time, t.ghosted));

        s.exhaust.forEach((e) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, (e.life / e.maxLife) * 0.78);
          ctx.fillStyle = e.smoke ? '#94A3B8' : '#FFFFFF';
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });

        const hoverY = Math.sin(time * 3.4) * 3;
        ctx.save();
        ctx.translate(s.ship.x, s.ship.y + hoverY);
        ctx.rotate(s.ship.tilt);
        if (art.plane) ctx.drawImage(art.plane, -PLANE_W / 2, -PLANE_H / 2, PLANE_W, PLANE_H);
        const propX = PLANE_W * 0.49;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(propX, 2, 5, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(51, 65, 85, 0.75)';
        ctx.beginPath(); ctx.ellipse(propX, 2, 3, 8 + Math.abs(Math.sin(time * 52)) * 32, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        if (art.cloudCeiling) drawTiled(ctx, art.cloudCeiling, s.scrollDist * 0.85, 0, 86, 0.96);

        updateAndDrawParticles(ctx, s.particles, dt);

        s.stamps.forEach((st) => {
          const prog = 1 - st.life / st.maxLife;
          const sc = prog < 0.2 ? 0.5 + prog * 3 : 1;
          ctx.save();
          ctx.translate(st.x, st.y); ctx.scale(sc, sc);
          ctx.globalAlpha = st.life < 0.28 ? Math.max(0, st.life / 0.28) : 1;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          if (st.type === 'check') {
            ctx.beginPath(); ctx.moveTo(-28, 4); ctx.lineTo(-8, 24); ctx.lineTo(32, -20);
            ctx.lineWidth = 18; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
            ctx.lineWidth = 10; ctx.strokeStyle = '#16A34A'; ctx.stroke();
          } else {
            ctx.beginPath(); ctx.moveTo(-24, -24); ctx.lineTo(24, 24); ctx.moveTo(24, -24); ctx.lineTo(-24, 24);
            ctx.lineWidth = 18; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
            ctx.lineWidth = 10; ctx.strokeStyle = '#DC2626'; ctx.stroke();
          }
          ctx.restore();
        });

        s.popups.forEach((pop) => {
          ctx.save();
          ctx.direction = 'ltr';
          ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
          ctx.font = `800 26px ${GAME_FONT}`;
          ctx.textAlign = 'center';
          ctx.lineWidth = 5; ctx.strokeStyle = '#FFFFFF';
          ctx.strokeText(pop.text, pop.x, pop.y);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, pop.x, pop.y);
          ctx.restore();
        });

        ctx.restore();
      };

      updateHud();
      loadQ(0);
      loop = createGameLoop(update, render);
      loop.start();
      registerActive('cia', 5, stopAll);
    }

    renderStart();
  }

  /* =========================================================================
     GAME 2 (Page 8): MAZE CHASE — Qafza `maze` (Unit 2: Malware & Response)
     ========================================================================= */
  function mountMalwareRadarGame(container) {
    if (!container) return;
    const questions = [
      { prompt: 'برمجية تشفّر ملفاتك وتطلب مالاً لفك التشفير:', choices: ['برنامج تجسس', 'برمجية الفدية', 'برنامج إعلانات', 'متصفح ويب'], correct: 1 },
      { prompt: 'أول إجراء فوري عند الاشتباه بإصابة جهاز بفدية في المعمل:', choices: ['دفع الفدية', 'تشغيل التحديث', 'عزل الشبكة', 'حذف الملفات'], correct: 2 },
      { prompt: 'برمجية تتكاثر ذاتياً عبر الشبكة دون نقر المستخدم:', choices: ['الدودة (Worm)', 'حصان طروادة', 'كلمة المرور', 'النسخ الاحتياطي'], correct: 0 },
      { prompt: 'تتنكر في هيئة برنامج مفيد لتفتح باباً خلفياً للمهاجم:', choices: ['جدار الحماية', 'شهادة TLS', 'دالة التجزئة', 'حصان طروادة'], correct: 3 },
      { prompt: 'تخفي أثرها بعمق داخل نواة نظام التشغيل لصعوبة اكتشافها:', choices: ['برمجية إعلانية', 'الجذور الخفية', 'الدودة البسيطة', 'رسالة SMS'], correct: 1 },
      { prompt: 'تسجّل ضغطات لوحة المفاتيح وتسرق البيانات بصمت:', choices: ['برامج التجسس', 'محرك البحث', 'نسخة RAID', 'التوقيع الرقمي'], correct: 0 },
    ];
    const MAZE_MAP = [
      '111111111111111',
      '100001000100001',
      '101101010101101',
      '100000000000001',
      '110110101011011',
      '100000000000001',
      '101101010101101',
      '100001000100001',
      '111111111111111',
    ];
    const ROWS = MAZE_MAP.length;
    const COLS = MAZE_MAP[0].length;
    const TW = 64;
    const TH = 48;
    const LW = COLS * TW;
    const LH = ROWS * TH;
    const CHAMBERS = [
      { col: 1, row: 1, label: 'أ', color: '#C62828', bg: '#FDECEA' },
      { col: 13, row: 1, label: 'ب', color: '#1565C0', bg: '#E8F1FD' },
      { col: 1, row: 7, label: 'ج', color: '#B45309', bg: '#FEF3C7' },
      { col: 13, row: 7, label: 'د', color: '#2E7D32', bg: '#E8F5E9' },
    ];
    const tileCenter = (c, r) => ({ x: c * TW + TW / 2, y: r * TH + TH / 2 });
    const isWall = (c, r) => r < 0 || r >= ROWS || c < 0 || c >= COLS || MAZE_MAP[r][c] === '1';

    container.innerHTML = `
      <div class="panel panel-game arcade-panel" data-print-compact="true" id="game-radar-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I('gamepad', 17)} <span>مطاردة المتاهة: الهروب من البرمجيات الخبيثة</span></span>
          <div class="game-hud" id="game-radar-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">لعبة مطاردة المتاهة لتصنيف البرمجيات الخبيثة وبروتوكول الاستجابة الفورية متاحة في النسخة التفاعلية.</p>
          <div id="game-radar-stage"></div>
        </div>
      </div>`;

    const hudEl = container.querySelector('#game-radar-hud');
    const stageEl = container.querySelector('#game-radar-stage');
    let loop = null;
    let stage = null;
    let boardAc = null;
    let timers = [];
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

    const stopAll = () => {
      if (loop) { loop.stop(); loop = null; }
      clearTimers();
      if (boardAc) { boardAc.abort(); boardAc = null; }
      if (stage) { stage.destroy(); stage = null; }
      unregisterActive('malware');
    };

    const previewHtml = `
      <div class="preview-maze">
        <img src="../assets/games/maze/wall-brick.png" alt="جدار متاهة" class="preview-brick b1" />
        <img src="../assets/games/maze/wall-brick.png" alt="جدار متاهة" class="preview-brick b2" />
        <img src="../assets/games/robot/idle.png" alt="روبوت الاستجابة" class="preview-robot" />
        <img src="../assets/games/maze/chaser-fire-a.png" alt="حارس برمجية خبيثة" class="preview-chaser c1" />
        <img src="../assets/games/maze/chaser-bee-a.png" alt="طائرة مراقبة خبيثة" class="preview-chaser c2" />
        <img src="../assets/games/maze/portal-coin.png" alt="عملة غرفة الإجابة" class="preview-coin" />
      </div>`;

    const renderStart = () => {
      stopAll();
      hudEl.innerHTML = fsBtnHtml('malware');
      bindFsButton(container.querySelector('#game-radar-card'), 'malware');
      stageEl.innerHTML = arcadeStartCard(
        'malware',
        previewHtml,
        'مطاردة المتاهة: روبوت الاستجابة',
        'وجّه الروبوت داخل المتاهة نحو غرفة الإجابة الصحيحة (أ–د) وتفادَ دوريات البرمجيات الخبيثة.',
        'تحكم: انقر الإجابة للتوجيه التلقائي أو استخدم الأسهم / WASD'
      );
      stageEl.querySelector('[data-game-start="malware"]').addEventListener('click', startGame);
    };

    async function startGame() {
      stopAll();
      sfx('click');
      const [wallBrick, wallStone, portalCoin, fireA, fireB, spikeA, spikeB, beeA, beeB, rIdle, rRun0, rRun1] = await Promise.all([
        loadImg('../assets/games/maze/wall-brick.png'),
        loadImg('../assets/games/maze/wall-stone.png'),
        loadImg('../assets/games/maze/portal-coin.png'),
        loadImg('../assets/games/maze/chaser-fire-a.png'),
        loadImg('../assets/games/maze/chaser-fire-b.png'),
        loadImg('../assets/games/maze/chaser-spike-a.png'),
        loadImg('../assets/games/maze/chaser-spike-b.png'),
        loadImg('../assets/games/maze/chaser-bee-a.png'),
        loadImg('../assets/games/maze/chaser-bee-b.png'),
        loadImg('../assets/games/robot/idle.png'),
        loadImg('../assets/games/robot/run0.png'),
        loadImg('../assets/games/robot/run1.png'),
      ]);
      const art = { wallBrick, wallStone, portalCoin, fireA, fireB, spikeA, spikeB, beeA, beeB, rIdle, rRun0, rRun1 };
      boardAc = new AbortController();
      const signal = boardAc.signal;

      const sp = tileCenter(7, 4);
      const s = {
        idx: 0, score: 0, points: 0, lives: 3, roundLocked: false,
        locked: new Set(), path: [], targetIdx: -1, heldDir: null, keys: new Set(),
        player: { x: sp.x, y: sp.y, dx: 0, dy: 0, facingRight: true, invuln: 3.0 },
        guards: [
          { kind: 'fire', x: tileCenter(4, 3).x, y: tileCenter(4, 3).y, dx: 1, dy: 0, speed: 108 },
          { kind: 'spike', x: tileCenter(10, 5).x, y: tileCenter(10, 5).y, dx: -1, dy: 0, speed: 104 },
          { kind: 'bee', x: tileCenter(7, 6).x, y: tileCenter(7, 6).y, dx: 0, dy: -1, speed: 118 },
        ],
        particles: [], popups: [],
      };

      stageEl.innerHTML = `
        <div class="mz-board">
          <section class="mz-prompt-card">
            <h4 class="mz-prompt-text" id="mz-prompt"></h4>
            <div class="mz-legend" id="mz-legend" role="group" aria-label="غرف الإجابات">
              ${CHAMBERS.map((ch, i) => `
                <button type="button" class="mz-legend-item" data-mz-chamber="${i}">
                  <span class="mz-legend-badge mz-badge-${i}">${ch.label}</span>
                  <span class="mz-legend-text" id="mz-leg-${i}"></span>
                </button>`).join('')}
            </div>
          </section>
          <div class="mz-canvas-mount" id="mz-canvas-mount"></div>
          <div class="mz-footer">
            <div class="mz-status" id="mz-status" aria-live="polite">انقر الإجابة للتوجيه التلقائي أو استخدم الأسهم</div>
            <div class="mz-dpad" dir="ltr" role="group" aria-label="أزرار التحريك">
              <button type="button" class="mz-dpad-btn mz-dpad-up" data-dir="0,-1" aria-label="أعلى">▲</button>
              <button type="button" class="mz-dpad-btn mz-dpad-left" data-dir="-1,0" aria-label="يسار">◀</button>
              <button type="button" class="mz-dpad-btn mz-dpad-down" data-dir="0,1" aria-label="أسفل">▼</button>
              <button type="button" class="mz-dpad-btn mz-dpad-right" data-dir="1,0" aria-label="يمين">▶</button>
            </div>
          </div>
        </div>`;

      const promptEl = stageEl.querySelector('#mz-prompt');
      const statusEl = stageEl.querySelector('#mz-status');
      const legendBtns = Array.from(stageEl.querySelectorAll('[data-mz-chamber]'));
      stage = createCanvasStage(stageEl.querySelector('#mz-canvas-mount'), LW, LH, 'متاهة مطاردة الإجابات');

      const updateHud = () => {
        hudEl.innerHTML = `${hudMarkup('malware', s.score, questions.length, s.points)}<span class="game-hearts">${heartsHtml(s.lives, 3)}</span>`;
        hudEl.querySelector('[data-game-exit="malware"]')?.addEventListener('click', renderStart);
        bindFsButton(container.querySelector('#game-radar-card'), 'malware');
      };

      const finish = () => {
        stopAll();
        stageEl.innerHTML = arcadeEndCard('malware', s.score, questions.length, s.points);
        hudEl.innerHTML = `<span class="game-stat" data-game-score="malware">${AR_NUM(s.score)}/${AR_NUM(questions.length)}</span><span class="game-pts">${AR_NUM(s.points)} ن</span>`;
        stageEl.querySelector('[data-game-restart="malware"]')?.addEventListener('click', startGame);
      };

      const pushGuards = () => {
        s.guards.forEach((g) => {
          if (Math.hypot(g.x - s.player.x, g.y - s.player.y) < 155) {
            const safe = [tileCenter(7, 4), tileCenter(7, 2), tileCenter(7, 6)];
            safe.sort((a, b) => Math.hypot(b.x - s.player.x, b.y - s.player.y) - Math.hypot(a.x - s.player.x, a.y - s.player.y));
            g.x = safe[0].x; g.y = safe[0].y;
          }
        });
      };

      const clearRoute = () => {
        s.path = []; s.targetIdx = -1;
        legendBtns.forEach((b) => b.classList.remove('is-target'));
      };

      const routeTo = (tc, tr, cIdx) => {
        const sc = Math.floor(s.player.x / TW);
        const sr = Math.floor(s.player.y / TH);
        const key = (c, r) => c + ',' + r;
        const queue = [{ c: sc, r: sr }];
        const vis = new Set([key(sc, sr)]);
        const parent = new Map();
        let found = false;
        while (queue.length) {
          const cur = queue.shift();
          if (cur.c === tc && cur.r === tr) { found = true; break; }
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => {
            const nc = cur.c + dc; const nr = cur.r + dr;
            if (isWall(nc, nr)) return;
            const k = key(nc, nr);
            if (!vis.has(k)) { vis.add(k); parent.set(k, cur); queue.push({ c: nc, r: nr }); }
          });
        }
        if (!found) return;
        const wp = [];
        let cur = { c: tc, r: tr };
        while (cur && !(cur.c === sc && cur.r === sr)) {
          wp.unshift(tileCenter(cur.c, cur.r));
          cur = parent.get(key(cur.c, cur.r));
        }
        s.path = wp;
        s.targetIdx = cIdx;
        legendBtns.forEach((b, i) => b.classList.toggle('is-target', i === cIdx));
        sfx('click');
      };

      const loadQ = (idx) => {
        const q = questions[idx];
        if (!q) { finish(); return; }
        s.idx = idx;
        s.roundLocked = false;
        s.locked.clear();
        clearRoute();
        s.player.invuln = Math.max(s.player.invuln, 2.5);
        pushGuards();
        promptEl.textContent = q.prompt;
        legendBtns.forEach((b, i) => {
          b.disabled = false;
          b.classList.remove('is-locked', 'is-target');
          stageEl.querySelector(`#mz-leg-${i}`).textContent = q.choices[i];
        });
        statusEl.className = 'mz-status';
        statusEl.textContent = `السؤال ${AR_NUM(idx + 1)} من ${AR_NUM(questions.length)} — اختر الغرفة أو تحرك بالأسهم`;
      };

      legendBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (s.roundLocked) return;
          const i = Number(btn.dataset.mzChamber);
          if (s.locked.has(i)) return;
          routeTo(CHAMBERS[i].col, CHAMBERS[i].row, i);
        }, { signal });
      });

      stage.canvas.addEventListener('pointerdown', (e) => {
        if (s.roundLocked) return;
        const pt = stage.getLogicalPoint(e.clientX, e.clientY);
        const c = Math.max(0, Math.min(COLS - 1, Math.floor(pt.x / TW)));
        const r = Math.max(0, Math.min(ROWS - 1, Math.floor(pt.y / TH)));
        if (!isWall(c, r)) {
          const ci = CHAMBERS.findIndex((ch) => ch.col === c && ch.row === r);
          routeTo(c, r, ci);
        }
      }, { signal });

      stageEl.querySelectorAll('.mz-dpad-btn').forEach((btn) => {
        const parts = btn.dataset.dir.split(',').map(Number);
        const dir = { dx: parts[0], dy: parts[1] };
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); s.heldDir = dir; clearRoute(); }, { signal });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => {
          btn.addEventListener(ev, () => { if (s.heldDir === dir) s.heldDir = null; }, { signal });
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
          e.preventDefault();
          s.keys.add(e.key);
          clearRoute();
        }
      }, { signal });
      document.addEventListener('keyup', (e) => s.keys.delete(e.key), { signal });

      const moveActor = (actor, dx, dy, speed, dt) => {
        if (dx === 0 && dy === 0) return false;
        const c = Math.floor(actor.x / TW);
        const r = Math.floor(actor.y / TH);
        const ctr = tileCenter(c, r);
        if (dx !== 0) {
          actor.y += (ctr.y - actor.y) * Math.min(1, 14 * dt);
          const nx = actor.x + dx * speed * dt;
          if (!isWall(Math.floor((nx + dx * 20) / TW), r)) { actor.x = nx; return true; }
          actor.x = ctr.x; return false;
        }
        actor.x += (ctr.x - actor.x) * Math.min(1, 14 * dt);
        const ny = actor.y + dy * speed * dt;
        if (!isWall(c, Math.floor((ny + dy * 15) / TH))) { actor.y = ny; return true; }
        actor.y = ctr.y; return false;
      };

      const desiredDir = () => {
        if (s.heldDir) return s.heldDir;
        let dx = 0; let dy = 0;
        if (s.keys.has('ArrowLeft') || s.keys.has('a') || s.keys.has('A')) dx -= 1;
        if (s.keys.has('ArrowRight') || s.keys.has('d') || s.keys.has('D')) dx += 1;
        if (s.keys.has('ArrowUp') || s.keys.has('w') || s.keys.has('W')) dy -= 1;
        if (s.keys.has('ArrowDown') || s.keys.has('s') || s.keys.has('S')) dy += 1;
        if (dx || dy) return Math.abs(dx) >= Math.abs(dy) ? { dx: Math.sign(dx), dy: 0 } : { dx: 0, dy: Math.sign(dy) };
        while (s.path.length) {
          const next = s.path[0];
          const pdx = next.x - s.player.x;
          const pdy = next.y - s.player.y;
          if (Math.hypot(pdx, pdy) <= 8) { s.path.shift(); continue; }
          return Math.abs(pdx) >= Math.abs(pdy) ? { dx: Math.sign(pdx), dy: 0 } : { dx: 0, dy: Math.sign(pdy) };
        }
        return { dx: 0, dy: 0 };
      };

      const update = (dt) => {
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.life -= dt;
          if (p.life <= 0) s.particles.splice(i, 1);
          else { p.x += p.vx * dt; p.y += p.vy * dt; }
        }
        for (let i = s.popups.length - 1; i >= 0; i--) {
          s.popups[i].life -= dt; s.popups[i].y -= 34 * dt;
          if (s.popups[i].life <= 0) s.popups.splice(i, 1);
        }
        if (s.player.invuln > 0) s.player.invuln = Math.max(0, s.player.invuln - dt);
        if (s.roundLocked) return;

        const d = desiredDir();
        s.player.dx = d.dx; s.player.dy = d.dy;
        if (d.dx) s.player.facingRight = d.dx > 0;
        moveActor(s.player, d.dx, d.dy, 255, dt);

        s.guards.forEach((g) => {
          const moved = moveActor(g, g.dx, g.dy, g.speed, dt);
          const gc = Math.floor(g.x / TW); const gr = Math.floor(g.y / TH);
          const ctr = tileCenter(gc, gr);
          if (!moved || (Math.hypot(g.x - ctr.x, g.y - ctr.y) < 5 && Math.random() < 0.08)) {
            const dirs = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }]
              .filter((o) => !isWall(gc + o.dx, gr + o.dy));
            const nonRev = dirs.filter((o) => !(o.dx === -g.dx && o.dy === -g.dy));
            const pool = nonRev.length ? nonRev : dirs;
            if (pool.length) {
              const pick = pool[Math.floor(Math.random() * pool.length)];
              g.dx = pick.dx; g.dy = pick.dy;
            }
          }
          if (s.player.invuln <= 0 && Math.hypot(s.player.x - g.x, s.player.y - g.y) < 30) {
            sfx('err');
            s.lives = Math.max(0, s.lives - 1);
            s.player.invuln = 2.4;
            pushGuards();
            updateHud();
            spawnParticles(s.particles, s.player.x, s.player.y, '#C4441F', 10);
            statusEl.className = 'mz-status is-wrong';
            statusEl.textContent = 'أمسك بك التهديد! واصل التحرك بدرع الحماية';
            if (s.lives <= 0) { s.roundLocked = true; later(finish, 650); }
          }
        });

        const pc = Math.floor(s.player.x / TW); const pr = Math.floor(s.player.y / TH);
        const ci = CHAMBERS.findIndex((ch) => ch.col === pc && ch.row === pr);
        if (ci !== -1 && !s.locked.has(ci)) {
          clearRoute();
          const q = questions[s.idx];
          if (ci === q.correct) {
            s.roundLocked = true;
            s.score++;
            s.points += 100;
            sfx('ok');
            updateHud();
            spawnParticles(s.particles, s.player.x, s.player.y, '#2E7D32', 18);
            s.popups.push({ x: s.player.x, y: s.player.y - 26, text: '+100', color: '#15803D', life: 1.0, maxLife: 1.0 });
            statusEl.className = 'mz-status is-correct';
            statusEl.textContent = `أحسنت! الإجابة: ${q.choices[q.correct]}`;
            later(() => {
              if (s.idx + 1 >= questions.length) finish();
              else loadQ(s.idx + 1);
            }, 620);
          } else {
            s.locked.add(ci);
            legendBtns[ci].classList.add('is-locked');
            legendBtns[ci].disabled = true;
            sfx('err');
            s.lives = Math.max(0, s.lives - 1);
            updateHud();
            statusEl.className = 'mz-status is-wrong';
            statusEl.textContent = `غرفة «${q.choices[ci]}» غير صحيحة — اختر غرفة أخرى`;
            if (s.lives <= 0) { s.roundLocked = true; later(finish, 650); }
          }
        }
      };

      const render = (dt, time) => {
        const ctx = stage && stage.ctx;
        if (!ctx) return;
        ctx.clearRect(0, 0, LW, LH);

        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#FAF5E8' : '#F3EBDC';
            ctx.fillRect(c * TW, r * TH, TW, TH);
          }
        }

        if (s.path.length) {
          ctx.fillStyle = 'rgba(21, 101, 192, 0.28)';
          s.path.forEach((wp) => {
            ctx.beginPath(); ctx.arc(wp.x, wp.y, 5, 0, Math.PI * 2); ctx.fill();
          });
        }

        CHAMBERS.forEach((ch, idx) => {
          const locked = s.locked.has(idx);
          const cx = ch.col * TW + TW / 2;
          const cy = ch.row * TH + TH / 2;
          const pulse = locked ? 0 : Math.sin(time * 3.5 + idx) * 2.5;
          drawRoundedRect(ctx, ch.col * TW + 4 - pulse * 0.5, ch.row * TH + 4 - pulse * 0.5, TW - 8 + pulse, TH - 8 + pulse, 12);
          ctx.fillStyle = locked ? '#E7E1D8' : ch.bg;
          ctx.fill();
          ctx.lineWidth = s.targetIdx === idx ? 3.5 : 2.6;
          ctx.strokeStyle = locked ? '#9CA3AF' : ch.color;
          ctx.stroke();
          if (!locked && art.portalCoin) ctx.drawImage(art.portalCoin, cx - 22, cy - 10, 20, 20);
          ctx.direction = 'rtl';
          ctx.fillStyle = locked ? '#6B7280' : ch.color;
          ctx.font = `800 18px ${GAME_FONT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ch.label, !locked && art.portalCoin ? cx + 10 : cx, cy + 1);
        });

        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (!isWall(c, r)) continue;
            const x = c * TW; const y = r * TH;
            const border = r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1;
            const img = border ? art.wallStone : art.wallBrick;
            if (r + 1 < ROWS && !isWall(c, r + 1)) {
              ctx.fillStyle = 'rgba(27, 36, 48, 0.14)';
              ctx.fillRect(x, y + TH, TW, 5);
            }
            if (img) ctx.drawImage(img, x + 1, y + 1, TW - 2, TH - 2);
          }
        }

        s.guards.forEach((g, idx) => {
          const fa = Math.floor(time * 6 + idx) % 2 === 0;
          const img = g.kind === 'fire' ? (fa ? art.fireA : art.fireB)
            : g.kind === 'spike' ? (fa ? art.spikeA : art.spikeB)
              : (fa ? art.beeA : art.beeB);
          ctx.save();
          ctx.fillStyle = 'rgba(27, 36, 48, 0.2)';
          ctx.beginPath(); ctx.ellipse(g.x, g.y + 15, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.translate(g.x, g.y + Math.sin(time * 8 + idx) * 2);
          if (g.dx > 0) ctx.scale(-1, 1);
          if (img && img.naturalWidth) {
            const gh = 38;
            const gw = gh * (img.naturalWidth / Math.max(1, img.naturalHeight));
            ctx.drawImage(img, -gw / 2, -gh / 2, gw, gh);
          }
          ctx.restore();
        });

        if (s.player.invuln > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(s.player.x, s.player.y, 24 + Math.sin(time * 10) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        const moving = s.player.dx !== 0 || s.player.dy !== 0;
        const rImg = moving ? (Math.floor(time * 8) % 2 ? art.rRun1 : art.rRun0) : art.rIdle;
        ctx.save();
        if (s.player.invuln > 0) ctx.globalAlpha = 0.72 + 0.28 * Math.sin(time * 14);
        ctx.translate(s.player.x, s.player.y + 20);
        if (!s.player.facingRight) ctx.scale(-1, 1);
        if (rImg && rImg.naturalWidth) {
          const h = 44; const w = h * (rImg.naturalWidth / rImg.naturalHeight);
          ctx.drawImage(rImg, -w / 2, -h, w, h);
        }
        ctx.restore();

        updateAndDrawParticles(ctx, s.particles, dt);
        s.popups.forEach((pop) => {
          ctx.save();
          ctx.direction = 'ltr';
          ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
          ctx.font = `800 20px ${GAME_FONT}`;
          ctx.textAlign = 'center';
          ctx.lineWidth = 4; ctx.strokeStyle = '#FFFFFF';
          ctx.strokeText(pop.text, pop.x, pop.y);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, pop.x, pop.y);
          ctx.restore();
        });
      };

      updateHud();
      loadQ(0);
      loop = createGameLoop(update, render);
      loop.start();
      registerActive('malware', 8, stopAll);
    }

    renderStart();
  }

  /* =========================================================================
     GAME 3 (Page 10): PENALTY SHOOTOUT — Qafza `penalty` (Unit 3: Phishing)
     ========================================================================= */
  function mountPhishingHunterGame(container) {
    if (!container) return;
    const questions = [
      { prompt: 'مكالمة هاتفية تنتحل موظف البنك لطلب رمز OTP تسمى:', choices: ['رسالة إعلانية', 'النسخ السحابي', 'التصيد الصوتي', 'تحديث النظام'], correct: 2 },
      { prompt: 'التحقق من صدور البريد عن الخادم المعتمد للنطاق يتم عبر:', choices: ['SPF / DKIM', 'JPEG / PNG', 'PDF / DOC', 'HDMI / USB'], correct: 0 },
      { prompt: 'استبدال حرف l بالرقم 1 في النطاق (paypa1.com) يسمى هجوم:', choices: ['النسخ المتكرر', 'الشهادة الآمنة', 'القفل الرقمي', 'التشابه البصري'], correct: 3 },
      { prompt: 'رسالة نصية SMS تزعم وجود جائزة أو شحنة معلّقة هي:', choices: ['جدار حماية', 'تصيد SMS', 'مصادقة ثنائية', 'تشفير متماثل'], correct: 1 },
      { prompt: 'أفضل طريقة آمنة لمعرفة وجهة رابط داخل بريد قبل النقر عليه:', choices: ['تمرير المؤشر', 'النقر السريع', 'إعادة توجيهه', 'حفظ المرفق'], correct: 0 },
      { prompt: 'تصيد موجه بدقة لشخص محدد باستخدام بياناته الفعلية يسمى:', choices: ['البريد الجماعي', 'التصفح الآمن', 'التصيد الموجّه', 'الفحص الدوري'], correct: 2 },
    ];
    const LW = 1000;
    const LH = 540;
    const BALL_START = { x: 500, y: 472, size: 68 };
    const KEEPER_Y = 352;
    const CORNERS = [
      { x: 312, y: 222, side: -1, color: '#2563EB' },
      { x: 688, y: 222, side: 1, color: '#DC2626' },
      { x: 312, y: 316, side: -1, color: '#16A34A' },
      { x: 688, y: 316, side: 1, color: '#D97706' },
    ];

    container.innerHTML = `
      <div class="panel panel-game arcade-panel" data-print-compact="true" id="game-phish-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I('gamepad', 17)} <span>ركلات الترجيح: كشف خدع التصيد الإلكتروني</span></span>
          <div class="game-hud" id="game-phish-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">لعبة ركلات الترجيح لكشف قنوات التصيد وآليات التحقق البريدي متاحة في النسخة التفاعلية.</p>
          <div id="game-phish-stage"></div>
        </div>
      </div>`;

    const hudEl = container.querySelector('#game-phish-hud');
    const stageEl = container.querySelector('#game-phish-stage');
    let loop = null;
    let stage = null;
    let boardAc = null;
    let timers = [];
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

    const stopAll = () => {
      if (loop) { loop.stop(); loop = null; }
      clearTimers();
      if (boardAc) { boardAc.abort(); boardAc = null; }
      if (stage) { stage.destroy(); stage = null; }
      unregisterActive('phishing');
    };

    const previewHtml = `
      <div class="preview-stadium">
        <img src="../assets/games/penalty/bg-stadium.jpg" alt="ملعب ركلات الترجيح" class="preview-bg" />
        <img src="../assets/games/penalty/keeper-idle.png" alt="حارس المرمى" class="preview-keeper" />
        <img src="../assets/games/penalty/ball.png" alt="كرة قدم" class="preview-ball" />
      </div>`;

    const renderStart = () => {
      stopAll();
      hudEl.innerHTML = fsBtnHtml('phishing');
      bindFsButton(container.querySelector('#game-phish-card'), 'phishing');
      stageEl.innerHTML = arcadeStartCard(
        'phishing',
        previewHtml,
        'ركلات الترجيح: كشف خدع التصيد',
        'صوّب الكرة نحو زاوية المرمى التي تحمل الإجابة الصحيحة لأساليب الهندسة الاجتماعية والتحقق البريدي.',
        'تحكم: انقر على الزاوية أو اضغط مفاتيح 1–4'
      );
      stageEl.querySelector('[data-game-start="phishing"]').addEventListener('click', startGame);
    };

    async function startGame() {
      stopAll();
      sfx('click');
      const [bg, keeperIdle, keeperDive, ball] = await Promise.all([
        loadImg('../assets/games/penalty/bg-stadium.jpg'),
        loadImg('../assets/games/penalty/keeper-idle.png'),
        loadImg('../assets/games/penalty/keeper-dive.png'),
        loadImg('../assets/games/penalty/ball.png'),
      ]);
      const art = { bg, keeperIdle, keeperDive, ball };
      boardAc = new AbortController();
      const signal = boardAc.signal;

      const s = {
        idx: 0, score: 0, points: 0, lives: 3,
        state: 'aiming', locked: false, hovered: -1,
        kickT: 0, targetIdx: -1, isGoal: false,
        ball: { x: BALL_START.x, y: BALL_START.y, size: BALL_START.size, rot: 0 },
        trail: [],
        keeper: { x: 500, y: KEEPER_Y, diving: false, dir: 1, tx: 500, ty: KEEPER_Y },
        particles: [], popups: [], shakeT: 0,
      };

      stageEl.innerHTML = `
        <div class="pen-board">
          <div class="pen-banner-status" id="pen-status" hidden aria-live="polite"></div>
          <section class="pen-prompt-overlay" aria-label="سؤال الركلة">
            <div class="pen-prompt-meta">
              <span class="pen-step-badge" id="pen-step"></span>
              <h4 class="pen-prompt-text" id="pen-prompt"></h4>
            </div>
          </section>
          <div class="pen-canvas-mount" id="pen-canvas-mount"></div>
          <div class="pen-control-hint" id="pen-hint">صوّب الكرة بالنقر على الزاوية الصحيحة أو مفاتيح 1–4</div>
        </div>`;

      const statusEl = stageEl.querySelector('#pen-status');
      const stepEl = stageEl.querySelector('#pen-step');
      const promptEl = stageEl.querySelector('#pen-prompt');
      const hintEl = stageEl.querySelector('#pen-hint');
      stage = createCanvasStage(stageEl.querySelector('#pen-canvas-mount'), LW, LH, 'ساحة ركلات الترجيح');

      const updateHud = () => {
        hudEl.innerHTML = `${hudMarkup('phishing', s.score, questions.length, s.points)}<span class="game-hearts">${heartsHtml(s.lives, 3)}</span>`;
        hudEl.querySelector('[data-game-exit="phishing"]')?.addEventListener('click', renderStart);
        bindFsButton(container.querySelector('#game-phish-card'), 'phishing');
      };

      const finish = () => {
        stopAll();
        stageEl.innerHTML = arcadeEndCard('phishing', s.score, questions.length, s.points);
        hudEl.innerHTML = `<span class="game-stat" data-game-score="phishing">${AR_NUM(s.score)}/${AR_NUM(questions.length)}</span><span class="game-pts">${AR_NUM(s.points)} ن</span>`;
        stageEl.querySelector('[data-game-restart="phishing"]')?.addEventListener('click', startGame);
      };

      const loadQ = (idx) => {
        const q = questions[idx];
        if (!q) { finish(); return; }
        s.idx = idx; s.state = 'aiming'; s.locked = false; s.kickT = 0; s.hovered = -1;
        s.ball = { x: BALL_START.x, y: BALL_START.y, size: BALL_START.size, rot: 0 };
        s.trail = [];
        s.keeper = { x: 500, y: KEEPER_Y, diving: false, dir: 1, tx: 500, ty: KEEPER_Y };
        statusEl.hidden = true;
        stepEl.textContent = `الركلة ${AR_NUM(idx + 1)} من ${AR_NUM(questions.length)}`;
        promptEl.textContent = q.prompt;
      };

      const hitTest = (px, py) => {
        for (let i = 0; i < CORNERS.length; i++) {
          if (Math.abs(px - CORNERS[i].x) <= 106 && Math.abs(py - CORNERS[i].y) <= 44) return i;
        }
        return -1;
      };

      const shoot = (idx) => {
        if (s.state !== 'aiming' || s.locked) return;
        hintEl.classList.add('is-faded');
        s.state = 'kicking'; s.locked = true; s.kickT = 0; s.targetIdx = idx;
        s.isGoal = idx === questions[s.idx].correct;
        s.trail = [];
        sfx('jump');
        const c = CORNERS[idx];
        s.keeper.diving = true;
        s.keeper.dir = s.isGoal ? -c.side : c.side;
        s.keeper.tx = 500 + s.keeper.dir * (s.isGoal ? 165 : 148);
        s.keeper.ty = c.y + (s.isGoal ? 26 : 6);
      };

      const resolveKick = () => {
        s.state = 'result';
        const c = CORNERS[s.targetIdx];
        if (s.isGoal) {
          s.score++; s.points += 100;
          sfx('ok');
          updateHud();
          statusEl.textContent = 'هدف رائع! إجابة صحيحة';
          statusEl.className = 'pen-banner-status is-correct';
          statusEl.hidden = false;
          spawnParticles(s.particles, c.x, c.y, '#FACC15', 20);
          spawnParticles(s.particles, c.x, c.y, '#22C55E', 14);
          s.popups.push({ x: c.x, y: c.y - 24, text: 'هدف! +100', color: '#15803D', life: 1.0 });
        } else {
          sfx('err');
          s.lives = Math.max(0, s.lives - 1);
          s.shakeT = 0.28;
          updateHud();
          statusEl.textContent = 'تصدّى لها الحارس! حاول في الركلة التالية';
          statusEl.className = 'pen-banner-status is-wrong';
          statusEl.hidden = false;
          spawnParticles(s.particles, c.x, c.y, '#EF4444', 14);
          s.popups.push({ x: c.x, y: c.y - 24, text: 'صدّها الحارس!', color: '#B91C1C', life: 1.0 });
          if (s.lives <= 0) { later(finish, 780); return; }
        }
        later(() => {
          if (s.idx + 1 >= questions.length) finish();
          else loadQ(s.idx + 1);
        }, 900);
      };

      stage.canvas.addEventListener('pointermove', (e) => {
        const pt = stage.getLogicalPoint(e.clientX, e.clientY);
        s.hovered = hitTest(pt.x, pt.y);
        stage.canvas.classList.toggle('is-hovering', s.hovered !== -1 && s.state === 'aiming');
      }, { signal });
      stage.canvas.addEventListener('pointerdown', (e) => {
        const pt = stage.getLogicalPoint(e.clientX, e.clientY);
        const idx = hitTest(pt.x, pt.y);
        if (idx !== -1) shoot(idx);
      }, { signal });
      document.addEventListener('keydown', (e) => {
        if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
        if (e.key >= '1' && e.key <= '4' && !e.altKey && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          shoot(Number(e.key) - 1);
        }
      }, { signal });

      const update = (dt, time) => {
        if (s.state === 'aiming') {
          s.keeper.x = 500 + Math.sin(time * 2.2) * 32;
          s.keeper.y = KEEPER_Y;
        } else if (s.state === 'kicking') {
          s.kickT = Math.min(1, s.kickT + dt * 2.5);
          const ease = 1 - Math.pow(1 - s.kickT, 2);
          const t = CORNERS[s.targetIdx];
          s.ball.x = BALL_START.x + (t.x - BALL_START.x) * ease;
          s.ball.y = BALL_START.y + (t.y - BALL_START.y) * ease - Math.sin(s.kickT * Math.PI) * 58;
          s.ball.size = BALL_START.size + (34 - BALL_START.size) * ease;
          s.ball.rot += dt * 15;
          s.trail.push({ x: s.ball.x, y: s.ball.y, r: s.ball.size * 0.34, life: 0.25 });
          s.keeper.x += (s.keeper.tx - s.keeper.x) * Math.min(1, dt * 8.5);
          s.keeper.y += (s.keeper.ty - s.keeper.y) * Math.min(1, dt * 8.5);
          if (s.kickT >= 1) resolveKick();
        } else if (s.state === 'result' && !s.isGoal) {
          s.ball.y += 120 * dt;
          s.ball.x += s.keeper.dir * 140 * dt;
        }
        for (let i = s.trail.length - 1; i >= 0; i--) {
          s.trail[i].life -= dt;
          if (s.trail[i].life <= 0) s.trail.splice(i, 1);
        }
        for (let i = s.popups.length - 1; i >= 0; i--) {
          s.popups[i].life -= dt; s.popups[i].y -= 34 * dt;
          if (s.popups[i].life <= 0) s.popups.splice(i, 1);
        }
        if (s.shakeT > 0) s.shakeT = Math.max(0, s.shakeT - dt);
      };

      const render = (dt, time) => {
        const ctx = stage && stage.ctx;
        if (!ctx) return;
        ctx.save();
        if (s.shakeT > 0) {
          const mag = (s.shakeT / 0.28) * 6;
          ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
        }
        if (art.bg) ctx.drawImage(art.bg, 0, 0, LW, LH);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.beginPath(); ctx.ellipse(s.keeper.x, 384, s.keeper.diving ? 64 : 38, 11, 0, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(s.keeper.x, s.keeper.y);
        if (s.keeper.diving) {
          if (s.keeper.dir < 0) ctx.scale(-1, 1);
          if (art.keeperDive) ctx.drawImage(art.keeperDive, -108, -58, 216, 116);
        } else if (art.keeperIdle) {
          ctx.drawImage(art.keeperIdle, -64, -102 + Math.sin(time * 4) * 2.5, 128, 158);
        }
        ctx.restore();

        const q = questions[s.idx];
        CORNERS.forEach((c, idx) => {
          const hov = idx === s.hovered && s.state === 'aiming';
          const sel = idx === s.targetIdx && s.state !== 'aiming';
          ctx.save();
          ctx.translate(c.x, c.y);
          if (hov || sel) ctx.scale(1.06, 1.06);
          ctx.fillStyle = hov ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.22)';
          ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
          drawRoundedRect(ctx, -93, -32, 186, 64, 14);
          ctx.fillStyle = 'rgba(255, 253, 245, 0.96)';
          ctx.fill();
          ctx.lineWidth = hov || sel ? 4 : 3;
          ctx.strokeStyle = sel && s.state === 'result' ? (s.isGoal ? '#16A34A' : '#DC2626') : c.color;
          ctx.stroke();

          ctx.fillStyle = c.color;
          ctx.beginPath(); ctx.arc(81, -20, 13, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
          ctx.direction = 'ltr'; ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 13px ${GAME_FONT}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(idx + 1), 81, -19);

          ctx.direction = 'rtl'; ctx.fillStyle = '#1B2430';
          ctx.font = `800 18px ${GAME_FONT}`;
          const lines = wrapArabicLines(ctx, q.choices[idx], 158);
          if (lines.length === 1) ctx.fillText(lines[0], -4, 2);
          else { ctx.fillText(lines[0], -4, -9); ctx.fillText(lines[1], -4, 12); }
          ctx.restore();
        });

        s.trail.forEach((tr) => {
          ctx.save(); ctx.globalAlpha = Math.max(0, (tr.life / 0.25) * 0.48);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        if (s.state === 'aiming') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
          ctx.beginPath(); ctx.ellipse(BALL_START.x, BALL_START.y + 30, 32, 9, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.save();
        ctx.translate(s.ball.x, s.ball.y);
        ctx.rotate(s.ball.rot);
        if (art.ball) ctx.drawImage(art.ball, -s.ball.size / 2, -s.ball.size / 2, s.ball.size, s.ball.size);
        ctx.restore();

        updateAndDrawParticles(ctx, s.particles, dt);
        s.popups.forEach((p) => {
          ctx.save();
          ctx.direction = 'rtl';
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.font = `800 30px ${GAME_FONT}`;
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6;
          ctx.strokeText(p.text, p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        });
        ctx.restore();
      };

      updateHud();
      loadQ(0);
      loop = createGameLoop(update, render);
      loop.start();
      registerActive('phishing', 10, stopAll);
    }

    renderStart();
  }

  /* =========================================================================
     GAME 4 (Page 11): TURBO RALLY RACING — Qafza `racing` (Unit 4: Defenses)
     ========================================================================= */
  function mountFirewallGuardGame(container) {
    if (!container) return;
    const questions = [
      { prompt: 'ما التقنية التي تنشئ نفقاً مشفراً لحماية الاتصال على واي فاي عام؟', choices: ['HTTP فقط', 'نفق VPN', 'التصفح الخفي', 'مجلد مشترك'], correct: 1 },
      { prompt: 'تصفية حزم الشبكة ومنع المنافذ غير المصرح بها وظيفة:', choices: ['محرك البحث', 'قارئ PDF', 'النسخ اليدوي', 'جدار الحماية'], correct: 3 },
      { prompt: 'أفضل بديل عملي أكثر أماناً من رسائل SMS للمصادقة الثنائية:', choices: ['TOTP / FIDO2', 'تاريخ الميلاد', 'اسم المستخدم', 'رقم الهاتف'], correct: 0 },
      { prompt: 'تحليل سلوك العمليات وعزل الملف الخبيث على الجهاز مهام:', choices: ['التصحيح التلقائي', 'شاشة التوقف', 'أنظمة EDR', 'بطاقة الشبكة'], correct: 2 },
      { prompt: 'البروتوكول المشفّر الذي يحمي بياناتك أثناء التصفح وإرسال النماذج:', choices: ['FTP', 'HTTPS / TLS', 'HTTP', 'Telnet'], correct: 1 },
      { prompt: 'عدم استخدام حساب المدير أثناء التصفح اليومي يطبق مبدأ:', choices: ['مشاركة الحساب', 'حذف النسخ', 'كلمة واحدة', 'الامتياز الأقل'], correct: 3 },
    ];
    const LW = 1000;
    const LH = 540;
    const HORIZON_Y = 214;
    const TOP_HALF = 250;
    const BOT_HALF = 455;
    const CAR_Y = 446;
    const ACCENTS = ['#DC2626', '#2563EB', '#D97706', '#16A34A'];
    const halfAt = (y) => TOP_HALF + (BOT_HALF - TOP_HALF) * Math.max(0, Math.min(1, (y - HORIZON_Y) / (LH - HORIZON_Y)));
    const laneCenter = (lane, y) => { const hw = halfAt(y); return 500 - hw + hw * 2 * ((lane + 0.5) / 4); };

    container.innerHTML = `
      <div class="panel panel-game arcade-panel" data-print-compact="true" id="game-fw-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I('gamepad', 17)} <span>سباق السيارات: بوابات الدفاع الشبكي</span></span>
          <div class="game-hud" id="game-fw-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">لعبة سباق السيارات لمراجعة VPN وجدار الحماية وEDR والمصادقة الثنائية متاحة في النسخة التفاعلية.</p>
          <div id="game-fw-stage"></div>
        </div>
      </div>`;

    const hudEl = container.querySelector('#game-fw-hud');
    const stageEl = container.querySelector('#game-fw-stage');
    let loop = null;
    let stage = null;
    let boardAc = null;
    let timers = [];
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

    const stopAll = () => {
      if (loop) { loop.stop(); loop = null; }
      clearTimers();
      if (boardAc) { boardAc.abort(); boardAc = null; }
      if (stage) { stage.destroy(); stage = null; }
      unregisterActive('firewall');
    };

    const previewHtml = `
      <div class="preview-rally">
        <img src="../assets/games/racing/bg-rally.jpg" alt="مضمار سباق السيارات" class="preview-bg" />
        <img src="../assets/games/racing/gate-arch.png" alt="بوابة اختيار المسار" class="preview-arch" />
        <img src="../assets/games/racing/car.png" alt="سيارة السباق" class="preview-car" />
      </div>`;

    const renderStart = () => {
      stopAll();
      hudEl.innerHTML = fsBtnHtml('firewall');
      bindFsButton(container.querySelector('#game-fw-card'), 'firewall');
      stageEl.innerHTML = arcadeStartCard(
        'firewall',
        previewHtml,
        'سباق السيارات: بوابات الدفاع',
        'وجّه سيارة السباق نحو المسار الذي يحمل تقنية الحماية الصحيحة واعبر البوابة بسرعة التيربو.',
        'تحكم: انقر المسار أو الأسهم ←→ أو مفاتيح 1–4 (مسافة للتسريع)'
      );
      stageEl.querySelector('[data-game-start="firewall"]').addEventListener('click', startGame);
    };

    async function startGame() {
      stopAll();
      sfx('click');
      const [bg, car, gateArch, cone] = await Promise.all([
        loadImg('../assets/games/racing/bg-rally.jpg'),
        loadImg('../assets/games/racing/car.png'),
        loadImg('../assets/games/racing/gate-arch.png'),
        loadImg('../assets/games/racing/cone.png'),
      ]);
      const art = { bg, car, gateArch, cone };
      boardAc = new AbortController();
      const signal = boardAc.signal;

      const s = {
        idx: 0, score: 0, points: 0, lives: 3,
        targetLane: 1, carLane: 1, carTilt: 0,
        roadScroll: 0, gateZ: 0.04, waveActive: true,
        boosting: false, locked: false, keys: new Set(),
        particles: [], popups: [], shakeT: 0,
      };

      stageEl.innerHTML = `
        <div class="rac-board">
          <div class="rac-banner-status" id="rac-status" hidden aria-live="polite"></div>
          <section class="rac-prompt-overlay" aria-label="سؤال الجولة">
            <div class="rac-prompt-meta">
              <span class="rac-step-badge" id="rac-step"></span>
              <h4 class="rac-prompt-text" id="rac-prompt"></h4>
            </div>
          </section>
          <div class="rac-canvas-mount" id="rac-canvas-mount"></div>
          <div class="rac-control-hint" id="rac-hint">اختر المسار الصحيح بالنقر عليه أو بالأسهم ←→ أو مفاتيح 1–4 (مسافة للتسريع)</div>
        </div>`;

      const statusEl = stageEl.querySelector('#rac-status');
      const stepEl = stageEl.querySelector('#rac-step');
      const promptEl = stageEl.querySelector('#rac-prompt');
      const hintEl = stageEl.querySelector('#rac-hint');
      stage = createCanvasStage(stageEl.querySelector('#rac-canvas-mount'), LW, LH, 'مضمار سباق السيارات');

      const updateHud = () => {
        hudEl.innerHTML = `${hudMarkup('firewall', s.score, questions.length, s.points)}<span class="game-hearts">${heartsHtml(s.lives, 3)}</span>`;
        hudEl.querySelector('[data-game-exit="firewall"]')?.addEventListener('click', renderStart);
        bindFsButton(container.querySelector('#game-fw-card'), 'firewall');
      };

      const finish = () => {
        stopAll();
        stageEl.innerHTML = arcadeEndCard('firewall', s.score, questions.length, s.points);
        hudEl.innerHTML = `<span class="game-stat" data-game-score="firewall">${AR_NUM(s.score)}/${AR_NUM(questions.length)}</span><span class="game-pts">${AR_NUM(s.points)} ن</span>`;
        stageEl.querySelector('[data-game-restart="firewall"]')?.addEventListener('click', startGame);
      };

      const loadQ = (idx) => {
        const q = questions[idx];
        if (!q) { finish(); return; }
        s.idx = idx; s.gateZ = 0.04; s.waveActive = true; s.locked = false; s.boosting = false;
        statusEl.hidden = true;
        stepEl.textContent = `الجولة ${AR_NUM(idx + 1)} من ${AR_NUM(questions.length)}`;
        promptEl.textContent = q.prompt;
      };

      const resolveGate = () => {
        s.waveActive = false; s.locked = true; s.boosting = false;
        const q = questions[s.idx];
        const carX = laneCenter(s.carLane, CAR_Y);
        if (s.targetLane === q.correct) {
          s.score++; s.points += 100;
          sfx('ok');
          updateHud();
          statusEl.textContent = 'انطلاقة تيربو! إجابة صحيحة';
          statusEl.className = 'rac-banner-status is-correct';
          statusEl.hidden = false;
          spawnParticles(s.particles, carX, CAR_Y - 24, '#FACC15', 20);
          spawnParticles(s.particles, carX, CAR_Y - 24, '#22C55E', 14);
          s.popups.push({ x: carX, y: CAR_Y - 72, text: 'تيربو! +100', color: '#15803D', life: 0.95 });
        } else {
          sfx('err');
          s.lives = Math.max(0, s.lives - 1);
          s.shakeT = 0.3;
          updateHud();
          statusEl.textContent = `بوابة خاطئة — الصحيح: ${q.choices[q.correct]}`;
          statusEl.className = 'rac-banner-status is-wrong';
          statusEl.hidden = false;
          spawnParticles(s.particles, carX, CAR_Y - 12, '#F97316', 16);
          s.popups.push({ x: carX, y: CAR_Y - 72, text: 'انتبه!', color: '#B91C1C', life: 0.95 });
          if (s.lives <= 0) { later(finish, 750); return; }
        }
        later(() => {
          if (s.idx + 1 >= questions.length) finish();
          else loadQ(s.idx + 1);
        }, 850);
      };

      stage.canvas.addEventListener('pointerdown', (e) => {
        if (!s.waveActive || s.locked) return;
        const pt = stage.getLogicalPoint(e.clientX, e.clientY);
        const hw = halfAt(Math.max(HORIZON_Y + 40, pt.y));
        const rel = (pt.x - (500 - hw)) / (hw * 2);
        if (rel >= -0.05 && rel <= 1.05) {
          s.targetLane = Math.max(0, Math.min(3, Math.floor(Math.max(0, Math.min(0.999, rel)) * 4)));
          s.boosting = true;
          sfx('jump');
          hintEl.classList.add('is-faded');
        }
      }, { signal });

      document.addEventListener('keydown', (e) => {
        if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
        if (['ArrowLeft', 'a', 'A'].includes(e.key)) { e.preventDefault(); s.targetLane = Math.max(0, s.targetLane - 1); hintEl.classList.add('is-faded'); return; }
        if (['ArrowRight', 'd', 'D'].includes(e.key)) { e.preventDefault(); s.targetLane = Math.min(3, s.targetLane + 1); hintEl.classList.add('is-faded'); return; }
        if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); s.keys.add(e.key); s.boosting = true; hintEl.classList.add('is-faded'); return; }
        if (e.key >= '1' && e.key <= '4' && !e.altKey && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          s.targetLane = Number(e.key) - 1;
          s.boosting = true;
          sfx('jump');
          hintEl.classList.add('is-faded');
        }
      }, { signal });
      document.addEventListener('keyup', (e) => {
        s.keys.delete(e.key);
        if (!s.keys.size) s.boosting = false;
      }, { signal });

      const update = (dt) => {
        const boost = s.boosting ? 2.85 : 1.0;
        s.roadScroll += 290 * boost * dt;
        const diff = s.targetLane - s.carLane;
        s.carLane += diff * Math.min(1, dt * 11);
        s.carTilt = Math.max(-0.22, Math.min(0.22, diff * 0.24));
        if (s.waveActive) {
          s.gateZ += 0.14 * boost * dt;
          if (s.gateZ >= 0.92) { s.gateZ = 0.92; resolveGate(); }
        }
        for (let i = s.popups.length - 1; i >= 0; i--) {
          s.popups[i].life -= dt; s.popups[i].y -= 36 * dt;
          if (s.popups[i].life <= 0) s.popups.splice(i, 1);
        }
        if (s.shakeT > 0) s.shakeT = Math.max(0, s.shakeT - dt);
      };

      const render = (dt) => {
        const ctx = stage && stage.ctx;
        if (!ctx) return;
        ctx.save();
        if (s.shakeT > 0) {
          const mag = (s.shakeT / 0.3) * 7;
          ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
        }
        if (art.bg) ctx.drawImage(art.bg, 0, 0, LW, LH);

        const rg = ctx.createLinearGradient(0, HORIZON_Y, 0, LH);
        rg.addColorStop(0, '#64748B'); rg.addColorStop(1, '#475569');
        ctx.beginPath();
        ctx.moveTo(500 - TOP_HALF, HORIZON_Y); ctx.lineTo(500 + TOP_HALF, HORIZON_Y);
        ctx.lineTo(500 + BOT_HALF, LH); ctx.lineTo(500 - BOT_HALF, LH);
        ctx.closePath(); ctx.fillStyle = rg; ctx.fill();

        const phase = (s.roadScroll * 0.015) % 2;
        for (let i = 0; i < 14; i++) {
          const t0 = i / 14; const t1 = (i + 1) / 14;
          const y0 = HORIZON_Y + (LH - HORIZON_Y) * t0; const y1 = HORIZON_Y + (LH - HORIZON_Y) * t1;
          const hw0 = halfAt(y0); const hw1 = halfAt(y1);
          const c0 = 10 + 18 * t0; const c1 = 10 + 18 * t1;
          ctx.fillStyle = Math.floor(i - phase) % 2 === 0 ? '#DC2626' : '#FFFFFF';
          ctx.beginPath(); ctx.moveTo(500 - hw0 - c0, y0); ctx.lineTo(500 - hw0, y0); ctx.lineTo(500 - hw1, y1); ctx.lineTo(500 - hw1 - c1, y1); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(500 + hw0, y0); ctx.lineTo(500 + hw0 + c0, y0); ctx.lineTo(500 + hw1 + c1, y1); ctx.lineTo(500 + hw1, y1); ctx.closePath(); ctx.fill();
        }

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 3.5;
        for (let d = 1; d <= 3; d++) {
          const f = d / 4;
          ctx.save(); ctx.setLineDash([22, 24]); ctx.lineDashOffset = -s.roadScroll;
          ctx.beginPath(); ctx.moveTo(500 - TOP_HALF + TOP_HALF * 2 * f, HORIZON_Y); ctx.lineTo(500 - BOT_HALF + BOT_HALF * 2 * f, LH); ctx.stroke();
          ctx.restore();
        }

        if (art.cone) {
          for (let i = 0; i < 4; i++) {
            const z = ((s.roadScroll * 0.0022) + i * 0.25) % 1;
            const y = HORIZON_Y + (LH - HORIZON_Y) * Math.pow(z, 1.5);
            const hw = halfAt(y); const sz = 16 + 34 * z;
            ctx.drawImage(art.cone, 500 - hw - sz * 1.15 - 12, y - sz, sz * 0.85, sz);
            ctx.drawImage(art.cone, 500 + hw + sz * 0.3 + 12, y - sz, sz * 0.85, sz);
          }
        }

        const q = questions[s.idx];
        const z = Math.max(0, Math.min(1.05, s.gateZ));
        const gy = HORIZON_Y + 34 + (CAR_Y - 10 - (HORIZON_Y + 34)) * Math.pow(z, 1.35);
        const sc = 0.56 + 0.44 * z;
        const laneW = (halfAt(gy) * 2) / 4;

        q.choices.forEach((text, li) => {
          const cx = laneCenter(li, gy);
          const active = li === s.targetLane;
          const acc = ACCENTS[li];
          if (s.waveActive && active) {
            const bw = halfAt(CAR_Y) / 2; const bx = laneCenter(li, CAR_Y);
            ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
            ctx.beginPath();
            ctx.moveTo(cx - laneW / 2, gy); ctx.lineTo(cx + laneW / 2, gy);
            ctx.lineTo(bx + bw / 2, LH); ctx.lineTo(bx - bw / 2, LH);
            ctx.closePath(); ctx.fill();
          }
          ctx.save();
          ctx.translate(cx, gy);
          const aw = Math.max(88, laneW - 6); const ah = Math.max(54, 108 * sc);
          if (art.gateArch) ctx.drawImage(art.gateArch, -aw / 2, -ah + 16, aw, ah);
          const sw = Math.max(84, laneW - 10); const sh = Math.max(46, 56 * (0.76 + 0.24 * z));
          const sy = -ah + 6;
          drawRoundedRect(ctx, -sw / 2, sy, sw, sh, 10);
          ctx.fillStyle = 'rgba(255, 253, 245, 0.97)';
          ctx.fill();
          ctx.lineWidth = active ? 4 : 2.8; ctx.strokeStyle = acc; ctx.stroke();

          ctx.fillStyle = acc;
          ctx.beginPath(); ctx.arc(sw / 2 - 10, sy + 10, 11, 0, Math.PI * 2); ctx.fill();
          ctx.direction = 'ltr'; ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 12px ${GAME_FONT}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(li + 1), sw / 2 - 10, sy + 11);

          ctx.direction = 'rtl'; ctx.fillStyle = '#1B2430';
          ctx.font = `800 ${Math.round(14 + 4 * z)}px ${GAME_FONT}`;
          const lines = wrapArabicLines(ctx, text, sw - 18);
          if (lines.length === 1) ctx.fillText(lines[0], -2, sy + sh / 2 + 1);
          else { ctx.fillText(lines[0], -2, sy + sh / 2 - 8); ctx.fillText(lines[1], -2, sy + sh / 2 + 10); }
          ctx.restore();
        });

        const carX = laneCenter(s.carLane, CAR_Y);
        ctx.save();
        ctx.translate(carX, CAR_Y); ctx.rotate(s.carTilt);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
        ctx.beginPath(); ctx.ellipse(0, 46, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
        if (s.boosting && s.waveActive) {
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.ellipse(-18, 56, 8, 16 + Math.random() * 6, 0, 0, Math.PI * 2);
          ctx.ellipse(18, 56, 8, 16 + Math.random() * 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        if (art.car) ctx.drawImage(art.car, -44, -70, 88, 134);
        ctx.restore();

        updateAndDrawParticles(ctx, s.particles, dt);
        s.popups.forEach((p) => {
          ctx.save();
          ctx.direction = 'rtl';
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.font = `800 28px ${GAME_FONT}`;
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5;
          ctx.strokeText(p.text, p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        });
        ctx.restore();
      };

      updateHud();
      loadQ(0);
      loop = createGameLoop(update, render);
      loop.start();
      registerActive('firewall', 11, stopAll);
    }

    renderStart();
  }

  window.BookletGames = {
    GAME_META,
    hasActiveGame,
    mountCiaDefenderGame,
    mountMalwareRadarGame,
    mountPhishingHunterGame,
    mountFirewallGuardGame,
  };
})();
