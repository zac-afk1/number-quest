/* Mini-game: Balloon Pop. Solve a fact within 10 and tap the matching balloon. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.games.register('balloon', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let locked = false;

      stage.innerHTML =
        '<div class="game game-balloon">' +
          '<div class="prompt-card prompt-card--balloon"><p class="prompt-eq" data-testid="prompt">' + q.prompt + '</p><p class="prompt-sub">' + (q.op === '+' ? 'Count on or use a double.' : 'Count back to find the answer.') + '</p></div>' +
          '<div class="balloon-sky" data-testid="balloon-sky">' +
            '<span class="sky-cloud sky-cloud--one" aria-hidden="true"></span><span class="sky-cloud sky-cloud--two" aria-hidden="true"></span>' +
            '<div class="balloon-grid">' +
              q.choices.map(function (c, i) {
                return '<button type="button" class="balloon balloon--' + (i % 4) + '" data-action="answer" data-value="' + c + '" data-sfx="none" aria-label="Answer ' + c + '">' +
                  '<span class="balloon__body">' + c + '</span><span class="balloon__knot" aria-hidden="true"></span><span class="balloon__string" aria-hidden="true"></span></button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>';

      stage.querySelectorAll('[data-action="answer"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (locked || btn.disabled) return;
          ctx.submit(Number(btn.dataset.value));
        });
      });

      return {
        markWrong: function (value) {
          const btn = stage.querySelector('.balloon[data-value="' + String(value) + '"]');
          if (btn) { btn.disabled = true; btn.classList.add('is-wrong'); }
        },
        markCorrect: function (value) {
          locked = true;
          stage.querySelectorAll('.balloon').forEach(function (b) {
            b.disabled = true;
            if (Number(b.dataset.value) === Number(value)) b.classList.add('is-right');
            else b.classList.add('is-faded');
          });
        },
        focus: function () {
          const btn = stage.querySelector('.balloon:not([disabled])');
          if (btn) btn.focus({ preventScroll: true });
        }
      };
    }
  });
})();
