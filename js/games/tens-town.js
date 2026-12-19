/* Mini-game: Tens & Ones Builder. Build the answer with tens and ones, then check it. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;

  NQ.games.register('tensTown', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      const sym = q.op === '+' ? '+' : '−';
      let tens = 0;
      let ones = 0;
      let locked = false;
      let helperOpen = false;

      stage.innerHTML =
        '<div class="game game-town">' +
          '<div class="prompt-card"><p class="prompt-eq" data-testid="prompt">' + q.prompt + '</p><p class="prompt-sub">Build the answer with tens and ones.</p></div>' +
          '<div class="town-builder" data-builder>' +
            '<div class="place-col place-col--tens">' +
              '<span class="place-label">Tens</span>' +
              '<div class="place-stepper">' +
                '<button type="button" class="step-btn" data-action="tens-minus" aria-label="Take away 10 from the tens">−10</button>' +
                '<span class="place-value" data-tens-val>0</span>' +
                '<button type="button" class="step-btn" data-action="tens-plus" aria-label="Add 10 to the tens">+10</button>' +
              '</div>' +
              '<span class="place-note">each step is 10</span>' +
            '</div>' +
            '<div class="place-col place-col--ones">' +
              '<span class="place-label">Ones</span>' +
              '<div class="place-stepper">' +
                '<button type="button" class="step-btn" data-action="ones-minus" aria-label="Take away 1 from the ones">−1</button>' +
                '<span class="place-value" data-ones-val>0</span>' +
                '<button type="button" class="step-btn" data-action="ones-plus" aria-label="Add 1 to the ones">+1</button>' +
              '</div>' +
              '<span class="place-note">each step is 1</span>' +
            '</div>' +
          '</div>' +
          '<div class="builder-preview" data-preview aria-live="polite"></div>' +
          '<div class="helper-row helper-row--town">' +
            '<button type="button" class="helper-btn" data-action="toggle-split" aria-expanded="false">' + art.icon('bulb') + ' Show split</button>' +
            '<button type="button" class="btn btn--primary check-btn" data-action="check-build" data-sfx="none">' + art.icon('check') + ' Check</button>' +
          '</div>' +
          '<div class="split-helper-panel" data-split-helper hidden></div>' +
        '</div>';

      const builder = stage.querySelector('[data-builder]');
      const tensVal = stage.querySelector('[data-tens-val]');
      const onesVal = stage.querySelector('[data-ones-val]');
      const preview = stage.querySelector('[data-preview]');
      const checkBtn = stage.querySelector('[data-action="check-build"]');
      const splitBtn = stage.querySelector('[data-action="toggle-split"]');
      const splitPanel = stage.querySelector('[data-split-helper]');
      const btn = function (action) { return stage.querySelector('[data-action="' + action + '"]'); };

      function splitHTML() {
        const s = q.split;
        if (q.tensOnly) {
          return '<div class="split-helper">' +
            '<div class="split-helper__total"><span class="chip chip--tens">Tens</span><strong>' + (q.a / 10) + ' tens ' + sym + ' ' + (q.b / 10) + ' tens = ' + (q.answer / 10) + ' tens</strong></div>' +
            '<span class="split-helper__answer">' + q.a + ' ' + sym + ' ' + q.b + ' = ' + q.answer + '</span>' +
            '</div>';
        }
        return '<div class="split-helper">' +
          '<div class="split-work__row"><span class="chip chip--tens">Tens</span><strong>' + s.tl + ' ' + sym + ' ' + s.tr + ' = ' + s.tRes + '</strong></div>' +
          '<div class="split-work__row"><span class="chip chip--ones">Ones</span><strong>' + s.ol + ' ' + sym + ' ' + s.or + ' = ' + s.oRes + '</strong></div>' +
          '<div class="split-helper__total"><strong>' + s.tRes + ' + ' + s.oRes + ' = ' + q.answer + '</strong></div>' +
          '</div>';
      }

      function drawHelper() {
        splitPanel.hidden = !helperOpen;
        splitPanel.innerHTML = helperOpen ? splitHTML() : '';
        splitBtn.setAttribute('aria-expanded', helperOpen ? 'true' : 'false');
        splitBtn.innerHTML = art.icon('bulb') + (helperOpen ? ' Hide split' : ' Show split');
      }

      function openHelper() {
        if (helperOpen) return;
        helperOpen = true;
        drawHelper();
      }

      function update() {
        tensVal.textContent = String(tens);
        onesVal.textContent = String(ones);
        preview.textContent = (tens * 10) + ' + ' + ones + ' = ' + (tens * 10 + ones);
        btn('tens-minus').disabled = locked || tens <= 0;
        btn('tens-plus').disabled = locked || tens >= 9;
        btn('ones-minus').disabled = locked || ones <= 0;
        btn('ones-plus').disabled = locked || ones >= 9;
        checkBtn.disabled = locked || (tens === 0 && ones === 0);
        stage.querySelectorAll('.step-btn').forEach(function (b) { if (locked) b.disabled = true; });
      }

      function change(kind, delta) {
        if (locked) return;
        if (kind === 'tens') tens = NQ.util.clamp(tens + delta, 0, 9);
        else ones = NQ.util.clamp(ones + delta, 0, 9);
        update();
      }

      stage.addEventListener('click', function (e) {
        const target = e.target.closest('button[data-action]');
        if (!target || target.disabled) return;
        const action = target.dataset.action;
        if (action === 'tens-plus') change('tens', 1);
        else if (action === 'tens-minus') change('tens', -1);
        else if (action === 'ones-plus') change('ones', 1);
        else if (action === 'ones-minus') change('ones', -1);
        else if (action === 'toggle-split') {
          if (locked) return;
          helperOpen = !helperOpen;
          drawHelper();
          if (helperOpen) NQ.audio.sfx('step');
        } else if (action === 'check-build') {
          if (locked || (tens === 0 && ones === 0)) return;
          ctx.submit(tens * 10 + ones);
        }
      });

      drawHelper();
      update();

      return {
        markWrong: function () {
          builder.classList.remove('is-shake');
          void builder.offsetWidth;
          builder.classList.add('is-shake');
          openHelper();
        },
        markCorrect: function (value) {
          locked = true;
          tens = Math.floor(Number(value) / 10);
          ones = Number(value) % 10;
          openHelper();
          update();
          builder.classList.add('is-correct');
        },
        focus: function () {
          const b = stage.querySelector('.step-btn:not([disabled])');
          if (b) b.focus({ preventScroll: true });
        }
      };
    }
  });
})();
