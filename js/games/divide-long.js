/* Mini-game: Step by Step long division. One-digit divisor, column by column.
   The helper walks through divide, multiply, subtract, bring down one step at a time. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;

  NQ.games.register('divide-long', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let stepIndex = 0;
      let helped = false;
      let locked = false;

      function currentStep() { return q.steps[stepIndex]; }

      function boardHTML() {
        const s = locked ? q.steps[q.steps.length - 1] : currentStep();
        return NQ.division.longBoard({
          dividend: q.a,
          divisor: q.b,
          quotient: q.quotient,
          work: q.work,
          rowCount: locked ? q.work.length : s.rows,
          quotCount: locked ? q.quotient.length : s.quot,
          activeQuot: !locked && s.type === 'ask' ? s.active : -1,
          remainder: q.remainder,
          done: locked
        });
      }

      function render() {
        const s = currentStep();
        const last = !!s.last;
        const ask = s.type === 'ask' && !locked;
        stage.innerHTML =
          '<div class="game game-long' + (locked ? ' is-locked' : '') + '">' +
            '<div class="prompt-card prompt-card--column"><p class="prompt-eq" data-testid="prompt">' + esc(q.prompt) + '</p><p class="prompt-sub">Divide, multiply, subtract, bring down.</p></div>' +
            '<div class="long-stage">' +
              boardHTML() +
              '<div class="column-guide">' +
                '<div class="pip-mini" aria-hidden="true">' + art.pip(ctx.profile ? ctx.profile.look : 'explorer') + '</div>' +
                '<div class="guide-bubble" aria-live="polite">' +
                  '<p class="guide-prompt">' + esc(s.prompt) + '</p>' +
                  (s.type === 'show' || helped
                    ? '<p class="guide-helper" data-testid="long-helper">' + esc(s.helper) + '</p>'
                    : '<button type="button" class="helper-btn helper-btn--small" data-action="long-help">' + art.icon('bulb') + ' Show me how</button>') +
                  (s.type === 'show'
                    ? '<button type="button" class="helper-btn helper-btn--small long-next" data-action="long-next">' +
                        (last ? 'Finish ' : 'Next step ') + art.icon('arrow-right') + '</button>'
                    : '') +
                '</div>' +
              '</div>' +
            '</div>' +
            (ask
              ? '<div class="divide-keypad keypad-wrap" role="group" aria-label="Choose a digit for the answer">' +
                  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) {
                    return '<button type="button" class="key-btn" data-action="long-digit" data-digit="' + d + '" data-sfx="none" aria-label="Digit ' + d + '">' + d + '</button>';
                  }).join('') +
                '</div>' +
                '<p class="keypad-note">Tap the digit for the <strong>' + s.place + '</strong> place of the answer.</p>'
              : '') +
          '</div>';

        const helpBtn = stage.querySelector('[data-action="long-help"]');
        if (helpBtn) helpBtn.addEventListener('click', function () {
          if (locked) return;
          helped = true;
          render();
          const key = stage.querySelector('.key-btn');
          if (key) key.focus({ preventScroll: true });
        });

        const nextBtn = stage.querySelector('[data-action="long-next"]');
        if (nextBtn) nextBtn.addEventListener('click', function () {
          if (locked) return;
          if (last) {
            locked = true;
            render();
            stage.querySelector('.long-stage').classList.add('is-correct');
            ctx.submit(q.answer);
            return;
          }
          stepIndex++;
          helped = false;
          NQ.audio.sfx('step');
          render();
          const key = stage.querySelector('.key-btn');
          if (key) key.focus({ preventScroll: true });
        });

        stage.querySelectorAll('[data-action="long-digit"]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (locked) return;
            NQ.audio.sfx('tap');
            const chosen = Number(btn.dataset.digit);
            if (chosen !== currentStep().digit) {
              helped = true;
              render();
              ctx.miss(chosen, currentStep().helper);
              return;
            }
            if (stepIndex >= q.steps.length - 1) {
              locked = true;
              render();
              ctx.submit(q.answer);
              return;
            }
            stepIndex++;
            helped = false;
            NQ.audio.sfx('step');
            render();
            const key = stage.querySelector('.key-btn');
            if (key) key.focus({ preventScroll: true });
          });
        });
      }

      render();

      return {
        markWrong: function () { /* Wrong digits are handled one step at a time with ctx.miss. */ },
        markCorrect: function () {
          locked = true;
          render();
          const s = stage.querySelector('.long-stage');
          if (s) s.classList.add('is-correct');
        },
        focus: function () {
          const b = stage.querySelector('.key-btn');
          if (b) b.focus({ preventScroll: true });
        }
      };
    }
  });
})();
