/* Mini-game: Flip the Fact. Find the division fact with the times fact as a helper. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;

  NQ.games.register('divide-facts', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let locked = false;
      let shown = false;

      function helperHTML() {
        if (!shown) return '';
        return '<div class="divide-helper-panel" data-testid="times-fact-helper">' +
          NQ.division.factLink({ a: q.a, b: q.b, showTimes: true, showDivision: false }) +
          '<p class="divide-helper__note">' + art.icon('bulb') + ' <span>' + q.b + ' × ' + q.a + ' = ' + q.product + ', so ' + q.product + ' ÷ ' + q.b + ' = ' + q.a + '.</span></p>' +
          '</div>';
      }

      function render() {
        stage.innerHTML =
          '<div class="game game-facts' + (locked ? ' is-locked' : '') + '">' +
            '<div class="prompt-card"><p class="prompt-eq" data-testid="prompt">' + esc(q.prompt) + '</p><p class="prompt-sub">Which times fact helps you?</p></div>' +
            '<div class="helper-row">' +
              '<button type="button" class="helper-btn" data-action="show-times-fact" aria-expanded="' + (shown ? 'true' : 'false') + '">' + art.icon('bulb') + ' ' + (shown ? 'Times fact shown' : 'Show the times fact') + '</button>' +
            '</div>' +
            helperHTML() +
            '<p class="pick-label">Pick the answer</p>' +
            '<div class="choice-grid" data-testid="choices">' +
              q.choices.map(function (c) {
                return '<button type="button" class="choice-btn" data-action="answer" data-value="' + c + '" data-sfx="none">' + c + '</button>';
              }).join('') +
            '</div>' +
          '</div>';

        const helpBtn = stage.querySelector('[data-action="show-times-fact"]');
        if (helpBtn) helpBtn.addEventListener('click', function () {
          if (locked || shown) return;
          shown = true;
          render();
          const first = stage.querySelector('.choice-btn:not([disabled])');
          if (first) first.focus({ preventScroll: true });
        });
        stage.querySelectorAll('[data-action="answer"]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (locked || b.disabled) return;
            ctx.submit(Number(b.dataset.value));
          });
        });
      }

      render();

      return {
        markWrong: function (value) {
          const btn = stage.querySelector('.choice-btn[data-value="' + String(value) + '"]');
          if (btn) { btn.disabled = true; btn.classList.add('is-wrong'); }
        },
        markCorrect: function (value) {
          locked = true;
          if (!shown) { shown = true; render(); }
          stage.querySelectorAll('.choice-btn').forEach(function (b) {
            b.disabled = true;
            if (Number(b.dataset.value) === Number(value)) b.classList.add('is-right');
            else b.classList.add('is-faded');
          });
        },
        focus: function () {
          const btn = stage.querySelector('.choice-btn:not([disabled])');
          if (btn) btn.focus({ preventScroll: true });
        }
      };
    }
  });
})();
