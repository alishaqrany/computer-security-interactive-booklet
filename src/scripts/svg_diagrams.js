/* Interactive vector Arabic educational diagrams — theme-aware via CSS custom properties */
(function () {
  function mountDomainsSvg(container, onSelect) {
    if (!container) return;
    container.innerHTML = `
      <div class="svg-stage">
        <svg viewBox="0 0 760 220" role="img" aria-label="مخطط تداخل المجالات الثلاثة: أمن المعلومات هو الإطار الأشمل وبداخله أمن الحاسب والأمن السيبراني">
          <g class="svg-clickable" data-domain="infosec" tabindex="0" role="button" aria-label="أمن المعلومات">
            <rect x="20" y="12" width="720" height="196" rx="28" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="2.2"/>
            <text x="380" y="42" text-anchor="middle" fill="var(--brand-sapphire)" font-size="16" font-weight="700" font-family="inherit">أمن المعلومات (Information Security) — الإطار الأشمل</text>
            <text x="380" y="62" text-anchor="middle" fill="var(--text-muted)" font-size="12.5" font-family="inherit">حماية البيانات الرقمية والورقية والشفوية أينما وُجدت</text>
          </g>
          <g class="svg-clickable" data-domain="compsec" tabindex="0" role="button" aria-label="أمن الحاسب">
            <rect x="65" y="82" width="320" height="106" rx="20" fill="var(--bg-surface)" stroke="var(--brand-teal)" stroke-width="2.2"/>
            <text x="225" y="114" text-anchor="middle" fill="var(--brand-teal)" font-size="15" font-weight="700" font-family="inherit">أمن الحاسب (Computer Security)</text>
            <text x="225" y="138" text-anchor="middle" fill="var(--text-main)" font-size="12" font-family="inherit">العتاد · نظام التشغيل · الملفات المحلية</text>
            <text x="225" y="160" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">RBAC · تحديثات النظام · مكافح الفيروسات</text>
          </g>
          <g class="svg-clickable" data-domain="cybersec" tabindex="0" role="button" aria-label="الأمن السيبراني">
            <rect x="375" y="82" width="320" height="106" rx="20" fill="var(--bg-tint-teal)" stroke="var(--brand-emerald)" stroke-width="2.2"/>
            <text x="535" y="114" text-anchor="middle" fill="var(--brand-emerald)" font-size="15" font-weight="700" font-family="inherit">الأمن السيبراني (Cybersecurity)</text>
            <text x="535" y="138" text-anchor="middle" fill="var(--text-main)" font-size="12" font-family="inherit">الشبكات · السحابة · الإنترنت والبريد</text>
            <text x="535" y="160" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">Firewall · IDS/IPS · TLS/VPN · DDoS</text>
          </g>
        </svg>
        <div id="domain-quick-note" class="feedback-note" style="margin-block-start:0.45rem; font-size:0.84rem;" aria-live="polite">
          انقر على أي مجال داخل المخطط لاستعراض مثال عملي من بيئة الكلية.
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
        <svg viewBox="0 0 760 255" role="img" aria-label="مثلث الحماية الأساسي CIA: السرية والسلامة والتوافر — انقر على أي ضلع لعرض تفاصيله">
          <polygon points="380,44 175,212 585,212" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="380" cy="154" r="40" fill="var(--bg-surface)" stroke="var(--brand-sapphire)" stroke-width="2.2"/>
          <text x="380" y="150" text-anchor="middle" fill="var(--brand-sapphire)" font-size="14" font-weight="800" font-family="inherit">أمن الحاسب</text>
          <text x="380" y="170" text-anchor="middle" fill="var(--brand-teal)" font-size="13" font-weight="800" font-family="inherit">CIA</text>

          <g class="svg-clickable" data-cia-node="c" tabindex="0" role="button" aria-label="السرية C">
            <rect x="275" y="10" width="210" height="58" rx="12" fill="var(--bg-surface)" stroke="var(--brand-primary)" stroke-width="2.2"/>
            <text x="380" y="34" text-anchor="middle" fill="var(--brand-primary)" font-size="15" font-weight="800" font-family="inherit">١. السرية (C)</text>
            <text x="380" y="54" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">AES-256 · RSA · RBAC</text>
          </g>

          <g class="svg-clickable" data-cia-node="i" tabindex="0" role="button" aria-label="السلامة I">
            <rect x="495" y="182" width="225" height="60" rx="12" fill="var(--bg-surface)" stroke="var(--brand-teal)" stroke-width="2.2"/>
            <text x="607" y="207" text-anchor="middle" fill="var(--brand-teal)" font-size="15" font-weight="800" font-family="inherit">٢. السلامة (I)</text>
            <text x="607" y="227" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">SHA-256 · التوقيع الرقمي</text>
          </g>

          <g class="svg-clickable" data-cia-node="a" tabindex="0" role="button" aria-label="التوافر A">
            <rect x="40" y="182" width="225" height="60" rx="12" fill="var(--bg-surface)" stroke="var(--brand-emerald)" stroke-width="2.2"/>
            <text x="152" y="207" text-anchor="middle" fill="var(--brand-emerald)" font-size="15" font-weight="800" font-family="inherit">٣. التوافر (A)</text>
            <text x="152" y="227" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">RAID · Failover · صد DDoS</text>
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

  function mountMalware7Svg(container, onSelect) {
    if (!container) return;
    const cards = [
      { id: 'virus', ar: 'الفيروسات', en: 'Viruses', sub: 'ملف مضيف', color: 'var(--brand-primary)', bg: 'var(--bg-tint-blue)' },
      { id: 'worm', ar: 'الديدان', en: 'Worms', sub: 'انتشار ذاتي', color: 'var(--brand-teal)', bg: 'var(--bg-tint-teal)' },
      { id: 'trojan', ar: 'أحصنة طروادة', en: 'Trojans', sub: 'تخفٍ وأبواب خلفية', color: 'var(--brand-sapphire)', bg: 'var(--bg-tint-blue)' },
      { id: 'ransomware', ar: 'برمجيات الفدية', en: 'Ransomware', sub: 'تشفير وابتزاز', color: 'var(--brand-crimson)', bg: 'var(--bg-tint-crimson)' },
      { id: 'spyware', ar: 'التجسس والمفاتيح', en: 'Spyware', sub: 'مراقبة وسرقة', color: 'var(--brand-amber)', bg: 'var(--bg-tint-amber)' },
      { id: 'adware', ar: 'الإعلانات المتطفلة', en: 'Adware', sub: 'نوافذ وتتبع', color: 'var(--brand-teal)', bg: 'var(--bg-tint-teal)' },
      { id: 'rootkit', ar: 'مجموعات الجذور', en: 'Rootkits', sub: 'نواة النظام', color: 'var(--brand-crimson)', bg: 'var(--bg-tint-crimson)' },
    ];
    const row1 = cards.slice(0, 4).map((c, i) => {
      const x = 602 - i * 190;
      return `
        <g class="svg-clickable" data-mw-node="${c.id}" tabindex="0" role="button" aria-label="${c.ar}">
          <rect x="${x}" y="30" width="175" height="72" rx="11" fill="${c.bg}" stroke="${c.color}" stroke-width="2"/>
          <text x="${x + 87.5}" y="56" text-anchor="middle" fill="${c.color}" font-size="13.5" font-weight="800" font-family="inherit">${c.ar}</text>
          <text x="${x + 87.5}" y="74" text-anchor="middle" fill="var(--text-main)" font-size="11" font-family="inherit">${c.en}</text>
          <text x="${x + 87.5}" y="91" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="inherit">${c.sub}</text>
        </g>`;
    }).join('');

    const row2 = cards.slice(4).map((c, i) => {
      const x = 507 - i * 195;
      return `
        <g class="svg-clickable" data-mw-node="${c.id}" tabindex="0" role="button" aria-label="${c.ar}">
          <rect x="${x}" y="114" width="180" height="72" rx="11" fill="${c.bg}" stroke="${c.color}" stroke-width="2"/>
          <text x="${x + 90}" y="140" text-anchor="middle" fill="${c.color}" font-size="13.5" font-weight="800" font-family="inherit">${c.ar}</text>
          <text x="${x + 90}" y="158" text-anchor="middle" fill="var(--text-main)" font-size="11" font-family="inherit">${c.en}</text>
          <text x="${x + 90}" y="175" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-family="inherit">${c.sub}</text>
        </g>`;
    }).join('');

    container.innerHTML = `
      <div class="svg-stage">
        <svg viewBox="0 0 800 282" role="img" aria-label="خريطة فئات البرمجيات الخبيثة السبع المستقلة تليها خطوات الاستجابة الفورية الأربع">
          <text x="400" y="20" text-anchor="middle" fill="var(--brand-sapphire)" font-size="14.5" font-weight="800" font-family="inherit">الفئات السبع للبرمجيات الخبيثة (انقر على أي فئة لاستعراض أول إجراء وقائي)</text>
          ${row1}
          ${row2}
          <line x1="30" y1="200" x2="770" y2="200" stroke="var(--border)" stroke-width="1.5"/>
          <text x="400" y="218" text-anchor="middle" fill="var(--brand-teal)" font-size="13" font-weight="800" font-family="inherit">بروتوكول الاستجابة الفورية عند الاشتباه بالإصابة (٤ خطوات متتابعة وفق إرشادات NIST)</text>
          <g>
            <rect x="610" y="228" width="160" height="44" rx="9" fill="var(--bg-tint-crimson)" stroke="var(--brand-crimson)" stroke-width="1.8"/>
            <text x="690" y="248" text-anchor="middle" fill="var(--brand-crimson)" font-size="12" font-weight="800" font-family="inherit">١. العزل عن الشبكة</text>
            <text x="690" y="264" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="inherit">فصل Wi-Fi والكابل</text>

            <text x="598" y="255" text-anchor="middle" fill="var(--text-muted)" font-size="16" font-weight="800">←</text>

            <rect x="425" y="228" width="160" height="44" rx="9" fill="var(--bg-tint-amber)" stroke="var(--brand-amber)" stroke-width="1.8"/>
            <text x="505" y="248" text-anchor="middle" fill="var(--brand-amber)" font-size="12" font-weight="800" font-family="inherit">٢. عدم الدفع والتوثيق</text>
            <text x="505" y="264" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="inherit">تصوير رسالة التهديد</text>

            <text x="413" y="255" text-anchor="middle" fill="var(--text-muted)" font-size="16" font-weight="800">←</text>

            <rect x="240" y="228" width="160" height="44" rx="9" fill="var(--bg-tint-blue)" stroke="var(--brand-primary)" stroke-width="1.8"/>
            <text x="320" y="248" text-anchor="middle" fill="var(--brand-primary)" font-size="12" font-weight="800" font-family="inherit">٣. الفحص بالوضع الآمن</text>
            <text x="320" y="264" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="inherit">مكافح / EDR محدّث</text>

            <text x="228" y="255" text-anchor="middle" fill="var(--text-muted)" font-size="16" font-weight="800">←</text>

            <rect x="55" y="228" width="160" height="44" rx="9" fill="var(--bg-tint-emerald)" stroke="var(--brand-emerald)" stroke-width="1.8"/>
            <text x="135" y="248" text-anchor="middle" fill="var(--brand-emerald)" font-size="12" font-weight="800" font-family="inherit">٤. الاستعادة والأسرار</text>
            <text x="135" y="264" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="inherit">نسخة نظيفة + 2FA</text>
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
        <svg viewBox="0 0 780 180" role="img" aria-label="قاعدة النسخ الاحتياطي الذهبية 3-2-1: ثلاث نسخ على وسيطين مختلفين ونسخة واحدة خارج الموقع">
          <text x="390" y="24" text-anchor="middle" fill="var(--brand-sapphire)" font-size="15.5" font-weight="800" font-family="inherit">قاعدة النسخ الاحتياطي الذهبية: ثلاث نسخ ← وسيطان ← نسخة خارج الموقع</text>

          <rect x="520" y="42" width="230" height="106" rx="14" fill="${b3}" stroke="${c3}" stroke-width="2.2"/>
          <circle cx="635" cy="70" r="18" fill="${c3}"/>
          <text x="635" y="76" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="800">3</text>
          <text x="635" y="108" text-anchor="middle" fill="var(--text-main)" font-size="14" font-weight="800" font-family="inherit">ثلاث نسخ من بياناتك ${ok3 ? '✓' : ''}</text>
          <text x="635" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">الأصلية + نسختان احتياطيتان</text>

          <text x="498" y="102" text-anchor="middle" fill="var(--text-muted)" font-size="22" font-weight="800">←</text>

          <rect x="275" y="42" width="205" height="106" rx="14" fill="${b2}" stroke="${c2}" stroke-width="2.2"/>
          <circle cx="377.5" cy="70" r="18" fill="${c2}"/>
          <text x="377.5" y="76" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="800">2</text>
          <text x="377.5" y="108" text-anchor="middle" fill="var(--text-main)" font-size="14" font-weight="800" font-family="inherit">وسيطان مختلفان ${ok2 ? '✓' : ''}</text>
          <text x="377.5" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">قرص داخلي + SSD خارجي</text>

          <text x="252" y="102" text-anchor="middle" fill="var(--text-muted)" font-size="22" font-weight="800">←</text>

          <rect x="30" y="42" width="205" height="106" rx="14" fill="${b1}" stroke="${c1}" stroke-width="2.2"/>
          <circle cx="132.5" cy="70" r="18" fill="${c1}"/>
          <text x="132.5" y="76" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="800">1</text>
          <text x="132.5" y="108" text-anchor="middle" fill="var(--text-main)" font-size="14" font-weight="800" font-family="inherit">نسخة خارج الموقع ${ok1 ? '✓' : ''}</text>
          <text x="132.5" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-family="inherit">سحابة مشفّرة أو مفصولة جغرافياً</text>

          <text x="390" y="168" text-anchor="middle" fill="var(--text-muted)" font-size="11.5" font-weight="700" font-family="inherit">قاعدة ذهبية: اختبر استرجاع النسخة الاحتياطية شهرياً لأن النسخة التي لم تُختبر قد لا تعمل وقت الطوارئ.</text>
        </svg>
      </div>`;
  }

  window.BookletSvg = {
    mountDomainsSvg,
    mountCiaTriangleSvg,
    mountMalware7Svg,
    mountBackup321Svg,
  };
})();
