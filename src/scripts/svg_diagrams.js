/* Interactive vector Arabic educational infographics — theme-aware via CSS custom properties */
(function () {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function mountDomainsSvg(container, onSelect) {
    if (!container) return;
    container.innerHTML = `
      <div class="svg-stage">
        <svg viewBox="0 0 760 236" role="img" aria-label="مخطط تداخل المجالات الثلاثة: أمن المعلومات هو الإطار الأشمل وبداخله أمن الحاسب والأمن السيبراني">
          <g class="svg-clickable" data-domain="infosec" tabindex="0" role="button" aria-label="أمن المعلومات">
            <rect x="16" y="10" width="728" height="216" rx="26" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="2.2"/>
            <g transform="translate(690, 26)" fill="none" stroke="var(--brand-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M9 14l2 2 4-4"/>
            </g>
            <text x="380" y="42" text-anchor="middle" fill="var(--brand-sapphire)" font-size="16" font-weight="800" font-family="inherit">أمن المعلومات (Information Security): الإطار الأشمل</text>
            <text x="380" y="64" text-anchor="middle" fill="var(--text-muted)" font-size="12.5" font-family="inherit">حماية البيانات الرقمية والورقية والشفوية أينما وُجدت</text>
          </g>
          <g class="svg-clickable" data-domain="compsec" tabindex="0" role="button" aria-label="أمن الحاسب">
            <rect x="52" y="86" width="318" height="122" rx="18" fill="var(--bg-surface)" stroke="var(--brand-teal)" stroke-width="2.2"/>
            <circle cx="211" cy="112" r="16" fill="var(--bg-tint-teal)" stroke="var(--brand-teal)" stroke-width="1.5"/>
            <g transform="translate(201, 102)" fill="none" stroke="var(--brand-teal)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="3" width="16" height="11" rx="1.8"/><path d="M1 17h18"/>
            </g>
            <text x="211" y="148" text-anchor="middle" fill="var(--brand-teal)" font-size="15" font-weight="800" font-family="inherit">أمن الحاسب (Computer Security)</text>
            <text x="211" y="171" text-anchor="middle" fill="var(--text-main)" font-size="12" font-family="inherit">العتاد، نظام التشغيل، الملفات المحلية</text>
            <text x="211" y="192" text-anchor="middle" fill="var(--text-muted)" font-size="11.2" font-family="inherit">RBAC، تحديثات النظام، مكافح الفيروسات</text>
          </g>
          <g class="svg-clickable" data-domain="cybersec" tabindex="0" role="button" aria-label="الأمن السيبراني">
            <rect x="390" y="86" width="318" height="122" rx="18" fill="var(--bg-tint-teal)" stroke="var(--brand-emerald)" stroke-width="2.2"/>
            <circle cx="549" cy="112" r="16" fill="var(--bg-surface)" stroke="var(--brand-emerald)" stroke-width="1.5"/>
            <g transform="translate(539, 102)" fill="none" stroke="var(--brand-emerald)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="10" cy="10" r="8"/><path d="M2 10h16M10 2a12 12 0 0 1 0 16M10 2a12 12 0 0 0 0 16"/>
            </g>
            <text x="549" y="148" text-anchor="middle" fill="var(--brand-emerald)" font-size="15" font-weight="800" font-family="inherit">الأمن السيبراني (Cybersecurity)</text>
            <text x="549" y="171" text-anchor="middle" fill="var(--text-main)" font-size="12" font-family="inherit">الشبكات، السحابة، الإنترنت والبريد</text>
            <text x="549" y="192" text-anchor="middle" fill="var(--text-muted)" font-size="11.2" font-family="inherit">Firewall, IDS/IPS, TLS/VPN, DDoS</text>
          </g>
        </svg>
        <div id="domain-quick-note" class="feedback-note" style="margin-block-start:0.45rem; font-size:0.84rem;" aria-live="polite">
          انقر على أي مجال لعرض مثال.
        </div>
      </div>`;
    const notes = {
      infosec: 'أمن المعلومات: يشمل حماية كشوف الدرجات الورقية داخل الكنترول، وقواعد البيانات، والتسجيلات الصوتية والملكية الفكرية.',
      compsec: 'أمن الحاسب: يركز على تأمين أجهزة المعمل نفسها (حسابات Windows، الأقراص الصلبة، والبرامج المثبتة محلياً).',
      cybersec: 'الأمن السيبراني: يتعامل مع التهديدات القادمة عبر شبكة الجامعة والإنترنت والبريد الإلكتروني والمنصات السحابية.',
    };
    const noteEl = container.querySelector('#domain-quick-note');
    const activate = (key) => {
      if (notes[key]) noteEl.textContent = notes[key];
      if (typeof onSelect === 'function') onSelect(key);
    };
    container.querySelectorAll('[data-domain]').forEach((el) => {
      el.addEventListener('click', () => activate(el.dataset.domain));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(el.dataset.domain); }
      });
    });
  }

  function mountCiaTriangleSvg(container, onSelect) {
    if (!container) return;
    container.innerHTML = `
      <div class="svg-stage">
        <svg viewBox="0 0 760 278" role="img" aria-label="مثلث الحماية الأساسي CIA: السرية والسلامة والتوافر. انقر على أي ضلع لعرض تفاصيله">
          <defs>
            <linearGradient id="ciaTriGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="var(--bg-tint-blue)" stop-opacity="0.95"/>
              <stop offset="100%" stop-color="var(--bg-tint-teal)" stop-opacity="0.95"/>
            </linearGradient>
          </defs>
          <polygon points="380,46 168,224 592,224" fill="url(#ciaTriGrad)" stroke="var(--brand-primary)" stroke-width="3" stroke-linejoin="round"/>
          <line x1="380" y1="86" x2="380" y2="124" stroke="var(--border-strong)" stroke-width="1.6" stroke-dasharray="4 4"/>
          <line x1="340" y1="184" x2="255" y2="210" stroke="var(--border-strong)" stroke-width="1.6" stroke-dasharray="4 4"/>
          <line x1="420" y1="184" x2="505" y2="210" stroke="var(--border-strong)" stroke-width="1.6" stroke-dasharray="4 4"/>

          <g aria-hidden="true">
            <circle cx="380" cy="164" r="46" fill="var(--bg-surface)" stroke="var(--brand-sapphire)" stroke-width="2.4"/>
            <path d="M380 132l14 6v10c0 9-6 16-14 19-8-3-14-10-14-19v-10Z" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="1.8"/>
            <path d="m374 149 4 4 8-8" fill="none" stroke="var(--brand-teal)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="380" y="182" text-anchor="middle" fill="var(--brand-sapphire)" font-size="12.5" font-weight="800" font-family="inherit">أمن الحاسب</text>
            <text x="380" y="198" text-anchor="middle" fill="var(--brand-teal)" font-size="12" font-weight="800" font-family="inherit">CIA</text>
          </g>

          <g class="svg-clickable" data-cia-node="c" tabindex="0" role="button" aria-label="السرية C">
            <rect x="255" y="10" width="250" height="68" rx="14" fill="var(--bg-surface)" stroke="var(--brand-primary)" stroke-width="2.2"/>
            <circle cx="476" cy="44" r="18" fill="var(--bg-tint-blue)"/>
            <g transform="translate(466, 34)" fill="none" stroke="var(--brand-primary)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="9" width="14" height="9" rx="2"/><path d="M6 9V6a4 4 0 0 1 8 0v3"/>
            </g>
            <text x="360" y="38" text-anchor="middle" fill="var(--brand-primary)" font-size="15.5" font-weight="800" font-family="inherit">١. السرية (C)</text>
            <text x="360" y="59" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">AES-256, RSA, RBAC</text>
          </g>

          <g class="svg-clickable" data-cia-node="i" tabindex="0" role="button" aria-label="السلامة I">
            <rect x="492" y="198" width="248" height="68" rx="14" fill="var(--bg-surface)" stroke="var(--brand-teal)" stroke-width="2.2"/>
            <circle cx="712" cy="232" r="18" fill="var(--bg-tint-teal)"/>
            <g transform="translate(702, 222)" fill="none" stroke="var(--brand-teal)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="10" cy="10" r="8"/><path d="m6.5 10.2 2.4 2.4 4.8-5.1"/>
            </g>
            <text x="596" y="226" text-anchor="middle" fill="var(--brand-teal)" font-size="15.5" font-weight="800" font-family="inherit">٢. السلامة (I)</text>
            <text x="596" y="247" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">SHA-256، التوقيع الرقمي</text>
          </g>

          <g class="svg-clickable" data-cia-node="a" tabindex="0" role="button" aria-label="التوافر A">
            <rect x="20" y="198" width="248" height="68" rx="14" fill="var(--bg-surface)" stroke="var(--brand-emerald)" stroke-width="2.2"/>
            <circle cx="240" cy="232" r="18" fill="var(--bg-tint-emerald)"/>
            <g transform="translate(230, 222)" fill="none" stroke="var(--brand-emerald)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="2 11 6 11 8.5 4 11.5 16 14 11 18 11"/>
            </g>
            <text x="124" y="226" text-anchor="middle" fill="var(--brand-emerald)" font-size="15.5" font-weight="800" font-family="inherit">٣. التوافر (A)</text>
            <text x="124" y="247" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">RAID، Failover، صد DDoS</text>
          </g>
        </svg>
      </div>`;
    container.querySelectorAll('[data-cia-node]').forEach((el) => {
      const go = () => { if (typeof onSelect === 'function') onSelect(el.dataset.ciaNode); };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
    });
  }

  /* Page 5 NEW: Interactive Encryption Flow Infographic (AES Symmetric vs RSA Asymmetric) */
  function mountEncryptionInfographic(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="info-card-toggle">
        <div class="tab-strip" role="tablist" aria-label="مقارنة أنواع التشفير">
          <button type="button" id="enc-tab-sym" class="tab-chip" role="tab" data-enc="sym" aria-selected="true" tabindex="0">التشفير المتماثل (AES-256)</button>
          <button type="button" id="enc-tab-asym" class="tab-chip" role="tab" data-enc="asym" aria-selected="false" tabindex="-1">التشفير غير المتماثل (RSA / ECC)</button>
        </div>
        <div id="enc-stage" class="svg-stage" role="tabpanel" aria-labelledby="enc-tab-sym"></div>
      </div>`;

    const stage = container.querySelector('#enc-stage');
    const render = (mode) => {
      if (mode === 'sym') {
        stage.setAttribute('aria-labelledby', 'enc-tab-sym');
        stage.innerHTML = `
          <svg viewBox="0 0 760 156" role="img" aria-label="تدفق التشفير المتماثل AES-256 بمفتاح واحد مشترك">
            <rect x="570" y="28" width="160" height="84" rx="14" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="2"/>
            <text x="650" y="62" text-anchor="middle" fill="var(--brand-sapphire)" font-size="14" font-weight="800" font-family="inherit">ملف الدرجات</text>
            <text x="650" y="86" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">نص واضح (Plaintext)</text>

            <path d="M562 70H476" stroke="var(--brand-primary)" stroke-width="2.4" marker-end="url(#encArrow)"/>
            <rect x="304" y="22" width="162" height="96" rx="16" fill="var(--bg-tint-amber)" stroke="var(--brand-amber)" stroke-width="2.2"/>
            <circle cx="385" cy="52" r="15" fill="var(--brand-amber)"/>
            <g transform="translate(376, 43)" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"><circle cx="6.5" cy="11.5" r="3.5"/><path d="m9.2 8.8 6-6M13 5l2 2"/></g>
            <text x="385" y="84" text-anchor="middle" fill="var(--brand-amber)" font-size="13.5" font-weight="800" font-family="inherit">مفتاح سري واحد</text>
            <text x="385" y="103" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-family="inherit">سريع جداً للملفات الكبيرة</text>

            <path d="M296 70H202" stroke="var(--brand-primary)" stroke-width="2.4"/>
            <rect x="30" y="28" width="164" height="84" rx="14" fill="var(--bg-tint-teal)" stroke="var(--brand-teal)" stroke-width="2"/>
            <text x="112" y="62" text-anchor="middle" fill="var(--brand-teal)" font-size="14" font-weight="800" font-family="inherit">ملف مشفّر</text>
            <text x="112" y="86" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">لا يُفك إلا بنفس المفتاح</text>

            <text x="380" y="142" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-weight="700" font-family="inherit">التحدي الأساسي: كيفية إيصال المفتاح الواحد للمستلم بأمان دون اعتراض.</text>
          </svg>`;
      } else {
        stage.setAttribute('aria-labelledby', 'enc-tab-asym');
        stage.innerHTML = `
          <svg viewBox="0 0 760 156" role="img" aria-label="تدفق التشفير غير المتماثل RSA بزوج مفاتيح عام وخاص">
            <rect x="570" y="28" width="160" height="84" rx="14" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="2"/>
            <text x="650" y="62" text-anchor="middle" fill="var(--brand-sapphire)" font-size="14" font-weight="800" font-family="inherit">المرسل</text>
            <text x="650" y="86" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">يشفّر بالمفتاح العام</text>

            <rect x="404" y="24" width="144" height="92" rx="14" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="2"/>
            <text x="476" y="56" text-anchor="middle" fill="var(--brand-primary)" font-size="13.5" font-weight="800" font-family="inherit">مفتاح عام</text>
            <text x="476" y="76" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-family="inherit">Public Key</text>
            <text x="476" y="96" text-anchor="middle" fill="var(--text-main)" font-size="10.8" font-family="inherit">متاح للجميع</text>

            <text x="380" y="76" text-anchor="middle" fill="var(--text-muted)" font-size="20" font-weight="800">←</text>

            <rect x="212" y="24" width="144" height="92" rx="14" fill="var(--bg-tint-emerald)" stroke="var(--brand-emerald)" stroke-width="2"/>
            <text x="284" y="56" text-anchor="middle" fill="var(--brand-emerald)" font-size="13.5" font-weight="800" font-family="inherit">مفتاح خاص</text>
            <text x="284" y="76" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-family="inherit">Private Key</text>
            <text x="284" y="96" text-anchor="middle" fill="var(--text-main)" font-size="10.8" font-family="inherit">يبقى سرياً لدى المستلم</text>

            <rect x="30" y="28" width="160" height="84" rx="14" fill="var(--bg-tint-emerald)" stroke="var(--brand-emerald)" stroke-width="2"/>
            <text x="110" y="62" text-anchor="middle" fill="var(--brand-emerald)" font-size="14" font-weight="800" font-family="inherit">المستلم</text>
            <text x="110" y="86" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">يفك التشفير بالمفتاح الخاص</text>

            <text x="380" y="142" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-weight="700" font-family="inherit">أبطأ من AES؛ لذا يُستخدم غالباً لتبادل مفتاح الجلسة والتوقيع الرقمي (HTTPS / TLS).</text>
          </svg>`;
      }
    };

    const select = (mode) => {
      container.querySelectorAll('[data-enc]').forEach((b) => {
        const active = b.dataset.enc === mode;
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      render(mode);
    };
    container.querySelectorAll('[data-enc]').forEach((b) => {
      b.addEventListener('click', () => select(b.dataset.enc));
      b.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          const next = b.dataset.enc === 'sym' ? 'asym' : 'sym';
          container.querySelector(`[data-enc="${next}"]`).focus();
          select(next);
        }
      });
    });
    render('sym');
  }

  function mountMalware7Svg(container, onSelect) {
    if (!container) return;
    const cards = [
      { id: 'virus', ar: 'الفيروسات', en: 'Viruses', sub: 'ملف مضيف', color: 'var(--brand-primary)', bg: 'var(--bg-tint-blue)', icon: '<circle cx="10" cy="10" r="5"/><path d="M10 2v3M10 15v3M2 10h3M15 10h3M4.5 4.5l2 2M13.5 13.5l2 2M15.5 4.5l-2 2M6.5 13.5l-2 2"/>' },
      { id: 'worm', ar: 'الديدان', en: 'Worms', sub: 'انتشار ذاتي', color: 'var(--brand-teal)', bg: 'var(--bg-tint-teal)', icon: '<path d="M3 13c2-4 5-4 7 0s5 4 7 0M5 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z"/>' },
      { id: 'trojan', ar: 'أحصنة طروادة', en: 'Trojans', sub: 'باب خلفي', color: 'var(--brand-sapphire)', bg: 'var(--bg-tint-blue)', icon: '<path d="M4 17h12v-5a6 6 0 0 0-12 0ZM7 6l3-3 3 3M9 14h2"/>' },
      { id: 'ransomware', ar: 'برمجيات الفدية', en: 'Ransomware', sub: 'تشفير وابتزاز', color: 'var(--brand-crimson)', bg: 'var(--bg-tint-crimson)', icon: '<rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6a3 3 0 0 1 6 0v3"/>' },
      { id: 'spyware', ar: 'التجسس والمفاتيح', en: 'Spyware', sub: 'مراقبة وسرقة', color: 'var(--brand-amber)', bg: 'var(--bg-tint-amber)', icon: '<path d="M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5Z"/><circle cx="10" cy="10" r="2.2"/>' },
      { id: 'adware', ar: 'الإعلانات المتطفلة', en: 'Adware', sub: 'نوافذ وتتبع', color: 'var(--brand-teal)', bg: 'var(--bg-tint-teal)', icon: '<rect x="3" y="4" width="14" height="12" rx="2"/><path d="M3 8h14M13 6h1"/>' },
      { id: 'rootkit', ar: 'مجموعات الجذور', en: 'Rootkits', sub: 'نواة النظام', color: 'var(--brand-crimson)', bg: 'var(--bg-tint-crimson)', icon: '<path d="M10 3v5M5 12h10M10 8v9M5 12v4M15 12v4"/><circle cx="10" cy="3" r="1.5"/>' },
    ];
    const row1 = cards.slice(0, 4).map((c, i) => {
      const x = 602 - i * 190;
      return `
        <g class="svg-clickable" data-mw-node="${c.id}" tabindex="0" role="button" aria-label="${c.ar}">
          <rect x="${x}" y="30" width="175" height="78" rx="12" fill="${c.bg}" stroke="${c.color}" stroke-width="2"/>
          <g transform="translate(${x + 14}, 42)" fill="none" stroke="${c.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c.icon}</g>
          <text x="${x + 98}" y="58" text-anchor="middle" fill="${c.color}" font-size="13.5" font-weight="800" font-family="inherit">${c.ar}</text>
          <text x="${x + 98}" y="77" text-anchor="middle" fill="var(--text-main)" font-size="11" font-family="inherit">${c.en}</text>
          <text x="${x + 98}" y="95" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="inherit">${c.sub}</text>
        </g>`;
    }).join('');

    const row2 = cards.slice(4).map((c, i) => {
      const x = 507 - i * 195;
      return `
        <g class="svg-clickable" data-mw-node="${c.id}" tabindex="0" role="button" aria-label="${c.ar}">
          <rect x="${x}" y="120" width="180" height="78" rx="12" fill="${c.bg}" stroke="${c.color}" stroke-width="2"/>
          <g transform="translate(${x + 14}, 132)" fill="none" stroke="${c.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c.icon}</g>
          <text x="${x + 100}" y="148" text-anchor="middle" fill="${c.color}" font-size="13.5" font-weight="800" font-family="inherit">${c.ar}</text>
          <text x="${x + 100}" y="167" text-anchor="middle" fill="var(--text-main)" font-size="11" font-family="inherit">${c.en}</text>
          <text x="${x + 100}" y="185" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="inherit">${c.sub}</text>
        </g>`;
    }).join('');

    container.innerHTML = `
      <div class="svg-stage">
        <svg viewBox="0 0 800 294" role="img" aria-label="خريطة فئات البرمجيات الخبيثة السبع المستقلة تليها خطوات الاستجابة الفورية الأربع">
          <text x="400" y="20" text-anchor="middle" fill="var(--brand-sapphire)" font-size="14.5" font-weight="800" font-family="inherit">الفئات السبع للبرمجيات الخبيثة</text>
          ${row1}
          ${row2}
          <line x1="30" y1="212" x2="770" y2="212" stroke="var(--border)" stroke-width="1.5"/>
          <text x="400" y="230" text-anchor="middle" fill="var(--brand-teal)" font-size="13" font-weight="800" font-family="inherit">بروتوكول الاستجابة الفورية (NIST)</text>
          <g>
            <rect x="610" y="240" width="160" height="44" rx="9" fill="var(--bg-tint-crimson)" stroke="var(--brand-crimson)" stroke-width="1.8"/>
            <text x="690" y="260" text-anchor="middle" fill="var(--brand-crimson)" font-size="12" font-weight="800" font-family="inherit">١. العزل عن الشبكة</text>
            <text x="690" y="276" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="inherit">فصل Wi-Fi والكابل</text>
            <text x="598" y="267" text-anchor="middle" fill="var(--text-muted)" font-size="16" font-weight="800">←</text>
            <rect x="425" y="240" width="160" height="44" rx="9" fill="var(--bg-tint-amber)" stroke="var(--brand-amber)" stroke-width="1.8"/>
            <text x="505" y="260" text-anchor="middle" fill="var(--brand-amber)" font-size="12" font-weight="800" font-family="inherit">٢. عدم الدفع والتوثيق</text>
            <text x="505" y="276" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="inherit">تصوير رسالة التهديد</text>
            <text x="413" y="267" text-anchor="middle" fill="var(--text-muted)" font-size="16" font-weight="800">←</text>
            <rect x="240" y="240" width="160" height="44" rx="9" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="1.8"/>
            <text x="320" y="260" text-anchor="middle" fill="var(--brand-primary)" font-size="12" font-weight="800" font-family="inherit">٣. الفحص بالوضع الآمن</text>
            <text x="320" y="276" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="inherit">مكافح / EDR محدّث</text>
            <text x="228" y="267" text-anchor="middle" fill="var(--text-muted)" font-size="16" font-weight="800">←</text>
            <rect x="55" y="240" width="160" height="44" rx="9" fill="var(--bg-tint-emerald)" stroke="var(--brand-emerald)" stroke-width="1.8"/>
            <text x="135" y="260" text-anchor="middle" fill="var(--brand-emerald)" font-size="12" font-weight="800" font-family="inherit">٤. الاستعادة والأسرار</text>
            <text x="135" y="276" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="inherit">نسخة نظيفة + 2FA</text>
          </g>
        </svg>
      </div>`;
    container.querySelectorAll('[data-mw-node]').forEach((el) => {
      const go = () => { if (typeof onSelect === 'function') onSelect(el.dataset.mwNode); };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
    });
  }

  /* Page 9 NEW: Interactive Phishing Email Anatomy Infographic (5 clickable traps) */
  function mountPhishingAnatomyInfographic(container) {
    if (!container) return;
    const spots = [
      { id: 1, label: 'نطاق مرسل مزوّر', tip: 'النطاق بعد رمز @ ينتهي بـ .xyz ولا يطابق نطاق الجامعة الرسمي؛ اعتمد دائماً على فحص النطاق الحقيقي لا الاسم المعروض.' },
      { id: 2, label: 'تحية مبهمة عامة', tip: 'الجهات الرسمية تخاطبك باسمك المسجل غالباً؛ صيغة «عزيزي الطالب» مؤشر شائع في الرسائل الاحتيالية.' },
      { id: 3, label: 'ضغط زمني وتهديد', tip: 'التهديد بتجميد الحساب خلال ساعات يثير التوتر لإيقاف التفكير النقدي قبل التحقق.' },
      { id: 4, label: 'رابط مموه لوجهة خارجية', tip: 'مرّر المؤشر فوق الرابط دون نقر؛ النطاق الفعلي قبل أول شرطة مائلة لا يخص بوابة الجامعة.' },
      { id: 5, label: 'طلب كلمة مرور ورمز OTP', tip: 'لا تطلب أي جهة موثوقة كلمة المرور أو رمز التحقق المؤقت عبر البريد أو الهاتف مطلقاً.' },
    ];
    container.innerHTML = `
      <div class="phish-anatomy">
        <div class="anatomy-head">
          <div class="anatomy-row">
            <strong>من:</strong>
            <span class="mono-ltr">helpdesk@minia-edu-reset.xyz</span>
            <button type="button" class="anatomy-pin" data-pin="1" aria-pressed="true" aria-label="فحص العلامة ١">١</button>
          </div>
          <div class="anatomy-row">
            <strong>الموضوع:</strong>
            <span>تنبيه عاجل: تجميد البريد الجامعي خلال ٣ ساعات</span>
            <button type="button" class="anatomy-pin" data-pin="3" aria-pressed="false" aria-label="فحص العلامة ٣">٣</button>
          </div>
        </div>
        <div class="anatomy-body">
          <p>
            <span>عزيزي الطالب،</span>
            <button type="button" class="anatomy-pin" data-pin="2" aria-pressed="false" aria-label="فحص العلامة ٢">٢</button>
          </p>
          <p>
            <span>اضغط فوراً على الرابط الآتي لإدخال كلمة المرور ورمز التحقق (OTP):</span>
            <button type="button" class="anatomy-pin" data-pin="5" aria-pressed="false" aria-label="فحص العلامة ٥">٥</button>
          </p>
          <div class="anatomy-link-box">
            <span class="mono-ltr">https://edu-portal-check.net/verify</span>
            <button type="button" class="anatomy-pin" data-pin="4" aria-pressed="false" aria-label="فحص العلامة ٤">٤</button>
          </div>
        </div>
        <div id="anatomy-explain" class="feedback-note feedback-err" aria-live="polite"></div>
      </div>`;

    const explainEl = container.querySelector('#anatomy-explain');
    const selectPin = (id) => {
      const s = spots.find((x) => x.id === Number(id)) || spots[0];
      container.querySelectorAll('[data-pin]').forEach((b) => {
        b.setAttribute('aria-pressed', Number(b.dataset.pin) === s.id ? 'true' : 'false');
      });
      explainEl.textContent = `${esc(String(s.id))}. ${s.label}: ${s.tip}`;
    };
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pin]');
      if (btn) selectPin(btn.dataset.pin);
    });
    selectPin(1);
  }

  function mountBackup321Svg(container, status) {
    if (!container) return;
    const ok3 = Boolean(status && status.ok3);
    const ok2 = Boolean(status && status.ok2);
    const ok1 = Boolean(status && status.ok1);
    const c3 = ok3 ? 'var(--brand-emerald)' : 'var(--brand-primary)';
    const c2 = ok2 ? 'var(--brand-emerald)' : 'var(--brand-teal)';
    const c1 = ok1 ? 'var(--brand-emerald)' : 'var(--brand-amber)';
    const b3 = ok3 ? 'var(--bg-tint-emerald)' : 'var(--bg-tint-blue)';
    const b2 = ok2 ? 'var(--bg-tint-emerald)' : 'var(--bg-tint-teal)';
    const b1 = ok1 ? 'var(--bg-tint-emerald)' : 'var(--bg-tint-amber)';

    container.innerHTML = `
      <div class="svg-stage">
        <svg viewBox="0 0 780 206" role="img" aria-label="قاعدة النسخ الاحتياطي الذهبية 3-2-1: ثلاث نسخ على وسيطين مختلفين ونسخة واحدة خارج الموقع">
          <text x="390" y="24" text-anchor="middle" fill="var(--brand-sapphire)" font-size="15.5" font-weight="800" font-family="inherit">قاعدة النسخ الاحتياطي الذهبية: ثلاث نسخ ← وسيطان ← نسخة خارج الموقع</text>

          <rect x="520" y="42" width="230" height="122" rx="14" fill="${b3}" stroke="${c3}" stroke-width="2.2"/>
          <circle cx="716" cy="70" r="18" fill="${c3}"/>
          <text x="716" y="76" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="800">3</text>
          <g transform="translate(595, 55)" fill="none" stroke="${c3}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="4" y="4" width="22" height="15" rx="2"/><path d="M1 22h28"/>
          </g>
          <text x="635" y="114" text-anchor="middle" fill="var(--text-main)" font-size="14" font-weight="800" font-family="inherit">ثلاث نسخ من بياناتك ${ok3 ? '✓' : ''}</text>
          <text x="635" y="138" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">الأصلية + نسختان احتياطيتان</text>

          <text x="498" y="108" text-anchor="middle" fill="var(--text-muted)" font-size="22" font-weight="800">←</text>

          <rect x="275" y="42" width="205" height="122" rx="14" fill="${b2}" stroke="${c2}" stroke-width="2.2"/>
          <circle cx="446" cy="70" r="18" fill="${c2}"/>
          <text x="446" y="76" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="800">2</text>
          <g transform="translate(342, 55)" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="7" width="24" height="12" rx="3"/><path d="M8 13h.01M13 13h8"/>
          </g>
          <text x="377.5" y="114" text-anchor="middle" fill="var(--text-main)" font-size="14" font-weight="800" font-family="inherit">وسيطان مختلفان ${ok2 ? '✓' : ''}</text>
          <text x="377.5" y="138" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">قرص داخلي + SSD خارجي</text>

          <text x="252" y="108" text-anchor="middle" fill="var(--text-muted)" font-size="22" font-weight="800">←</text>

          <rect x="30" y="42" width="205" height="122" rx="14" fill="${b1}" stroke="${c1}" stroke-width="2.2"/>
          <circle cx="201" cy="70" r="18" fill="${c1}"/>
          <text x="201" y="76" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="800">1</text>
          <g transform="translate(96, 54)" fill="none" stroke="${c1}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M22 20H8a5 5 0 0 1-.8-9.9 6.5 6.5 0 0 1 12.6-1.5A4.5 4.5 0 0 1 22 20Z"/>
          </g>
          <text x="132.5" y="114" text-anchor="middle" fill="var(--text-main)" font-size="14" font-weight="800" font-family="inherit">نسخة خارج الموقع ${ok1 ? '✓' : ''}</text>
          <text x="132.5" y="138" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">سحابة مشفّرة أو مفصولة جغرافياً</text>

          <text x="390" y="190" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-weight="700" font-family="inherit">تذكير عملي: اختبر استرجاع النسخة الاحتياطية شهرياً لأن النسخة غير المختبرة قد تفشل عند الحاجة.</text>
        </svg>
      </div>`;
  }

  window.BookletSvg = {
    mountDomainsSvg,
    mountCiaTriangleSvg,
    mountEncryptionInfographic,
    mountMalware7Svg,
    mountPhishingAnatomyInfographic,
    mountBackup321Svg,
  };
})();
