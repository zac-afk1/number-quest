/* Mini-game: Column Quest. Solve carrying and borrowing problems column by column.
   The "Show me how" helper explains each column, one step at a time. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.games.register('column', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let stepIndex = 0;
      let helped = false;
      let locked = false;
      const digits = { ones: '', tens: '' };

      function marks() {
        if (q.op === '+') return stepIndex > 0 ? 'carry' : 'none';
        return (stepIndex > 0 || helped) ? 'borrow' : 'none';
      }

      function render() {
        const step = q.steps[stepIndex];
        const place = step.place;
        stage.innerHTML =
          '<div class="game game-column' + (locked ? ' is-locked' : '') + '">' +
            '<div class="prompt-card prompt-card--column"><p class="prompt-eq" data-testid="prompt">' + q.prompt + '</p><p class="prompt-sub">' + (q.op === '+' ? 'Carry a ten when the ones make 10 or more.' : 'Borrow a ten when you cannot subtract the ones.') + '</p></div>' +
            '<div class="column-stage">' +
              NQ.visuals.columnSum({
                a: q.a, b: q.b, op: q.op === '+' ? '+' : '−', marks: marks(),
                onesValue: digits.ones, tensValue: digits.tens,
                active: locked ? null : place
              }) +
              '<div class="column-guide">' +
                '<div class="pip-mini" aria-hidden="true">' + art.pip(ctx.profile ? ctx.profile.look : 'explorer') + '</div>' +
                '<div class="guide-bubble" aria-live="polite">' +
                  '<p class="guide-prompt">' + step.prompt + '</p>' +
                  (helped
                    ? '<p class="guide-helper" data-testid="column-helper">' + step.helper + '</p>'
                    : '<button type="button" class="helper-btn helper-btn--small" data-action="column-help">' + art.icon('bulb') + ' Show me how</button>') +
                '</div>' +
              '</div>' +
            '</div>' +
            (locked ? '' :
              '<div class="column-keypad" role="group" aria-label="Choose a digit for the ' + place + ' place">' +
                [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) {
                  return '<button type="button" class="key-btn" data-action="column-digit" data-digit="' + d + '" data-sfx="none" aria-label="Digit ' + d + '">' + d + '</button>';
                }).join('') +
              '</div>' +
              '<p class="keypad-note">Tap the digit for the <strong>' + place + '</strong> place.</p>') +
          '</div>';

        const helpBtn = stage.querySelector('[data-action="column-help"]');
        if (helpBtn) {
          helpBtn.addEventListener('click', function () {
            if (locked) return;
            helped = true;
            render();
            const firstKey = stage.querySelector('.key-btn');
            if (firstKey) firstKey.focus({ preventScroll: true });
          });
        }
        stage.querySelectorAll('[data-action="column-digit"]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (locked) return;
            NQ.audio.sfx('tap');
            const chosen = Number(btn.dataset.digit);
            const expected = q.steps[stepIndex].answerDigit;
            if (chosen !== expected) {
              helped = true;
              render();
              ctx.miss(chosen, q.steps[stepIndex].helper);
              return;
            }
            if (stepIndex === 0) {
              digits.ones = String(chosen);
              stepIndex = 1;
              helped = false;
              NQ.audio.sfx('step');
              render();
            } else {
              digits.tens = String(chosen);
              render();
              ctx.submit(q.answer);
            }
          });
        });
      }

      render();

      return {
        markWrong: function () { /* Wrong digits are handled one step at a time with ctx.miss. */ },
        markCorrect: function (value) {
          locked = true;
          stepIndex = 1;
          helped = true;
          digits.ones = String(Number(value) % 10);
          digits.tens = String(Math.floor(Number(value) / 10));
          render();
          stage.querySelector('.column-stage').classList.add('is-correct');
        },
        focus: function () {
          const b = stage.querySelector('.key-btn');
          if (b) b.focus({ preventScroll: true });
        }
      };
    }
  });
})();
