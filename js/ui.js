/* Number Quest - shared UI pieces: modals, toasts, confetti, bottom navigation. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const ui = (NQ.ui = {});
  const art = NQ.art;
  let currentModal = null;

  /* ---------- Mute button ---------- */
  ui.muteButton = function (extraClass) {
    return '<button class="icon-btn mute-toggle ' + (extraClass || '') + '" type="button" data-mute-toggle data-sfx="none" aria-label="Mute sound" aria-pressed="false" title="Sound on or off">' + art.icon('speaker-on') + '</button>';
  };

  ui.syncMuteButtons = function () {
    const muted = NQ.audio.isMuted();
    document.querySelectorAll('[data-mute-toggle]').forEach(function (btn) {
      btn.innerHTML = art.icon(muted ? 'speaker-off' : 'speaker-on');
      btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
      btn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute sound');
      btn.classList.toggle('is-muted', muted);
    });
  };

  /* ---------- Read to me button on lesson slides ---------- */
  ui.readAloudButton = function (slide) {
    return NQ.readAloud && NQ.readAloud.buttonHTML ? NQ.readAloud.buttonHTML(slide) : '';
  };

  /* ---------- Bottom navigation ---------- */
  ui.bottomNav = function (active) {
    const items = [
      { id: 'map', label: 'Quest Map', icon: 'map' },
      { id: 'flashcards', label: 'Flashcards', icon: 'book' },
      { id: 'treasure', label: 'Treasure', icon: 'treasure' },
      { id: 'parent', label: 'Grown-ups', icon: 'grownup' }
    ];
    return '<nav class="bottom-nav" aria-label="Main navigation">' + items.map(function (it) {
      const on = active === it.id;
      return '<button type="button" class="nav-btn' + (on ? ' is-active' : '') + '" data-nav="' + it.id + '"' + (on ? ' aria-current="page"' : '') + '>' +
        '<span class="nav-ico">' + art.icon(it.icon) + '</span><span class="nav-label">' + it.label + '</span></button>';
    }).join('') + '</nav>';
  };

  /* ---------- Toast ---------- */
  let toastTimer = null;
  ui.toast = function (message, tone) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    root.innerHTML = '';
    if (toastTimer) window.clearTimeout(toastTimer);
    const el = document.createElement('div');
    el.className = 'toast' + (tone ? ' toast--' + tone : '');
    el.setAttribute('role', 'status');
    el.textContent = message;
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-visible'); });
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
      window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 240);
    }, 2600);
  };

  /* ---------- Confetti (CSS pieces made in code) ---------- */
  ui.confetti = function (count) {
    const root = document.getElementById('confetti-root');
    if (!root) return;
    const n = count || 42;
    const colors = ['#FFD34E', '#FF6B57', '#22B8A6', '#7C5CE6', '#5BC8F5', '#FF8FB3', '#58C27D'];
    let html = '';
    const reduce = NQ.util.prefersReducedMotion();
    for (let i = 0; i < n; i++) {
      const left = Math.round(Math.random() * 100);
      const delay = (Math.random() * 0.7).toFixed(2);
      const dur = (2.3 + Math.random() * 1.6).toFixed(2);
      const rot = Math.round(Math.random() * 720 - 360);
      const size = 7 + Math.round(Math.random() * 7);
      const round = Math.random() > 0.55 ? ' is-round' : '';
      html += '<span class="confetti-piece' + round + '" style="left:' + left + '%;width:' + size + 'px;height:' + (size + 3) + 'px;background:' + colors[i % colors.length] + ';animation-delay:' + delay + 's;animation-duration:' + dur + 's;--rot:' + rot + 'deg"></span>';
    }
    root.innerHTML = html;
    window.setTimeout(function () {
      if (reduce) root.innerHTML = '';
    }, 4200);
  };

  /* ---------- Modal ---------- */
  ui.openModal = function (opts) {
    const o = Object.assign({ title: '', html: '', name: 'modal', className: '', dismissible: true, onMount: null }, opts || {});
    if (NQ.readAloud) NQ.readAloud.stop();
    ui.closeModal(true);
    const root = document.getElementById('modal-root');
    const previousFocus = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.dataset.modal = o.name;
    wrap.innerHTML =
      '<section class="modal ' + o.className + '" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">' +
        '<div class="modal__handle" aria-hidden="true"></div>' +
        '<header class="modal__head"><h2 id="modal-title">' + o.title + '</h2>' +
          (o.dismissible ? '<button type="button" class="icon-btn icon-btn--soft" data-modal-close data-sfx="tap" aria-label="Close">' + art.icon('close') + '</button>' : '') +
        '</header>' +
        '<div class="modal__body">' + o.html + '</div>' +
      '</section>';
    root.appendChild(wrap);
    currentModal = { wrap: wrap, opts: o, previousFocus: previousFocus };
    document.body.classList.add('has-modal');

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap && o.dismissible) ui.closeModal();
    });
    const closeBtn = wrap.querySelector('[data-modal-close]');
    if (closeBtn) closeBtn.addEventListener('click', function () { ui.closeModal(); });

    if (typeof o.onMount === 'function') o.onMount(wrap);
    requestAnimationFrame(function () { wrap.classList.add('is-open'); });
    window.setTimeout(function () {
      if (!currentModal || currentModal.wrap !== wrap) return;
      const auto = wrap.querySelector('[data-autofocus]');
      const first = auto || wrap.querySelector('.modal input, .modal select, .modal textarea, .modal button:not([data-modal-close])') || wrap.querySelector('.modal');
      if (first && typeof first.focus === 'function') {
        try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
      }
    }, 40);
    return wrap;
  };

  ui.closeModal = function (silent) {
    if (NQ.readAloud) NQ.readAloud.stop();
    if (!currentModal) return;
    const m = currentModal;
    currentModal = null;
    if (m.wrap && m.wrap.parentNode) m.wrap.parentNode.removeChild(m.wrap);
    document.body.classList.remove('has-modal');
    if (!silent && m.previousFocus && typeof m.previousFocus.focus === 'function' && m.previousFocus.isConnected) {
      try { m.previousFocus.focus({ preventScroll: true }); } catch (e) { /* no-op */ }
    }
  };

  ui.isModalOpen = function () { return !!currentModal; };

  document.addEventListener('keydown', function (e) {
    if (!currentModal) return;
    const o = currentModal.opts;
    if (e.key === 'Escape' && o.dismissible) {
      e.preventDefault();
      ui.closeModal();
      return;
    }
    if (e.key === 'Tab') {
      const wrap = currentModal.wrap;
      const focusables = Array.prototype.slice.call(wrap.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
