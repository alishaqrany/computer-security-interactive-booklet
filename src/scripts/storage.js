/* Safe localStorage persistence (tolerates blocked storage on file:// origins) */
(function () {
  const KEY = 'amn-alhaseb-booklet-v1';
  const DEFAULT_STATE = {
    visited: [1],
    fontScale: '100',
    quizzes: {},
    activities: {},
    phishingFound: [],
    incidentDone: false,
    storyboardStep: 1,
    backupPlan: { copies: 1, media: 1, offsite: false },
  };

  function safeClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  let memoryState = safeClone(DEFAULT_STATE);

  function loadState() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        memoryState = Object.assign(safeClone(DEFAULT_STATE), parsed);
      }
    } catch (_) {
      /* Storage blocked (e.g., strict file:// sandbox) — fall back to memory */
    }
    return memoryState;
  }

  function saveState(patch) {
    const current = loadState();
    const next = Object.assign({}, current, patch);
    memoryState = next;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch (_) {
      /* Continue cleanly in memory */
    }
    return next;
  }

  function resetAllProgress() {
    memoryState = safeClone(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(KEY);
    } catch (_) {
      /* Ignore */
    }
    return memoryState;
  }

  window.BookletStorage = { loadState, saveState, resetAllProgress, KEY };
})();
