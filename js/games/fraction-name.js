/* Mini-game: Name the Part. Pick the fraction name, the equal parts, or the picture that matches a fraction. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const F = NQ.frac;

  NQ.games.register('fractionName', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      const h = q.helper || { parts: q.d, filled: q.n || 0 };
      const pictureMode = q.mode === 'equal' || q.mode === 'pickpic';
      let locked = false;
      let helperOpen = false;

      function optionPic(o) {
        if (o.widths) return F.barSVG({ widths: o.widths, filled: o.filled || 0, tone: 'choco' });
        return F.shapeSVG(o.shape || 'bar', o.parts, o.filled || 0);
      }

      let choicesHTML;
      if (pictureMode) {
        choicesHTML =
          '<div class="frac-choice-grid' + (q.options.length === 2 ? ' frac-choice-grid--two' : '') + '" data-testid="choices">' +
            q.options.map(function (o) {
              return '<button type="button" class="frac-choice" data-action="answer" data-value="' + o.value + '" data-sfx="none" aria-label="Picture ' + o.value + '">' +
                '<span class="frac-choice__letter">' + o.value + '</span>' +
                '<span class="frac-choice__pic">' + optionPic(o) + '</span>' +
              '</button>';
            }).join('') +
          '</div>';
      } else {
        choicesHTML =
          '<div class="frac-choice-grid frac-choice-grid--fracs" data-testid="choices">' +
            q.choices.map(function (c) {
              const p = String(c).split('/');
              return '<button type="button" class="frac-choice frac-choice--frac" data-action="answer" data-value="' + c + '" data-sfx="none" aria-label="' + p[0] + ' over ' + p[1] + '">' + F.frac(p[0], p[1]) + '</button>';
            }).join('') +
          '</div>';
      }

      stage.innerHTML =
        '<div class="game game-frac">' +
          '<div class="prompt-card">' +
            '<p class="prompt-eq prompt-eq--small" data-testid="prompt">' + q.prompt + '</p>' +
            (q.show ? '<div class="frac-show">' + q.show + '</div>' : '') +
            '<p class="prompt-sub">' + (q.sub || 'Tap the answer.') + '</p>' +
          '</div>' +
          '<div class="helper-row">' +
            '<button type="button" class="helper-btn" data-action="show-parts" aria-expanded="false">' + art.icon('sparkle') + ' Show parts</button>' +
            '<span class="helper-note">' + (h.filled ? 'Count the colored parts.' : 'Look at the equal parts.') + '</span>' +
          '</div>' +
          '<div class="frac-helper-panel" data-helper-panel hidden></div>' +
          '<p class="pick-label">Pick the answer</p>' +
          choicesHTML +
        '</div>';

      const helperBtn = stage.querySelector('[data-action="show-parts"]');
      const panel = stage.querySelector('[data-helper-panel]');

      function drawHelper() {
        panel.hidden = !helperOpen;
        helperBtn.setAttribute('aria-expanded', helperOpen ? 'true' : 'false');
        helperBtn.innerHTML = art.icon('sparkle') + (helperOpen ? ' Hide parts' : ' Show parts');
        if (!helperOpen) { panel.innerHTML = ''; return; }
        const bar = F.barSVG({ parts: h.parts, filled: h.filled || 0, numbered: true, tone: 'choco', label: 'Bar with ' + h.parts + ' equal parts' });
        const note = h.filled
          ? '<p class="frac-helper-note">' + h.filled + ' of ' + h.parts + ' equal parts ' + (h.filled === 1 ? 'is' : 'are') + ' colored: ' + F.frac(h.filled, h.parts) + '. The top number is ' + h.filled + '. The bottom number is ' + h.parts + '.</p>'
          : '<p class="frac-helper-note">' + h.parts + ' equal parts. Every part is the same size. The bottom number is ' + h.parts + '.</p>';
        panel.innerHTML =
          '<div class="frac-helper-box">' +
            '<p class="frac-helper-title">' + h.parts + ' equal parts</p>' +
            '<div class="frac-pick-wrap">' + bar + '</div>' +
            note +
          '</div>';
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
