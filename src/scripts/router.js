/* Deep-link hash router with RTL directional View Transitions */
(function () {
  const TOTAL = 15;
  let currentPage = 1;
  let activeTransition = null;
  let suppressHashChange = false;

  function parseHash() {
    const raw = (window.location.hash || '').replace(/^#/, '');
    const params = new URLSearchParams(raw);
    const p = Number(params.get('page'));
    const page = Number.isInteger(p) && p >= 1 && p <= TOTAL ? p : 1;
    return {
      page,
      lab: params.get('lab') || null,
      quiz: params.get('quiz') || null,
    };
  }

  function buildHash(page, opts) {
    const params = new URLSearchParams();
    params.set('page', String(page));
    if (opts && opts.lab) params.set('lab', opts.lab);
    if (opts && opts.quiz) params.set('quiz', opts.quiz);
    return '#' + params.toString();
  }

  function applyPageDOM(page, opts) {
    const sections = document.querySelectorAll('[data-book-page]');
    sections.forEach((sec) => {
      const active = Number(sec.getAttribute('data-book-page')) === page;
      sec.setAttribute('data-active', active ? 'true' : 'false');
    });

    document.querySelectorAll('.toc-link').forEach((btn) => {
      if (Number(btn.dataset.page) === page) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    const toAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    const pagerInfo = document.getElementById('pager-info');
    if (pagerInfo) pagerInfo.textContent = `${toAr(page)} / ${toAr(TOTAL)}`;

    const pagesMeta = (window.BOOKLET_DATA && window.BOOKLET_DATA.pages) || [];
    const prevMeta = page > 1 ? pagesMeta.find((p) => p.num === page - 1) : null;
    const nextMeta = page < TOTAL ? pagesMeta.find((p) => p.num === page + 1) : null;

    const prevTitleEl = document.getElementById('pager-prev-title');
    const nextTitleEl = document.getElementById('pager-next-title');
    if (prevTitleEl) prevTitleEl.textContent = prevMeta ? prevMeta.tocLabel : '';
    if (nextTitleEl) nextTitleEl.textContent = nextMeta ? nextMeta.tocLabel : '';

    const prevBtn = document.getElementById('btn-prev-page');
    const nextBtn = document.getElementById('btn-next-page');
    if (prevBtn) {
      prevBtn.disabled = page <= 1;
      prevBtn.setAttribute('aria-label', prevMeta ? `السابقة: ${prevMeta.tocLabel}` : 'الصفحة السابقة');
    }
    if (nextBtn) {
      nextBtn.disabled = page >= TOTAL;
      nextBtn.setAttribute('aria-label', nextMeta ? `التالية: ${nextMeta.tocLabel}` : 'الصفحة التالية');
    }

    if (window.BookletStorage) {
      const st = window.BookletStorage.loadState();
      if (!st.visited.includes(page)) {
        const visited = st.visited.concat([page]).sort((a, b) => a - b);
        window.BookletStorage.saveState({ visited });
      }
      if (typeof window.updateBookletProgress === 'function') {
        window.updateBookletProgress();
      }
    }

    const escAttr = (val) =>
      window.CSS && typeof window.CSS.escape === 'function'
        ? window.CSS.escape(String(val))
        : String(val).replace(/["\\]/g, '\\$&');
    const activeEl = document.querySelector(`[data-book-page="${page}"]`);
    if (activeEl) {
      if (opts && opts.lab) {
        const labEl = activeEl.querySelector(`[data-lab-id="${escAttr(opts.lab)}"]`);
        if (labEl) labEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (opts && opts.quiz) {
        const quizEl = activeEl.querySelector(`[data-quiz-id="${escAttr(opts.quiz)}"]`);
        if (quizEl) quizEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
    if (page === 15 && window.BookletAssessments && typeof window.BookletAssessments.mountFeedbackKey === 'function') {
      window.BookletAssessments.mountFeedbackKey(document.getElementById('feedback-report'));
    }
    window.dispatchEvent(new CustomEvent('booklet:pagechange', { detail: { page } }));
  }

  function goToPage(target, opts) {
    const page = Math.max(1, Math.min(TOTAL, Number(target) || 1));
    const direction = page >= currentPage ? 'forward' : 'backward';
    const nextHash = buildHash(page, opts);
    if (window.location.hash !== nextHash) {
      try {
        window.history.replaceState(null, '', nextHash);
      } catch (_err) {
        /* Fallback when replaceState is restricted in sandboxed file:// WebViews */
        suppressHashChange = true;
        window.location.hash = nextHash;
        setTimeout(() => { suppressHashChange = false; }, 0);
      }
    }

    const update = () => {
      applyPageDOM(page, opts);
    };

    currentPage = page;

    if (!opts?.instant && typeof document.startViewTransition === 'function') {
      try {
        if (activeTransition && typeof activeTransition.skipTransition === 'function') {
          activeTransition.skipTransition();
        }
        const vt = document.startViewTransition({ update, types: [direction] });
        activeTransition = vt;
        vt.finished.catch(() => {}).finally(() => {
          if (activeTransition === vt) activeTransition = null;
        });
        return;
      } catch (_) {
        /* Fallback for engines without types[] support */
      }
    }
    update();
  }

  function getCurrentPage() {
    return currentPage;
  }

  function isSuppressingHash() {
    return suppressHashChange;
  }

  window.BookletRouter = { parseHash, goToPage, getCurrentPage, isSuppressingHash, TOTAL };
})();
