/* Guardrailed AI Study Assistant with automatic offline Arabic lexical fallback */
(function () {
  const CLOUDFLARE_API_URL = 'https://sec-booklet.pages.dev/api/tutor';
  const MAX_HISTORY_SEND = 6;
  const MAX_MESSAGE_CHARS = 600;
  const REQUEST_TIMEOUT_MS = 10000;
  const QUIZ_PAGES = new Set([3, 6, 8, 10, 13, 14]);
  const AR_NUM = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const I = (name, sz) => (window.BookletIcons ? window.BookletIcons.icon(name, sz) : '');

  const STARTER_CHIPS = {
    1: [
      'ماذا سأتعلم في هذا الكتيب؟',
      'كيف أستفيد من المختبرات التفاعلية؟',
      'ما أبرز الوحدات الأربع؟',
    ],
    2: [
      'كيف أدرس الكتيب بأفضل ترتيب؟',
      'ما الفرق بين المخطط التفاعلي والمختبر العملي؟',
      'أين أجد التقويم الشامل؟',
    ],
    3: [
      'كيف أقيّم مستواي قبل البدء؟',
      'ما معنى مستوى التحليل في الأهداف؟',
      'أي وحدة تغطي مثلث CIA؟',
    ],
    4: [
      'ما الفرق بين أمن الحاسب والأمن السيبراني؟',
      'كيف يرتبط التوافر بسلامة البيانات؟',
      'اذكر مثالاً عملياً للسرية',
    ],
    5: [
      'كيف تكشف SHA-256 التلاعب بالملف؟',
      'ما الفرق بين AES وRSA؟',
      'كيف يحمي RBAC ملفات الجامعة؟',
    ],
    6: [
      'أعطني تلميحاً لتمييز انتهاك السلامة',
      'كيف أراجع الفرق بين أمن المعلومات والحاسب؟',
      'بماذا يختلف AES عن RSA دون حرق الإجابة؟',
    ],
    7: [
      'ما الفرق بين الفيروس والدودة؟',
      'لماذا تعد Rootkits الأخطر في الكشف؟',
      'ما المقصود بثغرة Zero-Day؟',
    ],
    8: [
      'لماذا نعزل الجهاز أولاً عند الفدية؟',
      'أعطني تلميحاً لترتيب خطوات الاستجابة',
      'ما خطر دفع الفدية؟',
    ],
    9: [
      'ما الفرق بين Phishing وSpear Phishing؟',
      'كيف تتحقق من النطاق الحقيقي للرابط؟',
      'ما دور SPF وDKIM؟',
    ],
    10: [
      'أعطني تلميحاً لكشف التصيد الصوتي',
      'كيف أتصرف مع رابط مختصر مريب؟',
      'لماذا يُعد الاستعجال مؤشر خطر؟',
    ],
    11: [
      'لماذا TOTP أقوى من SMS؟',
      'ما الفرق بين Firewall وEDR؟',
      'متى يصبح VPN ضرورياً؟',
    ],
    12: [
      'اشرح قاعدة النسخ الاحتياطي 3-2-1',
      'قارن بين النسخ التزايدي والتفاضلي',
      'لماذا تلزم نسخة خارج الموقع؟',
    ],
    13: [
      'أعطني تلميحاً لبناء عبارة مرور قوية',
      'كيف أوزع نسخ مشروع التخرج وفق 3-2-1؟',
      'لماذا Ali1998 ضعيفة؟',
    ],
    14: [
      'أعطني تلميحاً لتحليل دراسة الحالة',
      'كيف أميز بين مخاطر الواي فاي العام والتصيد؟',
      'ما القاعدة الأنسب لحماية النسخ؟',
    ],
    15: [
      'كيف أراجع أخطائي في الاختبار؟',
      'ما أهم المراجع المعتمدة للكتيب؟',
      'أين أجد شرح مثلث الحماية؟',
    ],
  };

  const STOP_WORDS = new Set([
    'ما', 'هو', 'هي', 'هم', 'من', 'في', 'على', 'الى', 'عن', 'مع', 'او', 'ثم',
    'ان', 'لا', 'لم', 'لن', 'هل', 'كيف', 'متى', 'اين', 'لماذا', 'كم', 'اي',
    'كل', 'بعض', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي', 'بين', 'داخل',
    'عند', 'بعد', 'قبل', 'دون', 'فقط', 'يمكن', 'اعطني', 'اشرح', 'اذكر', 'قارن',
    'الفرق', 'بينه', 'فيها', 'منها', 'يكون', 'تكون', 'تعد', 'يعد', 'هناك',
  ]);

  function resolveEndpoint() {
    if (typeof window.BOOKLET_TUTOR_ENDPOINT === 'string' && window.BOOKLET_TUTOR_ENDPOINT.trim()) {
      return window.BOOKLET_TUTOR_ENDPOINT.trim();
    }
    const host = window.location.hostname || '';
    if (host.endsWith('.pages.dev') || host === 'localhost' || host === '127.0.0.1') {
      return '/api/tutor';
    }
    return CLOUDFLARE_API_URL;
  }

  function normalizeArabic(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[^\p{L}\p{N}\-]+/gu, ' ')
      .trim();
  }

  function stemToken(token) {
    let t = token;
    if (t.length > 4 && t.startsWith('وال')) t = t.slice(3);
    else if (t.length > 4 && (t.startsWith('بال') || t.startsWith('كال') || t.startsWith('فال'))) t = t.slice(3);
    else if (t.length > 3 && t.startsWith('ال')) t = t.slice(2);
    else if (t.length > 3 && t.startsWith('لل')) t = t.slice(2);
    else if (t.length > 4 && (t.startsWith('و') || t.startsWith('ب') || t.startsWith('ل'))) t = t.slice(1);
    return t;
  }

  function tokenize(text) {
    const norm = normalizeArabic(text);
    if (!norm) return [];
    return norm
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
      .map(stemToken);
  }

  function buildLocalIndex(data) {
    const entries = [];
    const push = (page, title, text) => {
      if (!text) return;
      const bodyNorm = normalizeArabic(title + ' ' + text);
      const tokenSet = new Set(tokenize(title + ' ' + text));
      entries.push({ page, title, text, bodyNorm, tokenSet });
    };

    (data.pages || []).forEach((p) => {
      push(p.num, p.title, `${p.unit}: ${p.title} (${p.tocLabel})`);
    });
    (data.objectives || []).forEach((o) => {
      push((o.pages && o.pages[0]) || 3, `هدف إجرائي ${AR_NUM(o.id)}`, `${o.text} — ${o.unit}`);
    });
    (data.unit1Domains || []).forEach((d) => {
      push(4, `${d.name} (${d.en})`, `النطاق: ${d.scope} الأصول: ${d.assets} الدفاع: ${d.defense}`);
    });
    (data.ciaPillars || []).forEach((c) => {
      push(5, `ضلع ${c.ar} (${c.en})`, `${c.summary} الآلية: ${c.mechanism} مثال: ${c.example}`);
    });
    (data.malwareClasses || []).forEach((m) => {
      push(7, `${m.ar} (${m.en})`, `الانتشار: ${m.spread} الأثر: ${m.impact} الإجراء الأول: ${m.firstAction}`);
    });
    (data.incidentSteps || []).forEach((s) => {
      push(8, `الخطوة ${AR_NUM(s.order)}: ${s.title}`, s.detail);
    });
    (data.phishingChannels || []).forEach((ch) => {
      push(9, `${ch.ar} (${ch.en})`, `الوسيط: ${ch.medium}. ${ch.desc}`);
    });
    (data.phishingRedFlags || []).forEach((rf) => {
      push(10, `مؤشر تصيد: ${rf.label}`, `${rf.snippet} — ${rf.note}`);
    });
    (data.firewallVsEdr || []).forEach((row) => {
      push(11, `مقارنة Firewall وEDR: ${row.criterion}`, `Firewall: ${row.firewall} | EDR: ${row.edr}`);
    });
    if (data.unit4Walkthrough) {
      ['totp', 'tls', 'fw'].forEach((k) => {
        const item = data.unit4Walkthrough[k];
        if (item) push(11, item.label, item.note);
      });
    }
    (data.backupTypes || []).forEach((b) => {
      push(12, `النسخ الاحتياطي ${b.type}`, `${b.how} الميزة: ${b.pro} القيد: ${b.con}`);
    });
    push(12, 'قاعدة النسخ الاحتياطي 3-2-1', '٣ نسخ من البيانات، على وسيطين تخزين مختلفين، منها نسخة واحدة خارج الموقع (Off-site) أو سحابية مشفرة لحماية المشروع من الفقد الشامل أو الفدية.');
    push(11, 'كلمات المرور والإنتروبيا', 'يُوصى بعبارة مرور طويلة وفريدة (١٤ خانة فأكثر) مع مدير كلمات مرور ومصادقة ثنائية عبر TOTP أو FIDO2 بدلاً من SMS.');
    (data.feedbackKey || []).forEach((fk) => {
      push(15, fk.label, fk.summary);
    });
    (data.references || []).forEach((ref) => {
      push(15, 'مرجع علمي معتمد', ref.text);
    });

    return entries;
  }

  function searchBookletLexicon(query, currentPage, localIndex, data) {
    const qTokens = tokenize(query);
    const qNorm = normalizeArabic(query);

    const scored = [];
    for (const entry of localIndex) {
      let score = 0;
      if (qNorm.length >= 3 && entry.bodyNorm.includes(qNorm)) score += 6;
      for (const tok of qTokens) {
        if (entry.tokenSet.has(tok)) score += 3;
        else if (tok.length >= 3 && entry.bodyNorm.includes(tok)) score += 1.5;
      }
      if (entry.page === currentPage && score > 0) score += 1;
      if (score > 0) scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score);
    const top = [];
    const seenTitle = new Set();
    for (const item of scored) {
      if (seenTitle.has(item.entry.title)) continue;
      seenTitle.add(item.entry.title);
      top.push(item.entry);
      if (top.length >= 3) break;
    }

    if (top.length === 0) {
      const activeMeta = (data.pages || []).find((p) => p.num === currentPage);
      return {
        reply: `لم أجد تطابقاً مباشراً لعبارتك في البحث المحلي السريع. جرّب كلمات مفتاحية مثل: CIA، SHA-256، الفدية، التصيد، TOTP، Firewall، أو 3-2-1.\nالصفحة الحالية: [ص ${currentPage}] ${activeMeta ? activeMeta.title : ''}.`,
        pageRefs: [currentPage],
        citations: [],
        mode: 'offline',
        note: 'وضع أوفلاين: بحث فوري داخل الكتيب. سيتفعل الذكاء الاصطناعي وبحث الويب تلقائياً عند توفر الإنترنت.',
      };
    }

    const lines = top.map((e) => `• ${e.title} [ص ${e.page}]: ${e.text}`);
    const pageRefs = Array.from(new Set(top.map((e) => e.page))).sort((a, b) => a - b);
    if (QUIZ_PAGES.has(currentPage)) {
      lines.push('');
      lines.push('تلميح: اربط القاعدة السابقة بالموقف المطروح في السؤال قبل اختيار الإجابة النهائية.');
    }

    return {
      reply: lines.join('\n'),
      pageRefs,
      citations: [],
      mode: 'offline',
      note: 'وضع أوفلاين: نتائج بحث معجمي داخل الكتيب، ويعود الذكاء الاصطناعي وبحث الويب تلقائياً عند توفر الإنترنت.',
    };
  }

  function extractPageRefsFromText(text) {
    const found = new Set();
    const norm = String(text || '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const re = /(?:\[\s*)?(?:ص|صفحة)\s*\.?\s*(\d{1,2})(?:\s*\])?/g;
    let m;
    while ((m = re.exec(norm)) !== null) {
      const n = Number(m[1]);
      if (Number.isInteger(n) && n >= 1 && n <= 15) found.add(n);
    }
    return Array.from(found).sort((a, b) => a - b);
  }

  function mountAssistant(slot, api) {
    const data = api.getBookletData();
    const localIndex = buildLocalIndex(data);
    const history = [];
    let busy = false;
    let lastMode = navigator.onLine ? 'online' : 'offline';

    // Inject header trigger right before settings button
    const headerGroups = document.querySelectorAll('.app-header .header-group');
    const rightGroup = headerGroups[headerGroups.length - 1];
    const settingsBtn = document.getElementById('settings-open');
    let openBtn = document.getElementById('assistant-open');
    if (!openBtn && rightGroup) {
      openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.id = 'assistant-open';
      openBtn.className = 'btn btn-sm btn-soft assistant-trigger';
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.setAttribute('aria-controls', 'assistant-panel');
      openBtn.innerHTML = `${I('message', 15)} <span>المساعد الذكي</span>`;
      if (settingsBtn && settingsBtn.parentElement === rightGroup) {
        rightGroup.insertBefore(openBtn, settingsBtn);
      } else {
        rightGroup.appendChild(openBtn);
      }
    }

    // Build panel DOM safely
    slot.innerHTML = `
      <aside id="assistant-panel" class="assistant-panel" hidden aria-labelledby="assistant-title" role="complementary">
        <div class="assistant-head">
          <div class="assistant-head-title">
            ${I('shield', 17)}
            <h2 id="assistant-title">المساعد الدراسي</h2>
          </div>
          <div class="assistant-head-actions">
            <button type="button" id="assistant-clear" class="assistant-icon-btn" aria-label="مسح المحادثة" title="مسح المحادثة">${I('trash', 15)}</button>
            <button type="button" id="assistant-close" class="assistant-icon-btn" aria-label="إغلاق المساعد" title="إغلاق">${I('close', 17)}</button>
          </div>
        </div>
        <div class="assistant-meta-bar">
          <span id="assistant-context" class="assistant-context"></span>
          <span id="assistant-status" class="assistant-status-badge" data-mode="online"></span>
        </div>
        <div id="assistant-log" class="assistant-log" role="log" aria-live="polite"></div>
        <form id="assistant-form" class="assistant-form">
          <div class="assistant-input-row">
            <label for="assistant-input" class="sr-only">اكتب سؤالك حول محتوى الكتيب</label>
            <textarea id="assistant-input" class="assistant-input" rows="1" maxlength="${MAX_MESSAGE_CHARS}" placeholder="اسأل عن أي مفهوم أو نشاط في الكتيب..."></textarea>
            <button type="submit" id="assistant-send" class="btn btn-primary btn-sm assistant-send-btn">${I('send', 15)} <span>إرسال</span></button>
          </div>
          <p class="assistant-foot-hint">يجيب من محتوى الكتيب ومراجع الأمن السيبراني فقط.</p>
        </form>
      </aside>
    `;

    const panel = document.getElementById('assistant-panel');
    const closeBtn = document.getElementById('assistant-close');
    const clearBtn = document.getElementById('assistant-clear');
    const contextEl = document.getElementById('assistant-context');
    const statusEl = document.getElementById('assistant-status');
    const logEl = document.getElementById('assistant-log');
    const formEl = document.getElementById('assistant-form');
    const inputEl = document.getElementById('assistant-input');
    const sendBtn = document.getElementById('assistant-send');

    function updateStatusBadge(mode) {
      lastMode = mode;
      statusEl.setAttribute('data-mode', mode);
      statusEl.textContent = mode === 'offline' ? 'أوفلاين — بحث داخل الكتيب' : 'متصل';
    }

    function updateContextAndWelcome() {
      const page = api.getCurrentPage();
      const meta = (data.pages || []).find((p) => p.num === page);
      const label = meta ? meta.tocLabel : '';
      contextEl.textContent = `السياق: ص ${AR_NUM(page)}${label ? ' — ' + label : ''}`;

      const welcome = logEl.querySelector('.assistant-welcome');
      if (welcome) {
        const chipsWrap = welcome.querySelector('.assistant-chips');
        if (chipsWrap) {
          chipsWrap.textContent = '';
          const chips = STARTER_CHIPS[page] || STARTER_CHIPS[1];
          chips.forEach((prompt) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'assistant-chip';
            btn.textContent = prompt;
            btn.addEventListener('click', () => {
              inputEl.value = prompt;
              handleSubmit(prompt);
            });
            chipsWrap.appendChild(btn);
          });
        }
      }
    }

    function renderWelcomeCard() {
      logEl.textContent = '';
      const box = document.createElement('div');
      box.className = 'assistant-welcome';

      const p = document.createElement('p');
      p.textContent = 'اسألني عن مفاهيم الوحدة الحالية أو اطلب تلميحاً لأي نشاط وتقويم. يعمل المساعد أونلاين بالذكاء الاصطناعي وبحث الويب، ويتحول تلقائياً لبحث محلي عند انقطاع الإنترنت.';
      box.appendChild(p);

      const chipsWrap = document.createElement('div');
      chipsWrap.className = 'assistant-chips';
      box.appendChild(chipsWrap);

      logEl.appendChild(box);
      updateContextAndWelcome();
    }

    function appendMessage(role, text, opts) {
      const msg = document.createElement('div');
      msg.className = 'assistant-msg';
      msg.setAttribute('data-role', role);

      const body = document.createElement('p');
      body.className = 'assistant-msg-text';
      body.textContent = text;
      msg.appendChild(body);

      const pageRefs = (opts && Array.isArray(opts.pageRefs) && opts.pageRefs.length)
        ? opts.pageRefs
        : role === 'assistant'
          ? extractPageRefsFromText(text)
          : [];

      if (role === 'assistant' && pageRefs.length > 0) {
        const refsWrap = document.createElement('div');
        refsWrap.className = 'assistant-page-refs';
        pageRefs.forEach((num) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'assistant-page-chip';
          btn.textContent = `ص ${AR_NUM(num)}`;
          btn.setAttribute('aria-label', `الانتقال إلى صفحة ${AR_NUM(num)}`);
          btn.addEventListener('click', () => {
            if (window.BookletRouter) window.BookletRouter.goToPage(num);
          });
          refsWrap.appendChild(btn);
        });
        msg.appendChild(refsWrap);
      }

      if (role === 'assistant' && opts && Array.isArray(opts.citations) && opts.citations.length > 0) {
        const citeWrap = document.createElement('div');
        citeWrap.className = 'assistant-citations';
        const title = document.createElement('span');
        title.className = 'assistant-citations-title';
        title.textContent = 'مصادر ويب إضافية:';
        citeWrap.appendChild(title);
        opts.citations.forEach((c) => {
          if (!c || typeof c.url !== 'string') return;
          if (!/^https?:\/\//i.test(c.url)) return;
          const a = document.createElement('a');
          a.href = c.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = c.title || c.url;
          citeWrap.appendChild(a);
        });
        msg.appendChild(citeWrap);
      }

      if (role === 'assistant' && opts && opts.note) {
        const noteEl = document.createElement('p');
        noteEl.className = 'assistant-msg-note';
        noteEl.textContent = opts.note;
        msg.appendChild(noteEl);
      }

      logEl.appendChild(msg);
      logEl.scrollTop = logEl.scrollHeight;
      return msg;
    }

    function setBusy(state) {
      busy = state;
      inputEl.disabled = state;
      sendBtn.disabled = state;
      sendBtn.querySelector('span').textContent = state ? 'جارٍ التحليل...' : 'إرسال';
    }

    function openPanel() {
      panel.hidden = false;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
      updateContextAndWelcome();
      inputEl.focus();
    }

    function closePanel(restoreFocus) {
      if (panel.hidden) return;
      panel.hidden = true;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus && openBtn) openBtn.focus();
    }

    async function callOnlineTutor(message, currentPage) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const payload = {
          message,
          currentPage,
          history: history.slice(-MAX_HISTORY_SEND),
        };
        const res = await fetch(resolveEndpoint(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (res.status === 503) {
          const err = new Error('UNAVAILABLE');
          err.fallback = true;
          throw err;
        }
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          const msg = errBody && typeof errBody.error === 'string'
            ? errBody.error
            : 'تعذر الحصول على رد من الخادم.';
          const err = new Error(msg);
          err.fallback = res.status >= 500;
          throw err;
        }
        return await res.json();
      } finally {
        clearTimeout(timer);
      }
    }

    async function handleSubmit(rawText) {
      const message = String(rawText ?? inputEl.value ?? '').trim().slice(0, MAX_MESSAGE_CHARS);
      if (!message || busy) return;

      const welcome = logEl.querySelector('.assistant-welcome');
      if (welcome) welcome.remove();

      appendMessage('user', message);
      inputEl.value = '';
      setBusy(true);

      const currentPage = api.getCurrentPage();
      let response;

      if (!navigator.onLine) {
        response = searchBookletLexicon(message, currentPage, localIndex, data);
        updateStatusBadge('offline');
      } else {
        try {
          response = await callOnlineTutor(message, currentPage);
          updateStatusBadge('online');
        } catch (err) {
          const isNetworkOrUnavailable = err && (err.fallback || err.name === 'AbortError' || err.name === 'TypeError');
          if (isNetworkOrUnavailable) {
            response = searchBookletLexicon(message, currentPage, localIndex, data);
            updateStatusBadge('offline');
          } else {
            appendMessage('assistant', err.message || 'تعذر إرسال السؤال الآن.');
            setBusy(false);
            return;
          }
        }
      }

      appendMessage('assistant', response.reply, {
        pageRefs: response.pageRefs,
        citations: response.citations,
        note: response.note,
      });

      history.push({ role: 'user', text: message });
      history.push({ role: 'model', text: String(response.reply || '').slice(0, MAX_MESSAGE_CHARS) });
      if (history.length > MAX_HISTORY_SEND * 2) {
        history.splice(0, history.length - MAX_HISTORY_SEND * 2);
      }

      setBusy(false);
      inputEl.focus();
    }

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        if (panel.hidden) openPanel();
        else closePanel(true);
      });
    }
    closeBtn.addEventListener('click', () => closePanel(true));
    clearBtn.addEventListener('click', () => {
      history.length = 0;
      renderWelcomeCard();
      inputEl.focus();
    });
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSubmit();
    });
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        closePanel(true);
      }
    });
    window.addEventListener('booklet:pagechange', updateContextAndWelcome);
    window.addEventListener('online', () => updateStatusBadge('online'));
    window.addEventListener('offline', () => updateStatusBadge('offline'));

    updateStatusBadge(lastMode);
    renderWelcomeCard();
  }

  if (window.BOOKLET_HOOKS && typeof window.BOOKLET_HOOKS.registerAssistant === 'function') {
    window.BOOKLET_HOOKS.registerAssistant(mountAssistant);
  }
})();
