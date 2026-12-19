/* Mini-game: Family Houses. Pick the fact that belongs in the fact family. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;

  NQ.games.register('factfamily', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let locked = false;
      const rows = q.facts.map(function (f, i) { return i === q.hidden ? null : f; });

      stage.innerHTML =
        '<div class="game game-factfamily">' +
          '<div class="prompt-card"><p class="prompt-eq prompt-eq--small" data-testid="prompt">' + q.prompt + '</p><p class="prompt-sub">Use the same three numbers.</p></div>' +
          NQ.visuals.factHouse({ whole: q.whole, p1: q.p1, p2: q.p2, rows: rows, hidden: null }) +
          '<p class="pick-label">Pick the missing fact</p>' +
          '<div class="fact-choices" data-testid="choices">' +
            q.choices.map(function (c) {
              return '<button type="button" class="fact-choice" data-action="answer" data-value="' + esc(c) + '" data-sfx="none">' + esc(c) + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      stage.querySelectorAll('[data-action="answer"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (locked || btn.disabled) return;
          ctx.submit(btn.dataset.value);
        });
      });

      return {
        markWrong: function (value) {
          stage.querySelectorAll('.fact-choice').forEach(function (btn) {
            if (btn.dataset.value === String(value)) { btn.disabled = true; btn.classList.add('is-wrong'); }
          });
        },
        markCorrect: function (value) {
          locked = true;
          stage.querySelectorAll('.fact-choice').forEach(function (btn) {
            btn.disabled = true;
            if (btn.dataset.value === String(value)) btn.classList.add('is-right');
            else btn.classList.add('is-faded');
          });
        },
        focus: function () {
          const btn = stage.querySelector('.fact-choice:not([disabled])');
          if (btn) btn.focus({ preventScroll: true });
        }
      };
    }
  });
})();
