/* Number Quest - the quest map: trail, stars, locks and the quest sheet. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;
  let bound = false;

  function starIcons(count) {
    let html = '';
    for (let i = 1; i <= 3; i++) html += art.icon('star', 'qs ' + (i <= count ? 'is-on' : 'is-off'));
    return html;
  }

  function questLink(i, currentSide) {
    if (i === 0) return '';
    const prevX = (i - 1) % 2 === 0 ? 49 : 311;
    const curX = currentSide === 'left' ? 49 : 311;
    return '<svg class="quest-link" viewBox="0 0 360 58" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M ' + prevX + ' -2 C ' + prevX + ' 30, ' + curX + ' 24, ' + curX + ' 60" vector-effect="non-scaling-stroke"/></svg>';
  }

  function render() {
    const root = document.getElementById('screen-map');
    if (!root) return;
    bind();
    const p = NQ.profiles.getActive();
    if (!p) { NQ.app.show('profiles'); return; }
    const backdrop = (NQ.shop && NQ.shop.activeBackdrop) ? NQ.shop.activeBackdrop(p) : null;
    root.classList.toggle('backdrop-sunset', backdrop === 'sunset');
    root.classList.toggle('backdrop-night', backdrop === 'night');
    const chapters = NQ.content.listChapters();
    const total = chapters.length;
    const stars = NQ.profiles.totalStars(p);
    const completed = NQ.profiles.completedCount(p);
    const pct = total ? Math.round((completed / total) * 100) : 0;
    const allDone = completed >= total;
    const nextChapter = chapters.find(function (c) {
      return NQ.profiles.isUnlocked(p, c.id) && NQ.profiles.bestStars(p, c.id) === 0;
    });
    const nextId = nextChapter ? nextChapter.id : null;

    const rows = chapters.map(function (c, i) {
      const unlocked = NQ.profiles.isUnlocked(p, c.id);
      const best = NQ.profiles.bestStars(p, c.id);
      const done = best > 0;
      const current = c.id === nextId;
      const side = i % 2 === 0 ? 'left' : 'right';
      const practice = unlocked && !NQ.profiles.isUnlockedByProgress(p, c.id);
      const stateText = !unlocked ? 'Locked' : done ? 'Play again' : current ? 'Start here' : practice ? 'Practice' : 'Open';
      const label = 'Quest ' + (i + 1) + ', ' + c.title + ', ' + c.quest + '. ' +
        (!unlocked ? 'Locked. Finish the quest before it to open it.' : done ? 'Completed with ' + best + ' of 3 stars.' : 'Ready to play.');
      return '<div class="quest-row quest-row--' + side + (unlocked ? '' : ' is-locked') + (current ? ' is-current' : '') + (done ? ' is-done' : '') + '" style="--accent:' + c.color + ';--soft:' + c.soft + ';--deep:' + c.deep + '">' +
        questLink(i, side) +
        '<div class="quest-pin" aria-hidden="true"><span class="quest-pin__icon">' + art.icon(unlocked ? c.icon : 'lock') + '</span>' + (done ? '<span class="quest-pin__check">' + art.icon('check') + '</span>' : '') + '</div>' +
        '<button type="button" class="quest-card" data-action="open-quest" data-chapter="' + c.id + '"' + (unlocked ? '' : ' aria-disabled="true"') + ' aria-label="' + esc(label) + '">' +
          '<span class="quest-kicker">Quest ' + (i + 1) + ' · ' + esc(c.skillName) + '</span>' +
          '<strong class="quest-title">' + esc(c.title) + '</strong>' +
          '<span class="quest-sub">' + esc(c.quest) + '</span>' +
          '<span class="quest-stars" aria-hidden="true">' + starIcons(best) + '</span>' +
          '<span class="quest-state">' + stateText + '</span>' +
        '</button>' +
      '</div>';
    }).join('');

    root.innerHTML =
      '<header class="world-header">' +
        '<button class="player-chip" type="button" data-action="open-players" aria-label="Players. Tap to switch player or add a player.">' +
          '<span class="player-chip__avatar">' + art.avatar(p.avatar) + '</span>' +
          '<span class="player-chip__text"><small>' + esc(art.lookName(p.look)) + (p.title ? ' · ' + esc(p.title) : '') + '</small><strong>' + esc(p.name) + '</strong></span>' +
        '</button>' +
        '<div class="header-stats">' +
          '<span class="stat-pill stat-pill--coin" aria-label="' + p.coins + ' coins">' + art.icon('coin') + '<b>' + p.coins + '</b></span>' +
          '<span class="stat-pill stat-pill--star" aria-label="' + stars + ' stars">' + art.icon('star') + '<b>' + stars + '</b></span>' +
          NQ.ui.muteButton() +
        '</div>' +
      '</header>' +
      '<div class="screen__scroll map-scroll" data-testid="map-scroll">' +
        '<section class="story-card' + (allDone ? ' is-complete' : '') + '" data-testid="story-card">' +
          '<div class="story-decor" aria-hidden="true"><span class="story-sun"></span><span class="story-cloud story-cloud--a"></span><span class="story-cloud story-cloud--b"></span><span class="story-hill story-hill--back"></span><span class="story-hill story-hill--front"></span></div>' +
          '<div class="story-copy">' +
            '<span class="eyebrow">' + (allDone ? 'Trail complete!' : 'Your quest') + '</span>' +
            '<h1>' + (allDone ? 'The Number Star shines!' : 'Light the Number Star') + '</h1>' +
            '<p>' + (allDone ? 'You lit all ' + total + ' trail lamps! Replay any quest to collect all ' + (total * 3) + ' stars.' : 'Pip the Fox needs your help. Finish quests to light the trail lamps and wake the Number Star.') + '</p>' +
            '<div class="story-progress"><div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + completed + '" aria-label="Trail lamps lit"><i style="width:' + pct + '%"></i></div><span>' + completed + ' / ' + total + ' lit</span></div>' +
          '</div>' +
          '<div class="story-pip" aria-hidden="true">' + art.pip(p.look) + '</div>' +
        '</section>' +
        (NQ.shop
          ? '<button type="button" class="shop-entry" data-action="open-shop" data-testid="shop-entry" aria-label="Open Pip’s coin shop. You have ' + p.coins + ' coins.">' +
              '<span class="shop-entry__pip" aria-hidden="true">' + art.pip(p.look) + '</span>' +
              '<span class="shop-entry__copy"><small>Pip’s coin shop</small><strong>Spend coins on new looks</strong></span>' +
              '<span class="shop-entry__coins">' + art.icon('coin') + '<b>' + p.coins + '</b></span>' +
            '</button>'
          : '') +
        '<div class="topic-banner"><span class="topic-banner__line"></span><span class="topic-banner__text">' + esc(NQ.content.listTopics()[0] ? NQ.content.listTopics()[0].name : 'Adventure') + '</span><span class="topic-banner__line"></span></div>' +
        '<div class="trail" data-testid="quest-trail">' + rows + '</div>' +
        '<p class="privacy-note">' + art.icon('heart') + ' No ads. No accounts. Progress stays on this phone.</p>' +
      '</div>' +
      NQ.ui.bottomNav('map');
    NQ.ui.syncMuteButtons();
  }

  function openQuestSheet(chapterId) {
    const c = NQ.content.getChapter(chapterId);
    const p = NQ.profiles.getActive();
    if (!c || !p) return;
    const best = NQ.profiles.bestStars(p, chapterId);
    const done = best > 0;
    /* A grown-up can open a chapter for practice before it has been played. */
    const parentOpen = !!p.unlockedAll || (p.parentUnlocked || []).indexOf(chapterId) !== -1;
    const canPractice = done || parentOpen;
    const html =
      '<div class="quest-sheet" style="--accent:' + c.color + ';--soft:' + c.soft + ';--deep:' + c.deep + '">' +
        '<div class="quest-sheet__banner">' +
          '<div class="quest-sheet__pin">' + art.icon(c.icon) + '</div>' +
          '<div><span class="eyebrow">' + esc(c.skillName) + '</span><h3>' + esc(c.title) + '</h3><p class="quest-sheet__game">' + esc(c.quest) + '</p></div>' +
        '</div>' +
        '<p class="modal-text">' + esc(c.blurb) + '</p>' +
        '<div class="quest-sheet__meta">' +
          '<div class="quest-sheet__best"><span>Best stars</span><div class="quest-stars quest-stars--lg">' + starIcons(best) + '</div></div>' +
          '<div class="quest-sheet__how">' + art.icon('bulb') + '<span>' + esc(c.how) + '</span></div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn--primary btn--lg btn--full" data-action="start-teach" data-chapter="' + c.id + '">' + art.icon('play') + ' ' + (done ? 'Learn & Play Again' : 'Learn & Play') + '</button>' +
          (canPractice ? '<button type="button" class="btn btn--secondary btn--full" data-action="start-practice" data-chapter="' + c.id + '">Quick practice (skip lesson)</button>' : '') +
          '<button type="button" class="btn btn--ghost btn--full" data-modal-close data-sfx="none">Not now</button>' +
        '</div>' +
      '</div>';
    const wrap = NQ.ui.openModal({ title: c.quest, html: html, name: 'quest-sheet', onMount: function (w) {
      w.querySelectorAll('[data-modal-close]').forEach(function (b) {
        b.addEventListener('click', function () { NQ.ui.closeModal(); });
      });
      const teachBtn = w.querySelector('[data-action="start-teach"]');
      const practiceBtn = w.querySelector('[data-action="start-practice"]');
      if (teachBtn) teachBtn.addEventListener('click', function () {
        NQ.ui.closeModal(true);
        NQ.lesson.start(c.id, { skipTeach: false });
      });
      if (practiceBtn) practiceBtn.addEventListener('click', function () {
        NQ.ui.closeModal(true);
        NQ.lesson.start(c.id, { skipTeach: true });
      });
    } });
    return wrap;
  }

  function bind() {
    if (bound) return;
    bound = true;
    const root = document.getElementById('screen-map');
    root.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'open-players') {
        NQ.start.openPlayersModal();
        return;
      }
      if (action === 'open-shop') {
        if (NQ.shop) NQ.shop.open();
        return;
      }
      if (action === 'open-quest') {
        const id = btn.dataset.chapter;
        const p = NQ.profiles.getActive();
        if (!p) return;
        if (!NQ.profiles.isUnlocked(p, id)) {
          NQ.audio.sfx('wrong');
          NQ.ui.toast('Finish the quest before this one to open it.', 'info');
          return;
        }
        openQuestSheet(id);
      }
    });
  }

  NQ.map = { render: render, openQuestSheet: openQuestSheet };
})();
