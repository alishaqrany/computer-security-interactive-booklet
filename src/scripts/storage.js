/* Safe localStorage persistence with schema validation & quota fallback */
(function () {
  const KEY = 'amn-alhaseb-booklet-v2';
  const DEFAULT_STATE = {
    visited: [1],
    fontScale: '100',
    pagerStyle: 'editorial',
    soundMuted: false,
    preDiagnostic: {},
    quizzes: {},
    shortAnswers: {},
    activities: {},
    dragMatch: {},
    phishingFound: [],
    incidentDone: false,
    storyboardStep: 1,
    readinessChecks: [],
    backupPlan: { copies: 1, media: 1, offsite: false },
    bookmarks: [],
    notes: {},
    spreadMode: false,
    games: {},
  };

  const VALID_SCALES = new Set(['90', '100', '115', '130']);
  const VALID_PAGER_STYLES = new Set(['editorial', 'minimal']);
  const VALID_PD_KEYS = new Set(['pd1', 'pd2', 'pd3']);
  const VALID_PD_VALS = new Set(['yes', 'no']);
  const VALID_DM_KEYS = new Set(['dm1', 'dm2', 'dm3', 'dm4', 'dm5']);
  const VALID_DM_VALS = new Set(['C', 'I', 'A']);
  const VALID_GAME_KEYS = new Set(['cia', 'malware', 'phishing', 'firewall']);

  function safeClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function sanitizeState(raw) {
    const clean = safeClone(DEFAULT_STATE);
    if (!isPlainObject(raw)) return clean;
    if (Array.isArray(raw.visited)) {
      const nums = raw.visited.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 15);
      if (nums.length) clean.visited = Array.from(new Set(nums)).sort((a, b) => a - b);
    }
    if (VALID_SCALES.has(String(raw.fontScale))) {
      clean.fontScale = String(raw.fontScale);
    }
    if (VALID_PAGER_STYLES.has(String(raw.pagerStyle))) {
      clean.pagerStyle = String(raw.pagerStyle);
    }
    if (typeof raw.soundMuted === 'boolean') {
      clean.soundMuted = raw.soundMuted;
    }
    if (isPlainObject(raw.preDiagnostic)) {
      Object.keys(raw.preDiagnostic).forEach((k) => {
        if (VALID_PD_KEYS.has(k) && VALID_PD_VALS.has(raw.preDiagnostic[k])) {
          clean.preDiagnostic[k] = raw.preDiagnostic[k];
        }
      });
    }
    if (isPlainObject(raw.quizzes)) {
      Object.keys(raw.quizzes).forEach((k) => {
        const q = raw.quizzes[k];
        if (!isPlainObject(q)) return;
        clean.quizzes[k] = {
          score: Number.isFinite(Number(q.score)) ? Number(q.score) : 0,
          total: Number.isFinite(Number(q.total)) ? Number(q.total) : 0,
          pct: Number.isFinite(Number(q.pct)) ? Number(q.pct) : 0,
          answers: isPlainObject(q.answers) ? q.answers : {},
          caseText: typeof q.caseText === 'string' ? q.caseText : '',
        };
      });
    }
    if (isPlainObject(raw.shortAnswers)) {
      Object.keys(raw.shortAnswers).forEach((k) => {
        if (typeof raw.shortAnswers[k] === 'string') clean.shortAnswers[k] = raw.shortAnswers[k];
      });
    }
    if (isPlainObject(raw.activities)) {
      Object.keys(raw.activities).forEach((actKey) => {
        const entry = raw.activities[actKey];
        if (!isPlainObject(entry)) return;
        const cleanEntry = {};
        Object.keys(entry).forEach((fk) => {
          if (typeof entry[fk] === 'string') cleanEntry[fk] = entry[fk];
        });
        clean.activities[actKey] = cleanEntry;
      });
    }
    if (isPlainObject(raw.dragMatch)) {
      Object.keys(raw.dragMatch).forEach((k) => {
        if (VALID_DM_KEYS.has(k) && VALID_DM_VALS.has(raw.dragMatch[k])) {
          clean.dragMatch[k] = raw.dragMatch[k];
        }
      });
    }
    if (Array.isArray(raw.phishingFound)) {
      clean.phishingFound = raw.phishingFound.filter((x) => typeof x === 'string');
    }
    if (typeof raw.incidentDone === 'boolean') {
      clean.incidentDone = raw.incidentDone;
    }
    const step = Number(raw.storyboardStep);
    if (Number.isInteger(step) && step >= 1 && step <= 4) {
      clean.storyboardStep = step;
    }
    if (Array.isArray(raw.readinessChecks)) {
      clean.readinessChecks = raw.readinessChecks.filter((x) => typeof x === 'string');
    }
    if (isPlainObject(raw.backupPlan)) {
      clean.backupPlan = {
        copies: Number.isFinite(Number(raw.backupPlan.copies)) ? Number(raw.backupPlan.copies) : 1,
        media: Number.isFinite(Number(raw.backupPlan.media)) ? Number(raw.backupPlan.media) : 1,
        offsite: Boolean(raw.backupPlan.offsite),
      };
    }
    if (Array.isArray(raw.bookmarks)) {
      clean.bookmarks = Array.from(
        new Set(raw.bookmarks.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 15))
      ).sort((a, b) => a - b);
    }
    if (isPlainObject(raw.notes)) {
      Object.keys(raw.notes).forEach((k) => {
        const p = Number(k);
        if (Number.isInteger(p) && p >= 1 && p <= 15 && typeof raw.notes[k] === 'string') {
          const val = raw.notes[k].slice(0, 1000);
          if (val.trim()) clean.notes[String(p)] = val;
        }
      });
    }
    if (typeof raw.spreadMode === 'boolean') {
      clean.spreadMode = raw.spreadMode;
    }
    if (isPlainObject(raw.games)) {
      Object.keys(raw.games).forEach((gk) => {
        if (!VALID_GAME_KEYS.has(gk) || !isPlainObject(raw.games[gk])) return;
        const g = raw.games[gk];
        clean.games[gk] = {
          score: Number.isFinite(Number(g.score)) ? Math.max(0, Number(g.score)) : 0,
          total: Number.isFinite(Number(g.total)) ? Math.max(0, Number(g.total)) : 0,
          best: Number.isFinite(Number(g.best)) ? Math.max(0, Number(g.best)) : 0,
          medal: Boolean(g.medal),
        };
      });
    }
    return clean;
  }

  let memoryState = safeClone(DEFAULT_STATE);
  let storageWriteFailed = false;

  function loadState() {
    if (storageWriteFailed) return memoryState;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        memoryState = sanitizeState(JSON.parse(raw));
      }
    } catch (_err) {
      /* Storage blocked or corrupted JSON — keep validated in-memory state */
      memoryState = sanitizeState(memoryState);
    }
    return memoryState;
  }

  function saveState(patch) {
    const current = loadState();
    const next = sanitizeState(Object.assign({}, current, patch));
    memoryState = next;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
      storageWriteFailed = false;
    } catch (_err) {
      /* Keep updated progress in memory when quota exceeded or storage blocked */
      storageWriteFailed = true;
    }
    return next;
  }

  function resetAllProgress() {
    memoryState = safeClone(DEFAULT_STATE);
    storageWriteFailed = false;
    try {
      window.localStorage.removeItem(KEY);
    } catch (_err) {
      /* Ignore storage removal error when blocked */
      storageWriteFailed = false;
    }
    return memoryState;
  }

  window.BookletStorage = { loadState, saveState, resetAllProgress, KEY };
})();
