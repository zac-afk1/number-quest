/* Number Quest - app start, screen switching, navigation and sound unlocking. */
(function () {
  'use strict';
  const NQ = window.NQ;
  let current = 'profiles';
  const FLOW = ['profiles', 'map', 'flashcards', 'treasure', 'parent', 'lesson'];

  function show(name) {
    if (FLOW.indexOf(name) === -1) name = 'profiles';
    NQ.ui.closeModal(true);
    if (current === 'flashcards' && name !== 'flashcards' && NQ.flashcards && NQ.flashcards.cleanup) NQ.flashcards.cleanup();
    if (current === 'parent' && name !== 'parent') {
      if (NQ.readAloud) NQ.readAloud.stop();
      if (NQ.parent && NQ.parent.lock) NQ.parent.lock();
    }
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('is-active'); });
    const target = document.getElementById('screen-' + name);
    if (target) target.classList.add('is-active');
    current = name;
    if (name === 'profiles') NQ.start.render();
    else if (name === 'map') NQ.map.render();
    else if (name === 'flashcards') { if (NQ.flashcards) NQ.flashcards.render(); }
    else if (name === 'treasure') NQ.treasure.render();
    else if (name === 'parent') NQ.parent.render();
    NQ.ui.syncMuteButtons();
  }

  function navigateTo(dest) {
    if (dest === 'parent') { NQ.parent.enter(); return; }
    if ((dest === 'map' || dest === 'flashcards' || dest === 'treasure') && !NQ.profiles.getActive()) { show('profiles'); return; }
    if (dest === 'map' || dest === 'flashcards' || dest === 'treasure' || dest === 'profiles') show(dest);
  }

  /* One click handler for sound, the mute button and bottom navigation. */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;

    if (btn.hasAttribute('data-mute-toggle')) {
      const next = !NQ.audio.isMuted();
      NQ.profiles.setMuted(next);
      NQ.audio.setMuted(next);
      if (!next) {
        NQ.audio.unlock();
        NQ.audio.sfx('tap');
      }
      NQ.ui.syncMuteButtons();
      NQ.ui.toast(next ? 'Sound is off. Tap the speaker to turn it on.' : 'Sound is on!', 'info');
      return;
    }

    NQ.audio.unlock();
    const sfx = btn.getAttribute('data-sfx');
    if (sfx !== 'none') NQ.audio.sfx(sfx || 'tap');

    const nav = btn.closest('[data-nav]');
    if (nav) {
      const dest = nav.dataset.nav;
      if (!NQ.profiles.getActive() && dest !== 'profiles') { show('profiles'); return; }
      navigateTo(dest);
    }
  });

  NQ.app = {
    show: show,
    navigateTo: navigateTo,
    current: function () { return current; }
  };

  function init() {
    NQ.profiles.load();
    NQ.audio.setMuted(NQ.profiles.isMuted());
    NQ.ui.syncMuteButtons();
    if (NQ.profiles.getActive()) show('map');
    else show('profiles');

    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () { /* offline is a bonus, not required */ });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
