/* Mini-game: Hop Along. Watch the firefly hop on the number line, then pick the landing number. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.games.register('numberline', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      const hops = Math.abs(q.delta);
      const dir = q.delta > 0 ? 1 : -1;
      let locked = false;
      let steps = 0;
      let running = false;
      let timer = null;

      stage.innerHTML =
        '<div class="game game-numberline">' +
          '<div class="prompt-card"><p class="prompt-eq" data-testid="prompt">' + q.prompt + '</p><p class="prompt-sub">Use the number line to help you.</p></div>' +
          '<div class="nl-stage" data-nl-stage>' +
            NQ.visuals.numberLine({ min: 0, max: 20, start: q.start, delta: q.delta, steps: 0, color: ctx.chapter.color }) +
          '</div>' +
          '<div class="helper-row">' +
            '<button type="button" class="helper-btn" data-action="show-hops">' + art.icon('firefly') + ' Show my hops</button>' +
            '<span class="helper-note" data-nl-note>Hop ' + hops + ' spot' + (hops === 1 ? '' : 's') + ' to the ' + (dir > 0 ? 'right' : 'left') + '.</span>' +
          '</div>' +
          '<p class="pick-label">Where does the firefly land?</p>' +
          '<div class="choice-grid" data-testid="choices">' +
            q.choices.map(function (c) {
              return '<button type="button" class="choice-btn" data-action="answer" data-value="' + c + '" data-sfx="none">' + c + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      const nlStage = stage.querySelector('[data-nl-stage]');
      const note = stage.querySelector('[data-nl-note]');
      const helperBtn = stage.querySelector('[data-action="show-hops"]');

      function draw() {
        nlStage.innerHTML = NQ.visuals.numberLine({ min: 0, max: 20, start: q.start, delta: q.delta, steps: steps, color: ctx.chapter.color });
      }

      helperBtn.addEventListener('click', function () {
        if (locked || running || steps >= hops) return;
        running = true;
        helperBtn.disabled = true;
        helperBtn.innerHTML = art.icon('firefly') + ' Hopping…';
        const delay = NQ.util.prefersReducedMotion() ? 60 : 340;
        const tick = function () {
          if (!stage.isConnected || locked) return;
          steps++;
          draw();
          NQ.audio.sfx('step');
          note.textContent = 'Hop ' + steps + ' of ' + hops + ': ' + (q.start + dir * steps) + '.';
          if (steps >= hops) {
            running = false;
            helperBtn.innerHTML = art.icon('check') + ' Hops shown';
            note.textContent = 'The firefly landed on ' + q.answer + '. Pick that number!';
            return;
          }
          timer = window.setTimeout(tick, delay);
        };
        timer = window.setTimeout(tick, 180);
      });

      stage.querySelectorAll('[data-action="answer"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (locked || btn.disabled) return;
          ctx.submit(Number(btn.dataset.value));
        });
      });

      return {
        markWrong: function (value) {
          const btn = stage.querySelector('.choice-btn[data-value="' + String(value) + '"]');
          if (btn) { btn.disabled = true; btn.classList.add('is-wrong'); }
        },
        markCorrect: function (value) {
          locked = true;
          if (timer) window.clearTimeout(timer);
          running = false;
          steps = hops;
          draw();
          helperBtn.disabled = true;
          helperBtn.innerHTML = art.icon('check') + ' Hops shown';
          note.textContent = 'Yes! Start at ' + q.start + ' and hop ' + hops + ' to land on ' + q.answer + '.';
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
