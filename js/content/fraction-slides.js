/* Fraction teach-slide visuals and the fractions topic entry. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const F = (NQ.frac = NQ.frac || {});
  function esc(v) { return NQ.util.escapeHTML(v); }

  /* ---------- Teach slides ---------- */
  F.teach = function (spec) {
    const show = spec.show
      ? '<div class="frac-name">' + F.frac(spec.show.n, spec.show.d) + '<span>' + esc(spec.show.word || '') + '</span></div>'
      : '';
    const cap = spec.caption ? '<p class="frac-caption">' + esc(spec.caption) + '</p>' : '';
    const t = spec.type;
    if (t === 'fracPizza') return F.pic(F.pizzaSVG(spec)) + show + cap;
    if (t === 'fracBar') return F.pic(F.barSVG(spec)) + show + cap;
    if (t === 'fracContainer') return F.pic(F.cupSVG(spec)) + show + cap;
    if (t === 'fracNumberLine') return F.pic(F.lineSVG(spec)) + cap;
    if (t === 'fracCompare') {
      return F.pic(F.pairSVG({ d: spec.d, a: spec.a, d2: spec.d2, b: spec.b, label: spec.label || 'Two fraction bars lined up' })) + cap;
    }
    if (t === 'fracAdd') {
      const bar = F.barSVG({ parts: spec.d, filled: spec.n1, more: spec.n2, tone: spec.tone || 'choco', label: spec.n1 + ' parts and ' + spec.n2 + ' more parts out of ' + spec.d });
      return F.pic(bar) +
        '<p class="frac-eq">' + F.frac(spec.n1, spec.d) + '<span class="frac-eq__op">+</span>' + F.frac(spec.n2, spec.d) + '<span class="frac-eq__op">=</span>' + F.frac(spec.n1 + spec.n2, spec.d) + '</p>' + cap;
    }
    if (t === 'fracUnequal') {
      const tone = spec.tone || 'choco';
      const eq = F.barSVG({ parts: spec.d, filled: 0, tone: tone, label: 'Bar cut into ' + spec.d + ' equal parts' });
      const widths = [0.62];
      for (let i = 1; i < spec.d; i++) widths.push(0.38 / (spec.d - 1));
      const uneq = F.barSVG({ widths: widths, filled: 0, tone: tone, label: 'Bar cut into unequal parts' });
      return '<div class="frac-unequal">' +
        '<div class="frac-unequal__row"><span class="frac-tag frac-tag--ok">Equal parts</span>' + eq + '</div>' +
        '<div class="frac-unequal__row"><span class="frac-tag frac-tag--no">Not equal</span>' + uneq + '</div>' +
        '</div>' + cap;
    }
    return '';
  };

  /* Add the fraction slide types to the shared teach-visual dispatcher. */
  const baseTeach = NQ.visuals.teach;
  NQ.visuals.teach = function (spec) {
    if (spec && typeof spec.type === 'string' && spec.type.indexOf('frac') === 0) return F.teach(spec);
    return baseTeach(spec);
  };

  NQ.content.registerTopic({
    id: 'fractions',
    name: 'Fractions',
    tagline: 'Fair shares, equal parts and simple sums.'
  });
})();
