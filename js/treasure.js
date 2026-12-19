/* Number Quest - Treasure screen: Pip's looks and badges. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;
  let bound = false;

  function render() {
    const root = document.getElementById('screen-treasure');
    if (!root) return;
    bind();
    const p = NQ.profiles.getActive();
    if (!p) { NQ.app.show('profiles'); return; }
    const stars = NQ.profiles.totalStars(p);
    const maxStars = NQ.content.listChapters().length * 3;
    const owned = Array.isArray(p.badges) ? p.badges : [];
    const looks = NQ.rewards.looks;
    const equipped = NQ.rewards.getLook(p.look);

    const lookCards = looks.map(function (l) {
      const unlocked = stars >= l.stars;
      const wearing = p.look === l.id;
      return '<button type="button" class="look-card' + (wearing ? ' is-wearing' : '') + (unlocked ? '' : ' is-locked') + '" data-action="wear-look" data-look="' + l.id + '"' + (unlocked ? '' : ' disabled') + ' aria-pressed="' + (wearing ? 'true' : 'false') + '" aria-label="' + esc(l.name + (unlocked ? (wearing ? ', wearing now' : ', tap to wear') : ', locked. Earn ' + l.stars + ' stars to unlock.')) + '">' +
        '<span class="look-card__pip">' + art.pip(l.id) + '</span>' +
        '<strong class="look-card__name">' + esc(l.name) + '</strong>' +
        '<span class="look-card__status">' + (wearing ? art.icon('check') + ' Wearing' : unlocked ? 'Tap to wear' : art.icon('lock') + ' ' + l.stars + ' stars') + '</span>' +
      '</button>';
    }).join('');

    const badgeCards = NQ.rewards.badges.map(function (b) {
      const earned = owned.indexOf(b.id) !== -1;
      return '<div class="badge-card' + (earned ? ' is-earned' : ' is-locked') + '" data-badge="' + b.id + '">' +
        '<span class="badge-card__ico">' + art.icon(earned ? b.icon : 'lock') + '</span>' +
        '<strong>' + esc(b.name) + '</strong>' +
        '<small>' + esc(b.desc) + '</small>' +
        (earned ? '<span class="badge-card__tag">' + art.icon('check') + ' Earned</span>' : '<span class="badge-card__tag">Not yet</span>') +
      '</div>';
    }).join('');

    root.innerHTML =
      '<header class="sub-header">' +
        '<div><span class="eyebrow">Pip’s closet</span><h1>Treasure</h1></div>' +
        '<div class="header-stats">' + NQ.ui.muteButton() + '</div>' +
      '</header>' +
      '<div class="screen__scroll treasure-scroll" data-testid="treasure-scroll">' +
        '<section class="treasure-stage" style="--look-color:' + '#7C5CE6' + '">' +
          '<div class="treasure-rays" aria-hidden="true"></div>' +
          '<div class="treasure-pip">' + art.pip(p.look) + '</div>' +
          '<div class="treasure-copy">' +
            '<span class="treasure-pill">' + art.icon('star') + ' ' + stars + ' of ' + maxStars + ' stars</span>' +
            '<strong>' + esc(equipped.name) + '</strong>' +
            '<span>' + esc(equipped.desc) + '</span>' +
          '</div>' +
        '</section>' +
        '<section class="panel">' +
          '<div class="section-head"><h2>Pip’s looks</h2><span>Earn stars to unlock more</span></div>' +
          '<div class="look-grid">' + lookCards + '</div>' +
        '</section>' +
        '<section class="panel">' +
          '<div class="section-head"><h2>Badges</h2><span>' + owned.length + ' of ' + NQ.rewards.badges.length + ' earned</span></div>' +
          '<div class="badge-grid">' + badgeCards + '</div>' +
        '</section>' +
        (NQ.gear && NQ.gear.treasureSections ? NQ.gear.treasureSections(p) : '') +
        '<p class="privacy-note">' + art.icon('heart') + ' Everything here is saved on this phone.</p>' +
      '</div>' +
      NQ.ui.bottomNav('treasure');
    NQ.ui.syncMuteButtons();
  }

  function bind() {
    if (bound) return;
    bound = true;
    const root = document.getElementById('screen-treasure');
    root.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action="wear-look"]');
      if (!btn || btn.disabled) return;
      const id = btn.dataset.look;
      const p = NQ.profiles.getActive();
      if (!p) return;
      const changed = p.look !== id;
      if (NQ.profiles.setLook(id)) {
        if (changed) {
          NQ.audio.sfx('unlock');
          NQ.ui.toast('Pip is wearing ' + NQ.rewards.getLook(id).name + '!', 'success');
        }
        render();
      }
    });
  }

  NQ.treasure = { render: render };
})();
