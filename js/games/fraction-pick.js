/* Mini-game: Fair Shares. Pick the shape cut into equal parts, or the picture that shows one half or one quarter. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const F = NQ.frac;

  const WORDS = {
    2: 'one half',
    3: 'one third',
    4: 'one quarter',
    5: 'one fifth',
    6: 'one sixth'
  };

  NQ.games.register('fractionPick', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      const h = q.helper || { shape: q.shape, parts: q.d };
      const pickFilled = q.mode === 'name' ? 1 : 0;
      let locked = false;
      let helperOpen = false;

      stage.innerHTML =
        '<div class="game game-frac">' +
          '<div class="prompt-card">' +
            '<p class="prompt-eq prompt-eq--small" data-testid="prompt">' + q.prompt + '</p>' +
            '<p class="prompt-sub">' + (q.sub || 'Tap the picture that matches.') + '</p>' +
          '</div>' +
          '<div class="helper-row">' +
            '<button type="button" class="helper-btn" data-action="show-parts" aria-expanded="false">' + art.icon('sparkle') + ' Show equal parts</button>' +
            '<span class="helper-note" data-helper-note>Open the helper to see equal parts.</span>' +
          '</div>' +
          '<div class="frac-helper-panel" data-helper-panel hidden></div>' +
          '<p class="pick-label">Pick the picture</p>' +
          '<div class="frac-choice-grid" data-testid="choices">' +
            q.options.map(function (o) {
              return '<button type="button" class="frac-choice" data-action="answer" data-value="' + o.value + '" data-sfx="none" aria-label="Picture ' + o.value + '">' +
                '<span class="frac-choice__letter">' + o.value + '</span>' +
                '<span class="frac-choice__pic">' + F.shapeSVG(q.shape, o.parts, pickFilled) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      const helperBtn = stage.querySelector('[data-action="show-parts"]');
      const panel = stage.querySelector('[data-helper-panel]');
      const note = stage.querySelector('[data-helper-note]');

      function drawHelper() {
        panel.hidden = !helperOpen;
        helperBtn.setAttribute('aria-expanded', helperOpen ? 'true' : 'false');
        helperBtn.innerHTML = art.icon('sparkle') + (helperOpen ? ' Hide equal parts' : ' Show equal parts');
        if (!helperOpen) { panel.innerHTML = ''; return; }
        panel.innerHTML =
          '<div class="frac-helper-box">' +
            '<p class="frac-helper-title">' + (h.shape === 'pizza' ? 'Pizza' : 'Chocolate bar') + ' cut into ' + h.parts + ' equal parts</p>' +
            '<div class="frac-pick-wrap" data-pick-wrap>' + F.pickable(h.shape, h.parts) + '</div>' +
            '<p class="frac-helper-note" data-pick-note>Tap one piece to pick it.</p>' +
          '</div>';
      }

      function openHelper() {
        if (helperOpen) return;
        helperOpen = true;
        drawHelper();
      }

      function pickPart(part) {
        if (locked) return;
        const wrap = panel.querySelector('[data-pick-wrap]');
        if (!wrap) return;
        wrap.querySelectorAll('.is-picked').forEach(function (el) { el.classList.remove('is-picked'); });
        const hit = wrap.querySelector('.frac-hit[data-part="' + part + '"]');
        if (hit) {
          hit.classList.add('is-picked');
          const grp = hit.closest('.frac-part');
          if (grp) grp.classList.add('is-picked');
        }
        const pn = panel.querySelector('[data-pick-note]');
        if (pn) pn.innerHTML = 'You picked 1 piece of ' + h.parts + ' equal pieces. That is ' + F.frac(1, h.parts) + ' (' + WORDS[h.parts] + ').';
        note.innerHTML = 'You picked 1 of ' + h.parts + ' equal parts: ' + F.frac(1, h.parts) + '.';
        NQ.audio.sfx('pop');
      }

      panel.addEventListener('click', function (e) {
        const hit = e.target.closest('.frac-hit[data-part]');
        if (hit) pickPart(Number(hit.dataset.part));
      });
      panel.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const hit = e.target.closest('.frac-hit[data-part]');
        if (hit) { e.preventDefault(); pickPart(Number(hit.dataset.part)); }
      });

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
