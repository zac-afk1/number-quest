/* Mini-game: Make Ten Pairs. Use a ten frame to find the missing part of 10. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.games.register('maketen', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      let locked = false;
      let helperOn = false;

      stage.innerHTML =
        '<div class="game game-maketen">' +
          '<div class="prompt-card"><p class="prompt-eq" data-testid="prompt"><span data-mt-eq>' + q.prompt + '</span></p><p class="prompt-sub">How many more leaves make 10?</p></div>' +
          '<div class="tenframe-stage" data-tenframe-stage></div>' +
          '<div class="helper-row">' +
            '<button type="button" class="helper-btn" data-action="fill-frame">' + art.icon('leaf') + ' Fill the frame</button>' +
            '<span class="helper-note" data-mt-note>Count the empty spots.</span>' +
          '</div>' +
          '<p class="pick-label">Pick the missing number</p>' +
          '<div class="choice-grid" data-testid="choices">' +
            q.choices.map(function (c) {
              return '<button type="button" class="choice-btn" data-action="answer" data-value="' + c + '" data-sfx="none">' + c + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      const frameStage = stage.querySelector('[data-tenframe-stage]');
      const eqEl = stage.querySelector('[data-mt-eq]');
      const note = stage.querySelector('[data-mt-note]');
      const helperBtn = stage.querySelector('[data-action="fill-frame"]');

      function draw() {
        frameStage.innerHTML = NQ.visuals.tenFrame({
          filled: q.a,
          ghost: helperOn ? 10 - q.a : 0,
          kind: 'leaf',
          label: 'Ten frame with ' + q.a + ' leaves' + (helperOn ? ' and ' + (10 - q.a) + ' empty spots' : '')
        });
        eqEl.textContent = q.a + ' + ' + (helperOn ? q.answer : '?') + ' = 10';
      }

      function showHelper() {
        helperOn = true;
        draw();
        helperBtn.disabled = true;
        helperBtn.innerHTML = art.icon('check') + ' Frame filled';
        note.textContent = (10 - q.a) + ' empty spots. ' + q.a + ' + ' + q.answer + ' = 10.';
      }

      draw();

      helperBtn.addEventListener('click', function () {
        if (locked || helperOn) return;
        showHelper();
        NQ.audio.sfx('step');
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
          helperOn = true;
          draw();
          helperBtn.disabled = true;
          helperBtn.innerHTML = art.icon('check') + ' Frame filled';
          note.textContent = 'Yes! ' + q.a + ' and ' + q.answer + ' make 10.';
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
