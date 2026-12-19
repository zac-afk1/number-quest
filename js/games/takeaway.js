/* Mini-game: Pop & Count. Pop the bubbles, then count the ones that are left. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.games.register('takeaway', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let locked = false;
      let popped = 0;
      let popping = false;
      let timers = [];

      function bubblesHTML() {
        let html = '';
        for (let i = 0; i < q.a; i++) {
          html += '<span class="pop-object' + (i >= q.a - q.b ? ' is-target' : '') + '" data-bubble="' + i + '">' + art.object('bubble') + '<span class="pop-mark" aria-hidden="true">×</span></span>';
        }
        return html;
      }

      stage.innerHTML =
        '<div class="game game-takeaway">' +
          '<div class="prompt-card"><p class="prompt-eq" data-testid="prompt">' + q.prompt + '</p><p class="prompt-sub">Pop ' + q.b + ' bubbles. How many are left?</p></div>' +
          '<div class="bubble-bay" data-testid="bubble-bay"><div class="bubble-water"></div><div class="object-grid object-grid--bay">' + bubblesHTML() + '</div></div>' +
          '<div class="helper-row">' +
            '<button type="button" class="helper-btn" data-action="pop-bubbles" data-sfx="pop">' + art.icon('bubble') + ' Pop ' + q.b + ' bubbles</button>' +
            '<span class="helper-note" data-pop-note>Tap the button to pop them.</span>' +
          '</div>' +
          '<p class="pick-label">How many bubbles are left?</p>' +
          '<div class="choice-grid" data-testid="choices">' +
            q.choices.map(function (c) {
              return '<button type="button" class="choice-btn" data-action="answer" data-value="' + c + '" data-sfx="none">' + c + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      const note = stage.querySelector('[data-pop-note]');
      const helperBtn = stage.querySelector('[data-action="pop-bubbles"]');
      const targets = Array.prototype.slice.call(stage.querySelectorAll('.pop-object.is-target'));

      function popOne(el) {
        if (!el || el.classList.contains('is-popped')) return;
        el.classList.add('is-popped');
        popped++;
      }

      function finishPopping() {
        popping = false;
        helperBtn.disabled = true;
        helperBtn.innerHTML = art.icon('check') + ' All popped';
        note.textContent = q.b + ' bubbles popped. Count the bubbles that are still floating.';
      }

      helperBtn.addEventListener('click', function () {
        if (locked || popping || popped >= q.b) return;
        popping = true;
        helperBtn.disabled = true;
        helperBtn.innerHTML = art.icon('bubble') + ' Popping…';
        const delay = NQ.util.prefersReducedMotion() ? 40 : 320;
        let i = 0;
        const tick = function () {
          if (!stage.isConnected) return;
          if (popped >= q.b || i >= targets.length) { finishPopping(); return; }
          popOne(targets[i]);
          i++;
          NQ.audio.sfx('pop');
          if (popped >= q.b) {
            timers.push(window.setTimeout(finishPopping, 260));
          } else {
            timers.push(window.setTimeout(tick, delay));
          }
        };
        tick();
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
          timers.forEach(function (t) { window.clearTimeout(t); });
          popping = false;
          targets.forEach(popOne);
          finishPopping();
          note.textContent = 'Yes! ' + q.a + ' take away ' + q.b + ' leaves ' + q.answer + '.';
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
