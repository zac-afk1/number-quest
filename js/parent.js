/* Number Quest - Grown-up view: per-skill progress and practice unlocks. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;
  let bound = false;
  let viewId = null;
  let sessionUnlocked = false;

  function summaryFor(p) {
    let first = 0;
    let questions = 0;
    NQ.content.listChapters().forEach(function (c) {
      const r = (p.progress || {})[c.id];
      if (r) { first += r.firstTryTotal || 0; questions += r.questionTotal || 0; }
    });
    return {
      accuracy: questions ? Math.round((first / questions) * 100) : null,
      first: first,
      questions: questions
    };
  }

  function accessRow(c, i, p) {
    const earned = NQ.profiles.isUnlockedByProgress(p, c.id);
    const parentOpen = NQ.profiles.isParentOpen(p, c.id);
    let tag;
    let action = '';
    if (earned) {
      const isFirst = i === 0 && NQ.profiles.bestStars(p, c.id) === 0;
      tag = '<span class="tag tag--earned">' + art.icon('check') + ' ' + (isFirst ? 'Open · first quest' : 'Open · earned') + '</span>';
    } else if (p.unlockedAll) {
      tag = '<span class="tag tag--practice">Open · all chapters</span>';
      action = '<span class="access-note">All access is on</span>';
    } else if (parentOpen) {
      tag = '<span class="tag tag--practice">Open for practice</span>';
      action = '<button type="button" class="mini-btn" data-action="parent-lock" data-chapter="' + c.id + '" aria-label="Close ' + esc(c.title) + ' for practice">Close</button>';
    } else {
      tag = '<span class="tag tag--locked">' + art.icon('lock') + ' Locked</span>';
      action = '<button type="button" class="mini-btn mini-btn--open" data-action="parent-unlock" data-chapter="' + c.id + '" aria-label="Unlock ' + esc(c.title) + ' for practice">Unlock</button>';
    }
    return '<div class="access-row" data-access-row="' + c.id + '">' +
      '<span class="access-num" style="--accent:' + c.color + ';--soft:' + c.soft + '">' + (i + 1) + '</span>' +
      '<div class="access-info"><strong>' + esc(c.title) + '</strong><small>' + esc(c.skillName) + '</small>' + tag + '</div>' +
      '<div class="access-action">' + action + '</div>' +
    '</div>';
  }

  function skillCard(c, p) {
    const r = (p.progress || {})[c.id];
    const started = !!r;
    const acc = started && r.questionTotal ? Math.round((r.firstTryTotal / r.questionTotal) * 100) : 0;
    const stars = r ? r.stars : 0;
    let starIcons = '';
    for (let i = 1; i <= 3; i++) starIcons += art.icon('star', 'qs ' + (i <= stars ? 'is-on' : 'is-off'));
    return '<div class="skill-card' + (started ? '' : ' is-new') + '" data-testid="skill-' + c.id + '">' +
      '<div class="skill-head">' +
        '<div class="skill-title"><span class="skill-dot" style="background:' + c.color + '">' + art.icon(c.icon) + '</span><div><strong>' + esc(c.title) + '</strong><small>' + esc(c.skillName) + '</small></div></div>' +
        '<div class="skill-stars" aria-label="' + stars + ' of 3 stars">' + starIcons + '</div>' +
      '</div>' +
      (started
        ? '<div class="skill-meta"><span><b>' + acc + '%</b> right on first try</span><span>' + r.firstTryTotal + ' of ' + r.questionTotal + ' first tries</span><span>' + r.plays + ' play' + (r.plays === 1 ? '' : 's') + '</span><span>' + NQ.util.formatDay(r.lastPlayed) + '</span></div>' +
          '<div class="meter" role="img" aria-label="First-try accuracy ' + acc + ' percent"><i style="width:' + acc + '%;background:' + c.color + '"></i></div>'
        : '<p class="skill-empty">Not started yet. First-try accuracy: —</p>') +
    '</div>';
  }

  function voiceRow(name, label, selected) {
    return '<div class="voice-row' + (selected ? ' is-selected' : '') + '" data-voice-name="' + esc(name == null ? '' : name) + '" data-testid="voice-row">' +
      '<span class="voice-name">' + esc(label) + '</span>' +
      '<button type="button" class="mini-btn" data-action="voice-preview" data-voice-name="' + esc(name == null ? '' : name) + '" data-sfx="none">Hear it</button>' +
      '<button type="button" class="mini-btn' + (selected ? ' is-selected' : '') + '" data-action="voice-choose" data-voice-name="' + esc(name == null ? '' : name) + '" data-sfx="none">' + (selected ? 'Selected' : 'Choose') + '</button>' +
    '</div>';
  }

  function voicePickerSection() {
    if (!NQ.readAloud || !NQ.readAloud.hasApi || !NQ.readAloud.hasApi()) return '';
    const selected = NQ.readAloud.selectedVoiceName();
    const voices = (NQ.readAloud.englishVoices ? NQ.readAloud.englishVoices() : []);
    let body = '';
    if (!voices.length) {
      body = '<p class="panel-text" data-testid="voice-empty-note">No voices found yet. They load when the page finishes loading.</p>';
    } else {
      const rows = [];
      rows.push(voiceRow(null, 'Default (phone voice)', selected === null));
      voices.forEach(function (v) {
        rows.push(voiceRow(v.name, v.name, selected === v.name));
      });
      body = '<div class="voice-list" data-testid="voice-list">' + rows.join('') + '</div>';
    }
    return '<section class="panel parent-panel" data-testid="voice-picker">' +
      '<div class="section-head"><h2>Reading voice</h2><span>For Read to me</span></div>' +
      '<p class="panel-text">Choose the voice that reads lessons aloud. Applies to every child on this phone.</p>' +
      body +
    '</section>';
  }

  function render() {
    const root = document.getElementById('screen-parent');
    if (!root) return;
    bind();
    const active = NQ.profiles.getActive();
    if (!active) { NQ.app.show('profiles'); return; }
    const list = NQ.profiles.all();
    if (!viewId || !list.some(function (x) { return x.id === viewId; })) viewId = active.id;
    const p = list.find(function (x) { return x.id === viewId; }) || active;
    const chapters = NQ.content.listChapters();
    const totalStars = NQ.profiles.totalStars(p);
    const completed = NQ.profiles.completedCount(p);
    const sum = summaryFor(p);
    const earnedBadges = (p.badges || []).length;

    const childTabs = list.map(function (child) {
      const on = child.id === p.id;
      return '<button type="button" class="child-tab' + (on ? ' is-active' : '') + '" data-parent-child="' + child.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="child-tab__avatar">' + art.avatar(child.avatar) + '</span><span>' + esc(child.name) + '</span></button>';
    }).join('');

    root.innerHTML =
      '<header class="sub-header sub-header--parent">' +
        '<div><span class="eyebrow">For grown-ups</span><h1>Grown-up view</h1></div>' +
        '<div class="header-stats">' + NQ.ui.muteButton() + '</div>' +
      '</header>' +
      '<div class="screen__scroll parent-scroll" data-testid="parent-view">' +
        '<p class="parent-intro">' + art.icon('heart') + ' See how each child is doing. Nothing leaves this phone.</p>' +
        '<div class="child-tabs" role="group" aria-label="Choose a child">' + childTabs + '</div>' +
        '<section class="summary-grid" aria-label="Summary for ' + esc(p.name) + '">' +
          '<div class="summary-card summary-card--teal"><small>Quests done</small><strong>' + completed + '<span>/' + chapters.length + '</span></strong></div>' +
          '<div class="summary-card summary-card--gold"><small>Stars</small><strong>' + totalStars + '<span>/' + (chapters.length * 3) + '</span></strong></div>' +
          '<div class="summary-card summary-card--coral"><small>Coins</small><strong>' + p.coins + '</strong></div>' +
          '<div class="summary-card summary-card--purple"><small>First-try accuracy</small><strong>' + (sum.accuracy == null ? '—' : sum.accuracy + '<span>%</span>') + '</strong></div>' +
        '</section>' +
        '<p class="parent-note">' + art.icon('medal') + ' <strong>' + esc(p.name) + '</strong> has ' + earnedBadges + ' of ' + NQ.rewards.badges.length + ' badges' + (sum.questions ? ' and answered ' + sum.questions + ' questions.' : '.') + '</p>' +

        '<section class="panel parent-panel">' +
          '<div class="section-head"><h2>Practice access</h2><span>Open any chapter early</span></div>' +
          '<p class="panel-text">Unlock a chapter so your child can practice it before it opens on the quest map. Earned chapters stay open.</p>' +
          '<div class="access-all">' +
            '<div><strong>Open all chapters</strong><small>Turn every chapter on for free practice.</small></div>' +
            '<button type="button" class="switch' + (p.unlockedAll ? ' is-on' : '') + '" role="switch" aria-checked="' + (p.unlockedAll ? 'true' : 'false') + '" data-action="toggle-all" aria-label="Open all chapters for practice"><span></span></button>' +
          '</div>' +
          '<div class="access-list">' + chapters.map(function (c, i) { return accessRow(c, i, p); }).join('') + '</div>' +
        '</section>' +

        '<section class="panel parent-panel">' +
          '<div class="section-head"><h2>Skill progress</h2><span>' + esc(p.name) + '</span></div>' +
          '<p class="panel-text">Each quest teaches one skill. Accuracy shows answers that were right on the first try.</p>' +
          '<div class="skill-list">' + chapters.map(function (c) { return skillCard(c, p); }).join('') + '</div>' +
        '</section>' +

        (NQ.report && NQ.report.panel ? NQ.report.panel(p) : '') +

        voicePickerSection() +

        '<section class="panel parent-panel parent-panel--reset">' +
          '<div class="section-head"><h2>Start over</h2></div>' +
          '<p class="panel-text">Reset ' + esc(p.name) + '’s stars, coins, badges and practice unlocks. This cannot be undone.</p>' +
          '<button type="button" class="btn btn--danger-soft btn--full" data-action="parent-reset">' + art.icon('refresh') + ' Reset ' + esc(p.name) + '’s progress</button>' +
        '</section>' +
        '<p class="privacy-note">' + art.icon('heart') + ' No ads. No accounts. Nothing leaves this phone.</p>' +
      '</div>' +
      NQ.ui.bottomNav('parent');
    NQ.ui.syncMuteButtons();
  }

  function openResetConfirm() {
    const p = NQ.profiles.get(viewId);
    if (!p) return;
    const html =
      '<div class="reset-confirm">' +
        '<p class="modal-text">This clears <strong>' + esc(p.name) + '</strong>’s stars, coins, badges and practice unlocks. It cannot be undone.</p>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn--secondary btn--full" data-modal-close data-sfx="none" data-autofocus>Cancel</button>' +
          '<button type="button" class="btn btn--danger-soft btn--full" data-action="confirm-reset">Reset progress</button>' +
        '</div>' +
      '</div>';
    const wrap = NQ.ui.openModal({ title: 'Reset progress?', html: html, name: 'reset-confirm', onMount: function (w) {
      w.querySelectorAll('[data-modal-close]').forEach(function (b) {
        b.addEventListener('click', function () { NQ.ui.closeModal(); });
      });
      const confirm = w.querySelector('[data-action="confirm-reset"]');
      if (confirm) confirm.addEventListener('click', function () {
        const target = NQ.profiles.get(viewId);
        NQ.profiles.resetProgress(target);
        NQ.ui.closeModal(true);
        render();
        NQ.ui.toast('Progress reset for ' + target.name + '.', 'info');
      });
    } });
    return wrap;
  }

  function bind() {
    if (bound) return;
    bound = true;
    const root = document.getElementById('screen-parent');
    root.addEventListener('click', function (e) {
      const childBtn = e.target.closest('[data-parent-child]');
      if (childBtn) {
        viewId = childBtn.dataset.parentChild;
        render();
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const p = NQ.profiles.get(viewId);
      if (!p) return;
      const action = btn.dataset.action;
      if (action === 'toggle-all') {
        NQ.profiles.setUnlockedAll(p, !p.unlockedAll);
        if (p.unlockedAll) NQ.audio.sfx('unlock');
        render();
        NQ.ui.toast(p.unlockedAll ? 'All chapters are open for practice.' : 'All-chapter access is off. Earned chapters stay open.', 'success');
      } else if (action === 'parent-unlock') {
        const c = NQ.content.getChapter(btn.dataset.chapter);
        if (!c) return;
        NQ.profiles.setParentUnlock(p, c.id, true);
        NQ.audio.sfx('unlock');
        render();
        NQ.ui.toast(c.title + ' is open for practice.', 'success');
      } else if (action === 'parent-lock') {
        const c = NQ.content.getChapter(btn.dataset.chapter);
        if (!c) return;
        NQ.profiles.setParentUnlock(p, c.id, false);
        render();
        NQ.ui.toast(c.title + ' is closed for practice.', 'info');
      } else if (action === 'parent-reset') {
        openResetConfirm();
      } else if (action === 'voice-choose') {
        const name = btn.dataset.voiceName || '';
        NQ.readAloud.setSelectedVoice(name === '' ? null : name);
        render();
      } else if (action === 'voice-preview') {
        const name = btn.dataset.voiceName || '';
        NQ.readAloud.speakSample(name === '' ? null : name);
      }
    });

    /* Fill the voice list when the browser provides it late. */
    if (NQ.readAloud && NQ.readAloud.hasApi && NQ.readAloud.hasApi()) {
      const rerender = function () {
        const screen = document.getElementById('screen-parent');
        if (screen && screen.classList.contains('is-active')) render();
      };
      const s = window.speechSynthesis;
      try { if (typeof s.addEventListener === 'function') s.addEventListener('voiceschanged', rerender); } catch (e) { /* no-op */ }
      try { if (typeof window.addEventListener === 'function') window.addEventListener('voiceschanged', rerender); } catch (e) { /* no-op */ }
      try {
        const prev = s.onvoiceschanged;
        s.onvoiceschanged = function (ev) {
          if (typeof prev === 'function') { try { prev.call(s, ev); } catch (err) { /* no-op */ } }
          rerender();
        };
      } catch (e) { /* no-op */ }
    }
  }

  function openGate() {
    const options = [36, 42, 48];
    const html =
      '<div class="gate">' +
        '<div class="gate__badge">' + art.icon('grownup') + '</div>' +
        '<p class="modal-text">This area is for grown-ups. Solve this to continue.</p>' +
        '<div class="gate-question">6 × 7 = ?</div>' +
        '<div class="gate-options">' +
          options.map(function (n) { return '<button type="button" class="gate-btn" data-gate-answer="' + n + '" data-sfx="none">' + n + '</button>'; }).join('') +
        '</div>' +
        '<p class="gate-error" data-gate-error role="alert" hidden></p>' +
      '</div>';
    NQ.ui.openModal({ title: 'Grown-ups only', html: html, name: 'parent-gate', onMount: function (w) {
      const error = w.querySelector('[data-gate-error]');
      w.querySelectorAll('[data-gate-answer]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const value = Number(btn.dataset.gateAnswer);
          if (value === 42) {
            NQ.audio.sfx('unlock');
            sessionUnlocked = true;
            NQ.ui.closeModal(true);
            NQ.app.show('parent');
            return;
          }
          btn.classList.add('is-wrong');
          btn.disabled = true;
          error.hidden = false;
          error.textContent = 'Not quite. Try 6 × 7 again.';
          NQ.audio.sfx('wrong');
        });
      });
    } });
  }

  NQ.parent = {
    render: render,
    enter: function () {
      if (sessionUnlocked) { NQ.app.show('parent'); return; }
      openGate();
    },
    lock: function () { sessionUnlocked = false; }
  };
})();
