/* Mini-game: Bridge to 20. Make ten first, then pick the stepping stone with the answer. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.games.register('bridge', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let locked = false;
      let helperOpen = false;

      stage.innerHTML =
        '<div class="game game-bridge">' +
          '<div class="prompt-card prompt-card--bridge"><p class="prompt-eq" data-testid="prompt">' + q.prompt + '</p><p class="prompt-sub">Make 10 first, then finish the trip.</p></div>' +
          '<div class="helper-row helper-row--bridge">' +
            '<button type="button" class="helper-btn" data-action="toggle-helper" aria-expanded="false">' + art.icon('bulb') + ' Show ten-frame helper</button>' +
            '<span class="helper-note">' + (q.op === '+' ? 'Give some to make 10.' : 'Get to 10 first.') + '</span>' +
          '</div>' +
          '<div class="bridge-helper-panel" data-bridge-helper hidden></div>' +
          '<div class="river" data-testid="river">' +
            '<div class="river__waves" aria-hidden="true"></div>' +
            '<div class="stone-grid">' +
              q.choices.map(function (c, i) {
                return '<button type="button" class="stone stone--' + (i % 4) + '" data-action="answer" data-value="' + c + '" data-sfx="none" aria-label="Answer ' + c + '">' + c + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<p class="pick-label">Which stone is the answer?</p>' +
        '</div>';

      const helperBtn = stage.querySelector('[data-action="toggle-helper"]');
      const helperPanel = stage.querySelector('[data-bridge-helper]');

      function drawHelper() {
        helperPanel.hidden = !helperOpen;
        helperPanel.innerHTML = helperOpen ? NQ.visuals.bridgeHelper(q) : '';
        helperBtn.setAttribute('aria-expanded', helperOpen ? 'true' : 'false');
        helperBtn.innerHTML = art.icon('bulb') + (helperOpen ? ' Hide ten-frame helper' : ' Show ten-frame helper');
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

      return {
        markWrong: function (value) {
          const btn = stage.querySelector('.stone[data-value="' + String(value) + '"]');
          if (btn) { btn.disabled = true; btn.classList.add('is-wrong'); }
          /* After a wrong try, show the ten-frame helper so the child can see why. */
          openHelper();
        },
        markCorrect: function (value) {
          locked = true;
          openHelper();
          stage.querySelectorAll('.stone').forEach(function (b) {
            b.disabled = true;
            if (Number(b.dataset.value) === Number(value)) b.classList.add('is-right');
            else b.classList.add('is-faded');
          });
        },
        focus: function () {
          const btn = stage.querySelector('.stone:not([disabled])');
          if (btn) btn.focus({ preventScroll: true });
        }
      };
    }
  });
})();
