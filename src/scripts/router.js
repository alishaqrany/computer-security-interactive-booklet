/* Deep-link hash router with RTL directional View Transitions & Two-Page Spread support */
(function () {
  const TOTAL = 15;
  let currentPage = 1;
  let activeTransition = null;
  let suppressHashChange = false;

  const isSpreadActive = () => {
    const shell = document.getElementById('app-shell');
    return Boolean(shell && shell.getAttribute('data-spread') === 'true' && window.innerWidth >= 1200);
  };

  function getSpreadPair(page) {
    if (page <= 1) return [1];
    const even = page % 2 === 0 ? page : page - 1;
    const odd = Math.min(TOTAL, even + 1);
    return even === odd ? [even] : [even, odd];
  }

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
    const spreadOn = isSpreadActive();
    const visiblePages = spreadOn ? getSpreadPair(page) : [page];

    const sections = document.querySelectorAll('[data-book-page]');
    sections.forEach((sec) => {
      const pNum = Number(sec.getAttribute('data-book-page'));
      const active = visiblePages.includes(pNum);
      sec.setAttribute('data-active', active ? 'true' : 'false');
      if (spreadOn && active && visiblePages.length === 2) {
        sec.setAttribute('data-spread-side', pNum === visiblePages[0] ? 'right' : 'left');
      } else {
        sec.removeAttribute('data-spread-side');
      }
    });

    document.querySelectorAll('.toc-link').forEach((btn) => {
      if (visiblePages.includes(Number(btn.dataset.page))) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    const toAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    const pagerInfo = document.getElementById('pager-info');
    if (pagerInfo) {
      pagerInfo.textContent = visiblePages.length === 2
        ? `${toAr(visiblePages[0])}–${toAr(visiblePages[1])} / ${toAr(TOTAL)}`
        : `${toAr(page)} / ${toAr(TOTAL)}`;
    }

    const pagesMeta = (window.BOOKLET_DATA && window.BOOKLET_DATA.pages) || [];
    const prevTarget = visiblePages[0] - 1;
    const nextTarget = visiblePages[visiblePages.length - 1] + 1;
    const prevMeta = prevTarget >= 1 ? pagesMeta.find((p) => p.num === prevTarget) : null;
    const nextMeta = nextTarget <= TOTAL ? pagesMeta.find((p) => p.num === nextTarget) : null;

    const prevTitleEl = document.getElementById('pager-prev-title');
    const nextTitleEl = document.getElementById('pager-next-title');
    if (prevTitleEl) prevTitleEl.textContent = prevMeta ? prevMeta.tocLabel : '';
    if (nextTitleEl) nextTitleEl.textContent = nextMeta ? nextMeta.tocLabel : '';

    const prevBtn = document.getElementById('btn-prev-page');
    const nextBtn = document.getElementById('btn-next-page');
    if (prevBtn) {
      prevBtn.disabled = visiblePages[0] <= 1;
      prevBtn.setAttribute('aria-label', prevMeta ? `السابقة: ${prevMeta.tocLabel}` : 'الصفحة السابقة');
    }
    if (nextBtn) {
      nextBtn.disabled = visiblePages[visiblePages.length - 1] >= TOTAL;
      nextBtn.setAttribute('aria-label', nextMeta ? `التالية: ${nextMeta.tocLabel}` : 'الصفحة التالية');
    }

    if (window.BookletStorage) {
      const st = window.BookletStorage.loadState();
      const merged = Array.from(new Set(st.visited.concat(visiblePages))).sort((a, b) => a - b);
      if (merged.length !== st.visited.length) {
        window.BookletStorage.saveState({ visited: merged });
      }
      if (typeof window.updateBookletProgress === 'function') {
        window.updateBookletProgress();
      }
      document.querySelectorAll('#book-scrubber .scrub-dot').forEach((dot) => {
        const pn = Number(dot.dataset.page);
        dot.setAttribute('data-current', visiblePages.includes(pn) ? 'true' : 'false');
        dot.setAttribute('data-visited', merged.includes(pn) ? 'true' : 'false');
        dot.setAttribute('data-bookmarked', (st.bookmarks || []).includes(pn) ? 'true' : 'false');
        if (visiblePages.includes(pn)) dot.setAttribute('aria-current', 'page');
        else dot.removeAttribute('aria-current');
      });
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
      } else if (!opts || !opts.preserveScroll) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
    if (visiblePages.includes(15) && window.BookletAssessments && typeof window.BookletAssessments.mountFeedbackKey === 'function') {
      window.BookletAssessments.mountFeedbackKey(document.getElementById('feedback-report'));
    }
    window.dispatchEvent(new CustomEvent('booklet:pagechange', { detail: { page, visiblePages } }));
  }

  function stepPage(delta) {
    if (!isSpreadActive()) {
      goToPage(currentPage + delta);
      return;
    }
    const pair = getSpreadPair(currentPage);
    if (delta > 0) {
      if (pair[0] === 1) goToPage(2);
      else goToPage(Math.min(TOTAL, pair[pair.length - 1] + 1));
    } else {
      if (pair[0] <= 2) goToPage(1);
      else goToPage(Math.max(1, pair[0] - 2));
    }
  }

  function goToPage(target, opts) {
    const page = Math.max(1, Math.min(TOTAL, Number(target) || 1));
    const direction = page >= currentPage ? 'forward' : 'backward';
    const nextHash = buildHash(page, opts);
    if (window.location.hash !== nextHash) {
      try {
        window.history.replaceState(null, '', nextHash);
      } catch (_err) {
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

  function refreshView() {
    applyPageDOM(currentPage, { preserveScroll: true });
  }

  function getCurrentPage() {
    return currentPage;
  }

  function isSuppressingHash() {
    return suppressHashChange;
  }

  window.BookletRouter = { parseHash, goToPage, stepPage, refreshView, getCurrentPage, getSpreadPair, isSuppressingHash, TOTAL };
})();
