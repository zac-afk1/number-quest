/* Number Quest - "Read to me": reads one lesson slide with the phone's built-in voice.
   Uses the Web Speech API only. No network calls, no audio files, nothing leaves the phone. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const ra = (NQ.readAloud = {});

  const RATE = 0.85;   /* calmer than the default rate of 1 */
  const STORAGE_KEY = 'number-quest.voice.v1';
  const SAMPLE_TEXT = "Hi, I am Pip. Let's learn some math!";

  let reading = false;
  let activeBtn = null;
  let token = 0;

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

  function isEnglish(v) {
    return /^en([-_]|$)/i.test(String((v && v.lang) || ''));
  }

  function englishVoices() {
    const list = voices();
    const english = list.filter(isEnglish);
    return english.length ? english : list;
  }

  function loadSelectedName() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw == null) return null;
      const parsed = JSON.parse(raw);
      if (typeof parsed === 'string') return parsed || null;
      if (parsed && typeof parsed === 'object' && typeof parsed.voice === 'string') return parsed.voice || null;
      if (parsed === null) return null;
      return null;
    } catch (e) {
      /* Old or odd saves must not break loading. */
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw && raw.charAt(0) !== '{' && raw.charAt(0) !== '[') return raw;
      } catch (err) { /* no-op */ }
      return null;
    }
  }

  function saveSelectedName(name) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, voice: name || null }));
    } catch (e) { /* no-op */ }
  }

  let selectedName = hasApi() ? loadSelectedName() : loadSelectedName();

  function selectedVoiceName() {
    return selectedName;
  }

  function setSelectedVoice(name) {
    selectedName = name ? String(name) : null;
    saveSelectedName(selectedName);
    stop();
  }

  function findVoice(name) {
    if (!name) return null;
    const list = voices();
    return list.find(function (v) { return String(v && v.name) === String(name); }) || null;
  }

  function selectedVoice() {
    return findVoice(selectedName);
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
    const text = ra.textForSlide(slide);
    if (!text) { stop(); return; }
    const s = synth();
    if (!s || !hasApi()) { stop(); return; }
    stop();
    const mine = token;
    reading = true;
    activeBtn = btn;
    paint(btn, true);

    const u = new window.SpeechSynthesisUtterance(text);
    try { s.getVoices(); } catch (e) { /* no-op */ }
    const v = selectedVoice();
    if (v) {
      u.voice = v;
      if (v.lang) u.lang = v.lang;
      else u.lang = 'en-US';
    } else {
      u.lang = 'en-US';
    }
    u.rate = RATE;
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
  ra.hasApi = hasApi;
  ra.voices = voices;
  ra.englishVoices = englishVoices;
  ra.selectedVoiceName = selectedVoiceName;
  ra.setSelectedVoice = setSelectedVoice;
  ra.findVoice = findVoice;
  ra.sampleText = SAMPLE_TEXT;

  ra.speakSample = function (voiceName) {
    const s = synth();
    if (!s || !hasApi()) return;
    stop();
    const mine = token;
    const name = (voiceName === undefined) ? selectedName : voiceName;
    /* mark as sample (not button reading) */
    const u = new window.SpeechSynthesisUtterance(SAMPLE_TEXT);
    try { s.getVoices(); } catch (e) { /* no-op */ }
    const v = name ? findVoice(name) : selectedVoice();
    if (v) {
      u.voice = v;
      if (v.lang) u.lang = v.lang;
      else u.lang = 'en-US';
    } else {
      u.lang = 'en-US';
    }
    u.rate = RATE;
    u.volume = 1;

    function done() {
      if (mine !== token) return;
      reading = false;
      activeBtn = null;
    }
    u.onend = done;
    u.onerror = done;

    try {
      s.speak(u);
    } catch (e) { /* no-op */ }
  };

  ra.isReading = function () { return reading; };

  /* Ask the browser to load its voice list early. */
  if (hasApi()) {
    try { synth().getVoices(); } catch (e) { /* no-op */ }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
  });
  window.addEventListener('pagehide', stop);
})();
