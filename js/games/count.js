/* Mini-game: Count & Combine. Tap apples to count both groups, then pick the total. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.games.register('count', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      const total = q.a + q.b;
      let locked = false;
      let countedOrder = [];
      let autoTimer = null;
      let running = false;

      function objectButtons(from, count, groupOffset) {
        let html = '';
        for (let i = 0; i < count; i++) {
          const n = groupOffset + i;
          html += '<button type="button" class="count-object" data-action="count-object" data-object="' + n + '" data-sfx="pop" aria-label="Apple ' + (n + 1) + '">' +
            art.object(q.object || 'apple') + '<span class="count-badge" aria-hidden="true"></span></button>';
        }
        return html;
      }

      function choicesHTML() {
        return q.choices.map(function (c) {
          return '<button type="button" class="choice-btn" data-action="answer" data-value="' + c + '" data-sfx="none">' + c + '</button>';
        }).join('');
      }

      stage.innerHTML =
        '<div class="game game-count">' +
          '<div class="prompt-card"><p class="prompt-eq" data-testid="prompt">' + q.prompt + '</p><p class="prompt-sub">Count all the apples. How many are there in all?</p></div>' +
          '<div class="count-board" data-testid="count-board">' +
            '<div class="count-group"><div class="object-grid object-grid--game" data-group="a">' + objectButtons(0, q.a, 0) + '</div><span class="group-label">' + q.a + ' apples</span></div>' +
            '<span class="count-op" aria-hidden="true">+</span>' +
            '<div class="count-group"><div class="object-grid object-grid--game" data-group="b">' + objectButtons(0, q.b, q.a) + '</div><span class="group-label">' + q.b + ' apples</span></div>' +
            '<span class="count-eq" aria-hidden="true">=</span>' +
            '<div class="count-total" data-total aria-label="Total unknown">?</div>' +
          '</div>' +
          '<div class="helper-row">' +
            '<button type="button" class="helper-btn" data-action="count-with-me" data-sfx="pop">' + art.icon('sparkle') + ' Count with me</button>' +
            '<span class="helper-note" data-count-note>Tap each apple to count it.</span>' +
          '</div>' +
          '<p class="pick-label">Pick the answer</p>' +
          '<div class="choice-grid" data-testid="choices">' + choicesHTML() + '</div>' +
        '</div>';

      const note = stage.querySelector('[data-count-note]');
      const helperBtn = stage.querySelector('[data-action="count-with-me"]');
      const objs = Array.prototype.slice.call(stage.querySelectorAll('.count-object'));
      const totalBox = stage.querySelector('[data-total]');

      function setBadge(btn, order) {
        if (!btn) return;
        btn.classList.add('is-counted');
        const badge = btn.querySelector('.count-badge');
        if (badge) badge.textContent = String(order);
      }

      function countAllInstantly() {
        countedOrder = [];
        objs.forEach(function (btn) { countedOrder.push(Number(btn.dataset.object)); setBadge(btn, countedOrder.length); });
      }

      function countObject(btn, fromAuto) {
        if (locked) return;
        if (running && !fromAuto) return;
        const n = Number(btn.dataset.object);
        if (countedOrder.indexOf(n) !== -1) return;
        countedOrder.push(n);
        setBadge(btn, countedOrder.length);
        if (countedOrder.length === total) {
          note.textContent = 'You counted ' + total + ' in all. Now pick the answer!';
          helperBtn.disabled = true;
          helperBtn.innerHTML = art.icon('check') + ' All counted';
        } else {
          note.textContent = 'You counted ' + countedOrder.length + '. Keep going!';
        }
      }

      objs.forEach(function (btn) {
        btn.addEventListener('click', function () { countObject(btn); });
      });

      helperBtn.addEventListener('click', function () {
        if (locked || running || countedOrder.length === total) return;
        running = true;
        helperBtn.disabled = true;
        helperBtn.innerHTML = art.icon('sparkle') + ' Counting…';
        const queue = objs.filter(function (b) { return countedOrder.indexOf(Number(b.dataset.object)) === -1; });
        const delay = NQ.util.prefersReducedMotion() ? 30 : 230;
        const tick = function () {
          if (!stage.isConnected) return;
          const btn = queue.shift();
          if (!btn) {
            running = false;
            note.textContent = 'You counted ' + total + ' in all. Now pick the answer!';
            helperBtn.innerHTML = art.icon('check') + ' All counted';
            return;
          }
          countObject(btn, true);
          autoTimer = window.setTimeout(tick, delay);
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
          if (autoTimer) window.clearTimeout(autoTimer);
          running = false;
          countAllInstantly();
          objs.forEach(function (b) { b.disabled = true; });
          totalBox.textContent = String(value);
          totalBox.classList.add('is-revealed');
          note.textContent = 'Yes! ' + q.a + ' and ' + q.b + ' make ' + total + '.';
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
