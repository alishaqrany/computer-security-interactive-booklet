/* Offline Web Audio API subtle feedback cues (zero external MP3s, toggleable mute) */
(function () {
  let ctx = null;

  function isMuted() {
    if (!window.BookletStorage) return false;
    return Boolean(window.BookletStorage.loadState().soundMuted);
  }

  function getCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (_err) {
      /* AudioContext unavailable in restricted headless contexts */
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, gainPeak) {
    const ac = getCtx();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') ac.resume().catch(() => { /* ignore autoplay block */ });
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ac.currentTime + startOffset);
      gain.gain.setValueAtTime(0.0001, ac.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, ac.currentTime + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startOffset + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime + startOffset);
      osc.stop(ac.currentTime + startOffset + duration + 0.02);
    } catch (_err) {
      /* Stay silent if Web Audio playback fails */
      return;
    }
  }

  function playCorrect() {
    if (isMuted()) return;
    tone(523.25, 0, 0.14, 0.05);
    tone(659.25, 0.09, 0.2, 0.05);
  }

  function playWrong() {
    if (isMuted()) return;
    tone(220, 0, 0.16, 0.045);
    tone(196, 0.1, 0.18, 0.04);
  }

  function playComplete() {
    if (isMuted()) return;
    tone(523.25, 0, 0.12, 0.05);
    tone(659.25, 0.08, 0.12, 0.05);
    tone(783.99, 0.16, 0.28, 0.055);
  }

  function playJump() {
    if (isMuted()) return;
    const ac = getCtx();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') ac.resume().catch(() => { /* ignore */ });
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(520, ac.currentTime + 0.12);
      gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.05, ac.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime);
      osc.stop(ac.currentTime + 0.16);
    } catch (_err) {
      return;
    }
  }

  function playClick() {
    if (isMuted()) return;
    tone(680, 0, 0.055, 0.032);
  }

  window.BookletSound = { playCorrect, playWrong, playComplete, playJump, playClick, isMuted };
})();
