/* Mini-game: Deal It Out. Share apples into baskets or make equal groups, with a dealing helper. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;

  NQ.games.register('divide-sharing', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let locked = false;
      let dealt = 0;
      let dealing = false;
      let timer = null;

      function noteText() {
        if (dealt >= q.total) {
          return q.mode === 'group'
            ? 'You made ' + q.groups + ' groups of ' + q.perGroup + '. Pick the answer!'
            : 'All shared. Each basket has ' + q.perGroup + '. Pick the answer!';
        }
        return 'Deal the apples one at a time. Keep the shares equal.';
      }

      function render() {
        stage.innerHTML =
          '<div class="game game-sharing' + (locked ? ' is-locked' : '') + '">' +
            '<div class="prompt-card"><p class="prompt-eq prompt-eq--small" data-testid="prompt">' + esc(q.prompt) + '</p><p class="prompt-sub">' + (q.mode === 'group' ? 'Fill baskets with ' + q.perGroup + ' apples each.' : 'Give every basket the same number.') + '</p></div>' +
            NQ.division.shareBoard({ total: q.total, groups: q.groups, perGroup: q.perGroup, mode: q.mode, dealt: dealt }) +
            '<div class="helper-row">' +
              '<button type="button" class="helper-btn" data-action="deal-out"' + (locked || dealing || dealt >= q.total ? ' disabled' : '') + '>' +
                art.icon(dealt >= q.total ? 'check' : 'sparkle') + ' ' + (dealt >= q.total ? 'All dealt' : dealing ? 'Dealing…' : 'Deal it out') +
              '</button>' +
              '<span class="helper-note" data-deal-note>' + noteText() + '</span>' +
            '</div>' +
            '<p class="pick-label">Pick the answer</p>' +
            '<div class="choice-grid" data-testid="choices">' +
              q.choices.map(function (c) {
                return '<button type="button" class="choice-btn" data-action="answer" data-value="' + c + '" data-sfx="none">' + c + '</button>';
              }).join('') +
            '</div>' +
          '</div>';

        const btn = stage.querySelector('[data-action="deal-out"]');
        if (btn) btn.addEventListener('click', dealOut);
        stage.querySelectorAll('[data-action="answer"]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (locked || b.disabled) return;
            ctx.submit(Number(b.dataset.value));
          });
        });
      }

      function dealOut() {
        if (locked || dealing || dealt >= q.total) return;
        dealing = true;
        NQ.audio.sfx('pop');
        render();
        const delay = NQ.util.prefersReducedMotion() ? 40 : 130;
        const tick = function () {
          if (!stage.isConnected || locked) return;
          dealt++;
          NQ.audio.sfx('pop');
          render();
          if (dealt < q.total) timer = window.setTimeout(tick, delay);
          else dealing = false;
        };
        timer = window.setTimeout(tick, delay);
      }

      render();

      return {
        markWrong: function (value) {
          const btn = stage.querySelector('.choice-btn[data-value="' + String(value) + '"]');
          if (btn) { btn.disabled = true; btn.classList.add('is-wrong'); }
        },
        markCorrect: function (value) {
          locked = true;
          dealing = false;
          if (timer) window.clearTimeout(timer);
          dealt = q.total;
          render();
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
