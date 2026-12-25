/* 4 Playable Offline HTML5 Educational Games with score, shields, streaks & persistent medals */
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

  const GAME_META = {
    cia: { medalTitle: 'حارس مثلث الحماية', page: 5 },
    malware: { medalTitle: 'قائد الاستجابة للحوادث', page: 8 },
    phishing: { medalTitle: 'صائد الهندسة الاجتماعية', page: 10 },
    firewall: { medalTitle: 'مهندس الحماية العملية', page: 11 },
  };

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

  function gameShellHtml({ id, title, iconName, summaryText, printNote, extraClass }) {
    return `
      <div class="panel panel-game ${extraClass || ''}" data-print-compact="true" id="${id}-card">
        <div class="panel-head game-head">
          <span class="game-head-title">${I(iconName || 'gamepad', 17)} <span>${esc(title)}</span></span>
          <div class="game-hud" id="${id}-hud"></div>
        </div>
        <div class="panel-body">
          <p class="print-media-summary">${esc(printNote)}</p>
          <div class="game-stage" id="${id}-stage">
            <p class="prose" style="font-size:0.86rem; margin-block-end:0.5rem;">${esc(summaryText)}</p>
          </div>
        </div>
      </div>`;
  }

  /* Generic multi-round choice game engine */
  function createChoiceGame(container, cfg) {
    if (!container) return;
    container.innerHTML = gameShellHtml(cfg);
    const hudEl = container.querySelector(`#${cfg.id}-hud`);
    const stageEl = container.querySelector(`#${cfg.id}-stage`);

    let idx = 0;
    let score = 0;
    let lives = 3;
    let streak = 0;
    let locked = false;

    const updateHud = () => {
      hudEl.innerHTML = `
        <span class="game-stat" data-game-score="${cfg.key}">النقاط: ${AR_NUM(score)}/${AR_NUM(cfg.rounds.length)}</span>
        ${streak >= 2 ? `<span class="game-streak">تتابع ×${AR_NUM(streak)}</span>` : ''}
        <span class="game-hearts" aria-label="الدروع المتبقية ${AR_NUM(lives)} من ٣">${heartsHtml(lives, 3)}</span>`;
    };

    const renderEnd = () => {
      const won = score >= 4;
      persistGame(cfg.key, score, cfg.rounds.length);
      sfx(won ? 'done' : 'err');
      updateHud();
      stageEl.innerHTML = `
        <div class="game-finish ${won ? 'is-win' : 'is-retry'}">
          <div class="game-finish-icon">${I(won ? 'trophy' : 'shield', 28)}</div>
          <h4>${won ? `أحسنت! حصلت على وسام «${esc(GAME_META[cfg.key].medalTitle)}»` : 'أعد المحاولة لفتح الوسام'}</h4>
          <p class="prose" style="margin:0.25rem 0 0.75rem; font-size:0.88rem;">النتيجة: <strong>${AR_NUM(score)} من ${AR_NUM(cfg.rounds.length)}</strong> (${won ? 'تم حفظ الوسام في لوحة الأوسمة.' : 'تحتاج ٤ إجابات صحيحة على الأقل لنيل الوسام.'})</p>
          <button type="button" class="btn btn-primary btn-sm" data-game-restart="${cfg.key}">العب مجدداً</button>
        </div>`;
      stageEl.querySelector(`[data-game-restart="${cfg.key}"]`).addEventListener('click', restart);
    };

    const renderRound = () => {
      if (idx >= cfg.rounds.length || lives <= 0) {
        renderEnd();
        return;
      }
      locked = false;
      updateHud();
      const r = cfg.rounds[idx];
      const pct = Math.round((idx / cfg.rounds.length) * 100);
      stageEl.innerHTML = `
        <div class="game-progress-wrap">
          <span class="game-round-label">المهمة ${AR_NUM(idx + 1)} من ${AR_NUM(cfg.rounds.length)}</span>
          <div class="game-progress-track"><div class="game-progress-fill" style="inline-size:${pct}%;"></div></div>
        </div>
        ${cfg.renderBanner ? cfg.renderBanner(r, idx) : ''}
        <div class="game-prompt-box">${r.promptHtml}</div>
        <div class="game-options" data-game-opts="${cfg.key}">
          ${r.options.map((opt) => `
            <button type="button" class="btn btn-sm game-opt-btn" data-opt-val="${esc(opt.val)}">
              ${opt.icon ? I(opt.icon, 15) : ''} <span>${esc(opt.label)}</span>
            </button>`).join('')}
        </div>
        <div class="feedback-note game-fb" id="${cfg.id}-fb" aria-live="polite" style="display:none;"></div>
        <div class="game-actions" style="display:none;" id="${cfg.id}-next-wrap">
          <button type="button" class="btn btn-primary btn-sm" id="${cfg.id}-next">${idx + 1 >= cfg.rounds.length ? 'عرض النتيجة' : 'المهمة التالية'}</button>
        </div>`;

      const fbEl = stageEl.querySelector(`#${cfg.id}-fb`);
      const nextWrap = stageEl.querySelector(`#${cfg.id}-next-wrap`);
      const nextBtn = stageEl.querySelector(`#${cfg.id}-next`);

      stageEl.querySelectorAll('[data-opt-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const chosen = btn.dataset.optVal;
          const ok = chosen === r.answer;
          stageEl.querySelectorAll('[data-opt-val]').forEach((b) => {
            b.disabled = true;
            if (b.dataset.optVal === r.answer) b.classList.add('btn-emerald');
            else if (b === btn && !ok) b.classList.add('btn-crimson');
          });
          if (ok) {
            score++;
            streak++;
            sfx('ok');
            fbEl.className = 'feedback-note game-fb feedback-ok';
            fbEl.textContent = `✓ صحيح: ${r.explain}`;
          } else {
            lives = Math.max(0, lives - 1);
            streak = 0;
            sfx('err');
            fbEl.className = 'feedback-note game-fb feedback-err';
            fbEl.textContent = `✗ غير دقيق: ${r.explain}`;
          }
          fbEl.style.display = 'block';
          updateHud();
          nextWrap.style.display = 'flex';
          nextBtn.focus();
        });
      });

      nextBtn.addEventListener('click', () => {
        idx++;
        renderRound();
      });
    };

    const restart = () => {
      idx = 0;
      score = 0;
      lives = 3;
      streak = 0;
      renderRound();
    };

    renderRound();
  }

  /* Game 1 (Page 5): CIA Control Shield */
  function mountCiaDefenderGame(container) {
    const opts = [
      { val: 'C', label: 'السرية (C): تشفير AES / RBAC', icon: 'lock' },
      { val: 'I', label: 'السلامة (I): تجزئة SHA-256', icon: 'fingerprint' },
      { val: 'A', label: 'التوافر (A): صد DDoS وتوزيع أحمال', icon: 'network' },
    ];
    createChoiceGame(container, {
      id: 'game-cia',
      key: 'cia',
      iconName: 'shield',
      title: 'لعبة درع الكنترول: تحدي مثلث CIA',
      summaryText: 'اقرأ كل إنذار واختر الضلع المنتهك والآلية المناسبة لحماية المنصة.',
      printNote: 'لعبة درع الكنترول (٦ تحديات على مثلث CIA) متاحة في النسخة التفاعلية عبر رمز QR أسفل الصفحة.',
      rounds: [
        {
          promptHtml: '<strong>إنذار ١:</strong> فتح طالب ملف درجات زملائه من مجلد مشترك بلا كلمة مرور.',
          options: opts, answer: 'C',
          explain: 'انكشاف البيانات لغير المخولين انتهاك للسرية، ويُعالج بـ AES-256 وصلاحيات RBAC.',
        },
        {
          promptHtml: '<strong>إنذار ٢:</strong> تغيّرت درجة مشروع في ملف PDF أثناء إرساله عبر البريد دون علم اللجنة.',
          options: opts, answer: 'I',
          explain: 'التعديل غير المصرح به ينتهك السلامة، وتكشفه بصمة SHA-256 أو التوقيع الرقمي فوراً.',
        },
        {
          promptHtml: '<strong>إنذار ٣:</strong> تعطلت منصة الامتحانات ساعة الاختبار بسبب طوفان طلبات وهمية.',
          options: opts, answer: 'A',
          explain: 'منع الوصول وقت الحاجة ينتهك التوافر، ويُعالج بتوزيع الأحمال ومرشحات صد DDoS.',
        },
        {
          promptHtml: '<strong>إنذار ٤:</strong> استُبدل رقم الحساب البنكي داخل فاتورة إلكترونية قبل وصولها للمحاسب.',
          options: opts, answer: 'I',
          explain: 'تغيير محتوى الرسالة يضرب السلامة، ويكشفه التحقق بالبصمة التشفيرية والتوقيع الرقمي.',
        },
        {
          promptHtml: '<strong>إنذار ٥:</strong> قرأ زميل محادثاتك الخاصة لتركك حسابك مفتوحاً على جهاز المعمل.',
          options: opts, answer: 'C',
          explain: 'اطّلاع غير المصرح له على الأسرار انتهاك للسرية، ويُمنع بقفل الجلسة وتشفير القرص.',
        },
        {
          promptHtml: '<strong>إنذار ٦:</strong> انقطاع كامل لخادم المكتبة الرقمية لعدم وجود خادم بديل عند تعطل القرص.',
          options: opts, answer: 'A',
          explain: 'توقف الخدمة عند العطل انتهاك للتوافر، ويعالجه التكرار RAID والتحويل التلقائي Failover.',
        },
      ],
    });
  }

  /* Game 2 (Page 8): Malware Radar */
  function mountMalwareRadarGame(container) {
    createChoiceGame(container, {
      id: 'game-radar',
      key: 'malware',
      iconName: 'radar',
      extraClass: 'panel-radar',
      title: 'لعبة رادار التهديدات: شخّص العدو الرقمي',
      summaryText: 'حلّل البلاغ الملتقط على الرادار وحدّد فئة البرمجية الخبيثة بدقة.',
      printNote: 'لعبة رادار التهديدات (٦ بلاغات لتحليل البرمجيات الخبيثة) متاحة في النسخة التفاعلية عبر رمز QR.',
      renderBanner: (_r, idx) => `
        <div class="radar-strip" aria-hidden="true">
          <div class="radar-dial"><span class="radar-sweep"></span><span class="radar-blip"></span></div>
          <span class="radar-readout">بلاغ نشط #${AR_NUM(idx + 1)}</span>
        </div>`,
      rounds: [
        {
          promptHtml: '<strong>بلاغ:</strong> تغيرت امتدادات كل ملفات البحث وظهرت رسالة تطلب تحويلاً مالياً خلال ٤٨ ساعة.',
          options: [
            { val: 'ransomware', label: 'برمجية فدية (Ransomware)' },
            { val: 'adware', label: 'إعلانات متطفلة (Adware)' },
            { val: 'virus', label: 'فيروس ملفات (Virus)' },
            { val: 'worm', label: 'دودة شبكية (Worm)' },
          ],
          answer: 'ransomware',
          explain: 'تشفير الملفات مع ابتزاز مالي هو التوقيع الكلاسيكي لبرمجيات الفدية؛ اعزل الشبكة ولا تدفع.',
        },
        {
          promptHtml: '<strong>بلاغ:</strong> استهلكت حركة الشبكة بالكامل داخل ٢٠ جهازاً بالمعمل خلال دقائق دون نقر أي مستخدم.',
          options: [
            { val: 'trojan', label: 'حصان طروادة (Trojan)' },
            { val: 'worm', label: 'دودة شبكية (Worm)' },
            { val: 'spyware', label: 'برنامج تجسس (Spyware)' },
            { val: 'rootkit', label: 'مجموعة جذور (Rootkit)' },
          ],
          answer: 'worm',
          explain: 'الديدان مستقلة وتنتشر ذاتياً عبر ثغرات الشبكة دون تدخل بشري.',
        },
        {
          promptHtml: '<strong>بلاغ:</strong> بعد تثبيت أداة مجانية «لتسريع الفيديو»، فُتح منفذ تحكم عن بُعد واختُرق الحساب.',
          options: [
            { val: 'adware', label: 'إعلانات متطفلة (Adware)' },
            { val: 'trojan', label: 'حصان طروادة (Trojan)' },
            { val: 'worm', label: 'دودة شبكية (Worm)' },
            { val: 'virus', label: 'فيروس (Virus)' },
          ],
          answer: 'trojan',
          explain: 'تتنكر أحصنة طروادة في هيئة برامج مفيدة لفتح أبواب خلفية (Backdoors).',
        },
        {
          promptHtml: '<strong>بلاغ:</strong> عملية مخفية تسجل كل ضغطات لوحة المفاتيح ولقطات الشاشة وتُرسلها لخادم خارجي.',
          options: [
            { val: 'spyware', label: 'تجسس ومسجّل مفاتيح (Spyware)' },
            { val: 'worm', label: 'دودة شبكية (Worm)' },
            { val: 'ransomware', label: 'فدية (Ransomware)' },
            { val: 'adware', label: 'إعلانات متطفلة (Adware)' },
          ],
          answer: 'spyware',
          explain: 'برامج التجسس ومسجّلات المفاتيح تسرق كلمات المرور والحسابات بصمت في الخلفية.',
        },
        {
          promptHtml: '<strong>بلاغ:</strong> تختفي البرمجية داخل نواة النظام (Kernel) وتُظهر فحصاً «نظيفاً» رغم استمرار الاختراق.',
          options: [
            { val: 'adware', label: 'إعلانات متطفلة (Adware)' },
            { val: 'virus', label: 'فيروس (Virus)' },
            { val: 'rootkit', label: 'مجموعة جذور (Rootkit)' },
            { val: 'trojan', label: 'حصان طروادة (Trojan)' },
          ],
          answer: 'rootkit',
          explain: 'تخترق Rootkits النواة لإخفاء نفسها وتعطيل أدوات الكشف التقليدية.',
        },
        {
          promptHtml: '<strong>بلاغ:</strong> متصفح بطيء تملؤه نوافذ منبثقة تجارية بعد تثبيت إضافة مجانية غير موثوقة.',
          options: [
            { val: 'ransomware', label: 'فدية (Ransomware)' },
            { val: 'adware', label: 'إعلانات متطفلة (Adware)' },
            { val: 'rootkit', label: 'مجموعة جذور (Rootkit)' },
            { val: 'worm', label: 'دودة شبكية (Worm)' },
          ],
          answer: 'adware',
          explain: 'تفرض برامج Adware الإعلانات وتتبع التصفح وتُزال بحذف البرنامج والإضافات وإعادة ضبط المتصفح.',
        },
      ],
    });
  }

  /* Game 3 (Page 10): Phishing Hunter */
  function mountPhishingHunterGame(container) {
    const opts = [
      { val: 'phish', label: 'تصيد احتيالي', icon: 'alert' },
      { val: 'safe', label: 'رسالة آمنة وموثوقة', icon: 'check' },
    ];
    createChoiceGame(container, {
      id: 'game-phish',
      key: 'phishing',
      iconName: 'hook',
      title: 'لعبة صائد التصيد (Phishing Hunter)',
      summaryText: 'افحص الرسائل الست واختم كل رسالة: آمنة أم محاولة تصيد؟',
      printNote: 'لعبة صائد التصيد (٦ رسائل واقعية للفحص والتصنيف) متاحة في النسخة التفاعلية عبر رمز QR.',
      rounds: [
        {
          promptHtml: '<div class="phish-card-sim"><small class="mono-ltr">admin@minia-edu-alert.xyz</small><p>«عزيزي الطالب، سيُحذف حسابك خلال ساعتين! أدخل كلمة المرور هنا.»</p></div>',
          options: opts, answer: 'phish',
          explain: 'ثلاث علامات خطر: نطاق مزيف (.xyz)، تحية عامة واستعجال، وطلب كلمة المرور.',
        },
        {
          promptHtml: '<div class="phish-card-sim"><small class="mono-ltr">no-reply@minia.edu.eg</small><p>«مرحباً علي، تم نشر جدول امتحانات الفصل الدراسي على البوابة الرسمية. لا يتطلب الأمر أي رد.»</p></div>',
          options: opts, answer: 'safe',
          explain: 'نطاق جامعي رسمي، مخاطبة بالاسم، ولا توجد روابط مريبة أو طلب أسرار.',
        },
        {
          promptHtml: '<div class="phish-card-sim"><small>رسالة SMS قصيرة</small><p>«ربحت جائزة كبرى! اضغط bit.ly/win-now وأدخل رقم بطاقتك البنكية.»</p></div>',
          options: opts, answer: 'phish',
          explain: 'تصيد نصي (Smishing) يستخدم الإغراء والرابط المختصر لسرقة بيانات البطاقة.',
        },
        {
          promptHtml: '<div class="phish-card-sim"><small>مكالمة هاتفية</small><p>«معك الدعم الفني؛ أرسلنا لك رمزاً من ٦ أرقام، اقرأه لي حالاً لإيقاف الاختراق.»</p></div>',
          options: opts, answer: 'phish',
          explain: 'تصيد صوتي (Vishing)؛ لا يطلب الدعم الرسمي رمز التحقق المؤقت OTP أبداً.',
        },
        {
          promptHtml: '<div class="phish-card-sim"><small class="mono-ltr">library@minia.edu.eg</small><p>«تذكير بموعد إعادة الكتاب المستعار يوم الخميس بمقر المكتبة، للاستفسار تفضل بزيارة المكتب.»</p></div>',
          options: opts, answer: 'safe',
          explain: 'محتوى طبيعي دون ضغط زمني أو روابط خارجية أو طلب بيانات دخول.',
        },
        {
          promptHtml: '<div class="phish-card-sim"><small class="mono-ltr">security@paypa1-support.net</small><p>«حسابك موقوف مؤقتاً، نزّل المرفق لتأكيد هويتك.»</p></div>',
          options: opts, answer: 'phish',
          explain: 'هجوم Homograph واضح (استبدال حرف l بالرقم 1 في paypa1) مع مرفق مشبوه.',
        },
      ],
    });
  }

  /* Game 4 (Page 11): Firewall & EDR Gatekeeper */
  function mountFirewallGuardGame(container) {
    const opts = [
      { val: 'allow', label: 'سماح آمن', icon: 'check' },
      { val: 'fw', label: 'حجب جدار الحماية', icon: 'filter' },
      { val: 'edr', label: 'عزل الجهاز (EDR)', icon: 'shield' },
    ];
    createChoiceGame(container, {
      id: 'game-fw',
      key: 'firewall',
      iconName: 'network',
      title: 'لعبة بوابة الجدار الناري (Firewall & EDR)',
      summaryText: 'وجّه كل حزمة شبكة أو حدث على الجهاز إلى القرار الدفاعي السليم.',
      printNote: 'لعبة بوابة الجدار الناري (٦ أحداث شبكة وطرفية) متاحة في النسخة التفاعلية عبر رمز QR.',
      rounds: [
        {
          promptHtml: '<strong>حدث ١:</strong> اتصال <bdi dir="ltr">HTTPS (443)</bdi> مشفّر إلى بوابة الجامعة بشهادة صالحة ومصادقة TOTP.',
          options: opts, answer: 'allow',
          explain: 'قناة مشفرة موثقة ومصادقة ثنائية؛ يُسمح بالمرور بأمان.',
        },
        {
          promptHtml: '<strong>حدث ٢:</strong> محاولة دخول خارجية متكررة على منفذ سطح المكتب البعيد <bdi dir="ltr">RDP (3389)</bdi> من عنوان مجهول.',
          options: opts, answer: 'fw',
          explain: 'تصفية المنافذ وحجب عناوين IP غير المصرح بها من اختصاص جدار الحماية (Firewall).',
        },
        {
          promptHtml: '<strong>حدث ٣:</strong> ملف <bdi dir="ltr">setup_free.exe</bdi> من فلاش خارجي بدأ يشفر ملفات مجلد المستندات بصمت.',
          options: opts, answer: 'edr',
          explain: 'رصد سلوك العمليات الخبيثة داخل الجهاز وعزلها فورياً مهمة أنظمة EDR.',
        },
        {
          promptHtml: '<strong>حدث ٤:</strong> فحص واسع لمنافذ مشاركة الملفات <bdi dir="ltr">SMB (445)</bdi> قادم من خارج شبكة الكلية.',
          options: opts, answer: 'fw',
          explain: 'يحجب جدار الحماية المنفذ 445 خارجياً لمنع انتشار الديدان الشبكية.',
        },
        {
          promptHtml: '<strong>حدث ٥:</strong> عملية خفية غير موقّعة تحاول قراءة ضغطات المفاتيح وحقن نفسها في بدء التشغيل.',
          options: opts, answer: 'edr',
          explain: 'مراقبة سلوك الذاكرة والعمليات وإيقاف برامج التجسس تتم على طبقة الجهاز (EDR).',
        },
        {
          promptHtml: '<strong>حدث ٦:</strong> رفع مشروع التخرج إلى التخزين السحابي المشفّر عبر نفق <bdi dir="ltr">VPN</bdi> نشط.',
          options: opts, answer: 'allow',
          explain: 'نفق مشفر مع اتصال سحابي آمن يحقق السرية وسلامة النقل؛ يُسمح بالمرور.',
        },
      ],
    });
  }

  window.BookletGames = {
    GAME_META,
    mountCiaDefenderGame,
    mountMalwareRadarGame,
    mountPhishingHunterGame,
    mountFirewallGuardGame,
  };
})();
