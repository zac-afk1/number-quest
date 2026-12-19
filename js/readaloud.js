/* Number Quest - "Read to me": reads one lesson slide with the phone's built-in voice.
   Uses the Web Speech API only. No network calls, no audio files, nothing leaves the phone. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const ra = (NQ.readAloud = {});

  const RATE = 0.85;   /* calmer than the default rate of 1 */
  const PITCH = 1.05;
  const PREFERRED_VOICES = [
    'samantha', 'karen', 'moira', 'tessa',
    'google us english', 'google uk english female',
    'microsoft aria', 'microsoft jenny', 'microsoft zira', 'microsoft libby', 'microsoft sonia',
    'female'
  ];

  let reading = false;
  let activeBtn = null;
  let token = 0;
  let preferredVoice = null;

  function synth() { return window.speechSynthesis || null; }

  function hasApi() {
    return !!(synth() && typeof window.SpeechSynthesisUtterance === 'function');
  }

  function voices() {
    const s = synth();
    if (!s || typeof s.getVoices !== 'function') return [];
    try { return s.getVoices() || []; } catch (e) { return []; }
  }

  /* The button shows whenever the speech API exists; a missing voice list is fine
     (iOS Safari fills it in later, often only after a user tap). */
  function available() {
    return hasApi();
  }

  function pickVoice() {
    const list = voices();
    if (!list.length) return null;
    const english = list.filter(function (v) { return /^en([-_]|$)/i.test(String(v.lang || '')); });
    const pool = english.length ? english : list;
    for (let i = 0; i < PREFERRED_VOICES.length; i++) {
      const want = PREFERRED_VOICES[i];
      const hit = pool.find(function (v) { return String(v.name || '').toLowerCase().indexOf(want) !== -1; });
      if (hit) return hit;
    }
    return pool.find(function (v) { return v.localService; }) || pool[0];
  }

  /* Only the lesson words: the title, the slide text and the tip sentence. */
  ra.textForSlide = function (slide) {
    if (!slide) return '';
    const parts = [];
    [slide.title, slide.text, slide.tip].forEach(function (value) {
      const clean = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
      if (!clean) return;
      parts.push(/[.!?…:]$/.test(clean) ? clean : clean + '.');
    });
    return parts.join(' ');
  };

  ra.icon = function () {
    return '<svg class="read-aloud__ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z" fill="currentColor"/>' +
      '<path class="read-aloud__wave read-aloud__wave--one" d="M15 9.2a4 4 0 010 5.6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path class="read-aloud__wave read-aloud__wave--two" d="M17.6 6.8a7.5 7.5 0 010 10.4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
      '</svg>';
  };

  ra.buttonHTML = function () {
    if (!hasApi()) return '';
    return '<button type="button" class="read-aloud" data-action="read-aloud" data-testid="read-aloud" data-sfx="none" aria-pressed="false" aria-label="Read this slide to me">' +
      ra.icon() + '<span class="read-aloud__label">Read to me</span></button>';
  };

  function paint(btn, on) {
    if (!btn) return;
    btn.classList.toggle('is-reading', !!on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Stop reading this slide' : 'Read this slide to me');
    const label = btn.querySelector('.read-aloud__label');
    if (label) label.textContent = on ? 'Reading… Tap to stop' : 'Read to me';
  }

  function clearState() {
    reading = false;
    if (activeBtn) {
      paint(activeBtn, false);
      activeBtn = null;
    }
  }

  function stop() {
    token++;
    clearState();
    const s = synth();
    if (s && typeof s.cancel === 'function') {
      try { s.cancel(); } catch (e) { /* older browsers */ }
    }
  }

  function speak(btn, slide) {
    const s = synth();
    const text = ra.textForSlide(slide);
    if (!s || !hasApi() || !text) { stop(); return; }

    stop();
    const mine = token;
    reading = true;
    activeBtn = btn;
    paint(btn, true);

    const u = new window.SpeechSynthesisUtterance(text);
    /* Read the voice list again right before speaking; iOS fills it in late. */
    try { s.getVoices(); } catch (e) { /* no-op */ }
    const voice = pickVoice() || preferredVoice;
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang || 'en-US';
    } else {
      u.lang = 'en-US';
    }
    u.rate = RATE;
    u.pitch = PITCH;
    u.volume = 1;

    function done() {
      if (mine !== token) return;
      clearState();
    }
    u.onend = done;
    u.onerror = done;

    try {
      s.speak(u);
    } catch (e) {
      if (mine === token) clearState();
    }
  }

  ra.toggle = function (btn, slide) {
    if (reading && activeBtn === btn) { stop(); return; }
    speak(btn, slide);
  };

  ra.stop = stop;
  ra.available = available;
  ra.isReading = function () { return reading; };
  ra.speak = speak;
  ra.pickVoice = pickVoice;
  ra.voices = voices;
  ra.hasApi = hasApi;

  /* Ask the browser to load its voice list early, and listen for late arrivals. */
  if (hasApi()) {
    try { synth().getVoices(); } catch (e) { /* no-op */ }
    preferredVoice = pickVoice();
    const onVoicesChanged = function () {
      try { preferredVoice = pickVoice(); } catch (e) { /* no-op */ }
    };
    const s = synth();
    try { if (typeof s.addEventListener === 'function') s.addEventListener('voiceschanged', onVoicesChanged); } catch (e) { /* no-op */ }
    try { if (typeof window.addEventListener === 'function') window.addEventListener('voiceschanged', onVoicesChanged); } catch (e) { /* no-op */ }
    try {
      const prev = s.onvoiceschanged;
      s.onvoiceschanged = function (ev) {
        if (typeof prev === 'function') { try { prev.call(s, ev); } catch (err) { /* no-op */ } }
        onVoicesChanged(ev);
      };
    } catch (e) { /* no-op */ }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
  });
  window.addEventListener('pagehide', stop);
})();
