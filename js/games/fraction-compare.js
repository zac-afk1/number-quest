/* Mini-game: Compare & Add. Pick the bigger fraction or the sum. The helper lines the bars up. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const F = NQ.frac;

  function plural(n) { return n + ' part' + (n === 1 ? '' : 's'); }

  NQ.games.register('fractionCompare', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      const isAdd = q.mode === 'add';
      let locked = false;
      let helperOpen = false;

      const fracChoices = q.choices.map(function (c) {
        const p = String(c).split('/');
        return '<button type="button" class="frac-choice frac-choice--frac" data-action="answer" data-value="' + c + '" data-sfx="none" aria-label="' + p[0] + ' over ' + p[1] + '">' + F.frac(p[0], p[1]) + '</button>';
      }).join('');

      stage.innerHTML =
        '<div class="game game-frac game-frac--compare">' +
          '<div class="prompt-card">' +
            '<p class="prompt-eq prompt-eq--small" data-testid="prompt">' + q.prompt + '</p>' +
            (q.show ? '<div class="frac-show">' + q.show + '</div>' : '') +
            (q.pic ? '<div class="frac-show frac-show--pic">' + q.pic + '</div>' : '') +
            '<p class="prompt-sub">' + (isAdd ? 'Add the top numbers. Keep the bottom number.' : 'Tap the bigger fraction.') + '</p>' +
          '</div>' +
          '<div class="helper-row">' +
            '<button type="button" class="helper-btn" data-action="toggle-helper" aria-expanded="false">' + art.icon('bulb') + ' Line them up</button>' +
            '<span class="helper-note">' + (isAdd ? 'See the parts join up.' : 'See which bar is longer.') + '</span>' +
          '</div>' +
          '<div class="frac-helper-panel" data-helper-panel hidden></div>' +
          '<p class="pick-label">Pick the answer</p>' +
          '<div class="frac-choice-grid frac-choice-grid--fracs" data-testid="choices">' +
            fracChoices +
          '</div>' +
        '</div>';

      const helperBtn = stage.querySelector('[data-action="toggle-helper"]');
      const panel = stage.querySelector('[data-helper-panel]');

      function helperHTML() {
        if (!isAdd) {
          const pair = F.pairSVG({
            d: q.d,
            a: q.n1,
            b: q.n2,
            tone: 'cheese',
            label: 'Bars lined up: ' + q.n1 + ' over ' + q.d + ' and ' + q.n2 + ' over ' + q.d
          });
          return '<div class="frac-helper-box">' +
            '<p class="frac-helper-title">Line up the two fractions</p>' +
            '<div class="frac-pair-wrap">' + pair + '</div>' +
            '<p class="frac-helper-note">' + q.helperNote + '</p>' +
          '</div>';
        }
        const strip = F.barSVG({
          parts: q.d,
          filled: q.n1,
          more: q.n2,
          tone: 'choco',
          label: q.n1 + ' parts and ' + q.n2 + ' more parts out of ' + q.d
        });
        return '<div class="frac-helper-box">' +
          '<p class="frac-helper-title">Line up the parts</p>' +
          '<div class="frac-pick-wrap">' + strip + '</div>' +
          '<div class="frac-legend"><span class="frac-legend__sw frac-legend__sw--a"></span>' + plural(q.n1) +
            '<span class="frac-legend__sw frac-legend__sw--b"></span>' + plural(q.n2) + '</div>' +
          '<p class="frac-helper-note">' + q.helperNote + '</p>' +
        '</div>';
      }

      function drawHelper() {
        panel.hidden = !helperOpen;
        helperBtn.setAttribute('aria-expanded', helperOpen ? 'true' : 'false');
        helperBtn.innerHTML = art.icon('bulb') + (helperOpen ? ' Hide strip' : ' Line them up');
        panel.innerHTML = helperOpen ? helperHTML() : '';
      }

      function openHelper() {
        if (helperOpen) return;
        helperOpen = true;
        drawHelper();
      }

      helperBtn.addEventListener('click', function () {
        if (locked) return;
        helperOpen = !helperOpen;
        drawHelper();
        if (helperOpen) NQ.audio.sfx('step');
      });

      stage.querySelectorAll('[data-action="answer"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (locked || btn.disabled) return;
          ctx.submit(btn.dataset.value);
        });
      });

      return {
        markWrong: function (value) {
          const btn = stage.querySelector('.frac-choice[data-value="' + String(value) + '"]');
          if (btn) { btn.disabled = true; btn.classList.add('is-wrong'); }
          openHelper();
        },
        markCorrect: function (value) {
          locked = true;
          openHelper();
          stage.querySelectorAll('.frac-choice').forEach(function (b) {
            b.disabled = true;
            if (b.dataset.value === String(value)) b.classList.add('is-right');
            else b.classList.add('is-faded');
          });
        },
        focus: function () {
          const btn = stage.querySelector('.frac-choice:not([disabled])');
          if (btn) btn.focus({ preventScroll: true });
        }
      };
    }
  });
})();
