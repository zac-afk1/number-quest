/* Number Quest - welcome screen and player picker / player creation modals. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;
  let bound = false;
  let selectedAvatar = 'sunny';

  function render() {
    const root = document.getElementById('screen-profiles');
    if (!root) return;
    bind();
    const list = NQ.profiles.all();
    const playersHTML = list.length
      ? '<div class="start-players"><span class="start-players__label">Continue as</span><div class="start-players__row">' +
          list.map(function (p) {
            return '<button type="button" class="start-player" data-action="choose-profile" data-id="' + p.id + '" aria-label="Play as ' + esc(p.name) + '">' +
              '<span class="start-player__avatar">' + art.avatar(p.avatar) + '</span><span>' + esc(p.name) + '</span></button>';
          }).join('') +
        '</div></div>'
      : '';

    root.innerHTML =
      '<div class="start-scroll" data-testid="start-screen">' +
        '<div class="start-art">' +
          '<div class="start-decor" aria-hidden="true"><span class="start-sun"></span><span class="start-cloud start-cloud--one"></span><span class="start-cloud start-cloud--two"></span><span class="start-hill start-hill--back"></span><span class="start-hill start-hill--front"></span></div>' +
          '<div class="start-logo">' +
            '<div class="logo-star" aria-hidden="true">' + art.icon('star') + '</div>' +
            '<h1 class="logo">Number <span>Quest</span></h1>' +
            '<p class="logo-tag">A math adventure with Pip the Fox</p>' +
          '</div>' +
          '<div class="start-pip" aria-hidden="true">' + art.pip('explorer') + '</div>' +
        '</div>' +
        '<div class="start-content">' +
          '<div class="start-bubble"><strong>Hi, I’m Pip!</strong><span>Let’s light up the Number Star together. Learn a skill, play a game, and earn stars!</span></div>' +
          playersHTML +
          '<div class="start-features" aria-label="How it works">' +
            '<span>' + art.icon('book') + ' Learn</span><span>' + art.icon('play') + ' Play</span><span>' + art.icon('star') + ' Earn stars</span>' +
          '</div>' +
          '<button type="button" class="btn btn--primary btn--lg btn--full start-cta" data-action="start-new">' + art.icon('sparkle') + ' ' + (list.length ? 'Add a new explorer' : 'Start your quest') + '</button>' +
          '<p class="start-privacy">No ads · No accounts · Free to play</p>' +
        '</div>' +
      '</div>';
  }

  function openCreateModal() {
    selectedAvatar = 'sunny';
    const avatarButtons = art.avatarList.map(function (a, i) {
      return '<button type="button" class="avatar-choice' + (i === 0 ? ' is-selected' : '') + '" data-action="pick-avatar" data-avatar="' + a.id + '" aria-label="' + a.name + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' +
        art.avatar(a.id) + '<span>' + a.name + '</span></button>';
    }).join('');
    const html =
      '<form class="player-form" id="player-form" novalidate>' +
        '<label class="field-label" for="profile-name">What is your name?</label>' +
        '<input class="text-input" id="profile-name" name="name" type="text" maxlength="12" placeholder="Type a name" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" data-autofocus aria-describedby="name-help name-error">' +
        '<p class="field-help" id="name-help">Up to 12 letters.</p>' +
        '<p class="field-error" id="name-error" role="alert" hidden></p>' +
        '<fieldset class="avatar-field"><legend>Pick your buddy</legend><div class="avatar-grid">' + avatarButtons + '</div></fieldset>' +
        '<button type="submit" class="btn btn--primary btn--lg btn--full">Start exploring ' + art.icon('arrow-right') + '</button>' +
      '</form>';
    NQ.ui.openModal({ title: 'New explorer', html: html, name: 'create-profile', onMount: function (wrap) {
      const form = wrap.querySelector('#player-form');
      const input = wrap.querySelector('#profile-name');
      const error = wrap.querySelector('#name-error');
      const submit = form.querySelector('button[type="submit"]');

      wrap.querySelectorAll('[data-action="pick-avatar"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedAvatar = btn.dataset.avatar;
          wrap.querySelectorAll('[data-action="pick-avatar"]').forEach(function (b) {
            const on = b === btn;
            b.classList.toggle('is-selected', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
      });
      input.addEventListener('input', function () {
        input.classList.remove('is-invalid');
        error.hidden = true;
        error.textContent = '';
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const name = input.value.replace(/\s+/g, ' ').trim();
        if (!name) {
          input.classList.add('is-invalid');
          error.hidden = false;
          error.textContent = 'Please type a name first.';
          input.focus();
          NQ.audio.sfx('wrong');
          return;
        }
        const p = NQ.profiles.createProfile(name, selectedAvatar);
        if (!p) {
          error.hidden = false;
          error.textContent = 'This phone already has ' + NQ.profiles.MAX_PROFILES + ' players.';
          return;
        }
        NQ.ui.closeModal(true);
        NQ.audio.sfx('unlock');
        NQ.app.show('map');
        NQ.ui.toast('Welcome, ' + p.name + '!', 'success');
      });
      /* Make sure the submit button is easy to tap with a thumb. */
      if (submit) submit.classList.add('player-form__submit');
    } });
  }

  function openPlayersModal() {
    const list = NQ.profiles.all();
    const active = NQ.profiles.getActive();
    if (!active) return;
    const canAdd = list.length < NQ.profiles.MAX_PROFILES;
    const rows = list.map(function (p) {
      const current = p.id === active.id;
      return '<button type="button" class="player-row' + (current ? ' is-current' : '') + '" data-action="switch-player" data-id="' + p.id + '" aria-label="Switch to ' + esc(p.name) + '">' +
        '<span class="player-row__avatar">' + art.avatar(p.avatar) + '</span>' +
        '<span class="player-row__info"><strong>' + esc(p.name) + '</strong><small>' + NQ.profiles.totalStars(p) + ' stars · ' + esc(art.lookName(p.look)) + '</small></span>' +
        (current ? '<span class="tag tag--earned">' + art.icon('check') + ' Playing</span>' : '<span class="player-row__go">' + art.icon('arrow-right') + '</span>') +
      '</button>';
    }).join('');
    const html =
      '<div class="player-list">' + rows + '</div>' +
      (canAdd
        ? '<button type="button" class="btn btn--secondary btn--full add-player-btn" data-action="add-player">' + art.icon('sparkle') + ' Add a player</button>'
        : '<p class="field-help">You can have up to ' + NQ.profiles.MAX_PROFILES + ' players on this phone.</p>') +
      '<p class="field-help">Each player has their own stars, coins and badges. Progress is saved on this phone.</p>';
    NQ.ui.openModal({ title: 'Players', html: html, name: 'players', onMount: function (wrap) {
      wrap.querySelectorAll('[data-action="switch-player"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.dataset.id;
          const p = NQ.profiles.get(id);
          if (!p) return;
          if (id === active.id) { NQ.ui.closeModal(); return; }
          NQ.profiles.setActive(id);
          NQ.ui.closeModal(true);
          NQ.app.show('map');
          NQ.ui.toast(p.name + ' is playing now.', 'success');
        });
      });
      const add = wrap.querySelector('[data-action="add-player"]');
      if (add) add.addEventListener('click', function () { openCreateModal(); });
    } });
  }

  function bind() {
    if (bound) return;
    bound = true;
    const root = document.getElementById('screen-profiles');
    root.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'start-new') {
        openCreateModal();
      } else if (btn.dataset.action === 'choose-profile') {
        const p = NQ.profiles.get(btn.dataset.id);
        if (p) { NQ.profiles.setActive(p.id); NQ.app.show('map'); }
      }
    });
  }

  NQ.start = { render: render, openCreateModal: openCreateModal, openPlayersModal: openPlayersModal };
})();
