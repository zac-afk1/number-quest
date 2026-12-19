/* Shared choice board for the three multiplication mini-games.
   Each game mounts its question, a helper button that opens a picture (groups, skip strip,
   dot array, ten-frames or split card), and four big answer buttons. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.multiplyChoice = function (stage, ctx, opts) {
    const q = ctx.question;
    let locked = false;
    let helperOpen = false;

    stage.innerHTML =
      '<div class="game game-multiply game-' + opts.game + '">' +
        '<div class="prompt-card prompt-card--multiply">' +
          '<p class="prompt-eq' + (q.prompt.length > 15 ? ' prompt-eq--small' : '') + '" data-testid="prompt">' + q.prompt + '</p>' +
          '<p class="prompt-sub">' + opts.sub + '</p>' +
        '</div>' +
        '<div class="helper-row">' +
          '<button type="button" class="helper-btn" data-action="toggle-helper" aria-expanded="false">' + art.icon('bulb') + ' ' + opts.helperLabel + '</button>' +
          '<span class="helper-note">' + opts.note + '</span>' +
        '</div>' +
        '<div class="mg-helper-panel" data-mg-helper hidden></div>' +
        '<p class="pick-label">Pick the answer</p>' +
        '<div class="mg-choices" data-testid="choices">' +
          q.choices.map(function (c) {
            return '<button type="button" class="choice-btn mg-choice" data-action="answer" data-value="' + c + '" data-sfx="none" aria-label="Answer ' + c + '">' + c + '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    const helperBtn = stage.querySelector('[data-action="toggle-helper"]');
    const helperPanel = stage.querySelector('[data-mg-helper]');

    function drawHelper() {
      helperPanel.hidden = !helperOpen;
      helperPanel.innerHTML = helperOpen ? opts.helper() : '';
      helperBtn.setAttribute('aria-expanded', helperOpen ? 'true' : 'false');
      helperBtn.innerHTML = art.icon('bulb') + (helperOpen ? ' Hide picture' : ' ' + opts.helperLabel);
    }

    function openHelper() {
      if (helperOpen) return;
      helperOpen = true;
      drawHelper();
    }

    helperBtn.addEventListener('click', function () {
      if (locked) return;
      helperOpen = !helperOpen;
      drawHelper();
      if (helperOpen) NQ.audio.sfx('step');
    });

    stage.querySelectorAll('[data-action="answer"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (locked || btn.disabled) return;
        ctx.submit(Number(btn.dataset.value));
      });
    });

    drawHelper();

    return {
      markWrong: function (value) {
        const btn = stage.querySelector('.mg-choice[data-value="' + String(value) + '"]');
        if (btn) { btn.disabled = true; btn.classList.add('is-wrong'); }
        /* After a wrong try, show the picture so the child can see why. */
        openHelper();
      },
      markCorrect: function (value) {
        locked = true;
        openHelper();
        stage.querySelectorAll('.mg-choice').forEach(function (b) {
          b.disabled = true;
          if (Number(b.dataset.value) === Number(value)) b.classList.add('is-right');
          else b.classList.add('is-faded');
        });
      },
      focus: function () {
        const btn = stage.querySelector('.mg-choice:not([disabled])');
        if (btn) btn.focus({ preventScroll: true });
      }
    };
  };
})();
