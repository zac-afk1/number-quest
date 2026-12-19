/* Fraction number line and lined-up fraction bars for helpers and teach slides. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const F = (NQ.frac = NQ.frac || {});
  let uid = 0;

  function esc(v) { return NQ.util.escapeHTML(v); }

  /* ---------- Fraction number line from 0 to 1 ---------- */
  F.lineSVG = function (o) {
    const d = o.d || 4;
    const x0 = 22, x1 = 278, y = 62;
    const marks = o.marks || [];
    const X = function (n) { return x0 + ((x1 - x0) * n) / d; };
    let s = '';
    for (let k = 0; k <= d; k++) {
      const px = X(k);
      s += '<line x1="' + px.toFixed(1) + '" y1="' + (y - 9) + '" x2="' + px.toFixed(1) + '" y2="' + (y + 9) + '" stroke="#9FB0C8" stroke-width="2.4" stroke-linecap="round"/>';
      const txt = k === 0 ? '0' : k === d ? '1' : k + '/' + d;
      s += '<text class="frac-tick" x="' + px.toFixed(1) + '" y="' + (y + 27) + '" text-anchor="middle">' + txt + '</text>';
    }
    s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="#7D8BA4" stroke-width="3" stroke-linecap="round"/>';
    marks.forEach(function (m) {
      const px = X(m.n);
      const col = m.color || '#2E9CCA';
      s += '<rect x="' + X(0).toFixed(1) + '" y="' + (y - 24) + '" width="' + (px - X(0)).toFixed(1) + '" height="8" rx="4" fill="' + col + '" opacity=".22"/>';
      s += '<circle cx="' + px.toFixed(1) + '" cy="' + y + '" r="7.5" fill="' + col + '" stroke="#fff" stroke-width="2.5"/>';
      s += '<line x1="' + px.toFixed(1) + '" y1="' + (y - 16) + '" x2="' + px.toFixed(1) + '" y2="' + (y - 8) + '" stroke="' + col + '" stroke-width="2.2" stroke-dasharray="3 3"/>';
      s += '<rect x="' + (px - 18).toFixed(1) + '" y="6" width="36" height="23" rx="10" fill="' + col + '"/>';
      s += '<text class="frac-mark" x="' + px.toFixed(1) + '" y="22" text-anchor="middle">' + m.n + '/' + d + '</text>';
    });
    const label = o.label || ('Number line from 0 to 1 cut into ' + d + ' equal parts' + (marks.length ? '. Marks at ' + marks.map(function (m) { return m.n + '/' + d; }).join(' and ') : ''));
    return '<svg class="frac-svg frac-svg--line" viewBox="0 0 300 102" role="img" aria-label="' + esc(label) + '">' + s + '</svg>';
  };

  /* ---------- Two fraction bars lined up on the same whole ---------- */
  F.pairSVG = function (o) {
    const d = o.d || 4;
    const d2 = o.d2 || d;
    const a = o.a;
    const b = o.b;
    const tA = { fill: '#F7A93B', empty: '#FFF4DE', line: '#C47A2C', edge: '#B9702C' };
    const tB = { fill: '#F7A93B', empty: '#FFF4DE', line: '#C47A2C', edge: '#B9702C' };
    const x0 = 56, w = 236, h = 34, y1 = 10, y2 = 60;
    let s = '';
    function row(y, den, n, tt, color, txt, label) {
      const clip = 'fracClip' + (++uid);
      let inner = '<rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + tt.empty + '"/>';
      inner += '<rect x="' + x0 + '" y="' + y + '" width="' + ((w * n) / den).toFixed(1) + '" height="' + h + '" fill="' + tt.fill + '"/>';
      for (let i = 1; i < den; i++) {
        const px = x0 + (w * i) / den;
        inner += '<line x1="' + px.toFixed(1) + '" y1="' + y + '" x2="' + px.toFixed(1) + '" y2="' + (y + h) + '" stroke="' + tt.line + '" stroke-width="2.2"/>';
      }
      return '<defs><clipPath id="' + clip + '"><rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10"/></clipPath></defs>' +
        '<g clip-path="url(#' + clip + ')">' + inner + '</g>' +
        '<rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="none" stroke="' + tt.edge + '" stroke-width="3"/>' +
        '<text class="frac-pair-label" x="' + (x0 - 10) + '" y="' + (y + h / 2 + 5) + '" text-anchor="end" fill="' + color + '" aria-label="' + label + '">' + txt + '</text>';
    }
    s += row(y1, d, a, tA, '#B8431F', a + '/' + d, a + ' over ' + d);
    s += row(y2, d2, b, tB, '#1D6E92', b + '/' + d2, b + ' over ' + d2);
    const fa = a / d, fb = b / d2;
    if (Math.abs(fa - fb) > 1e-9) {
      const mx = x0 + w * Math.max(fa, fb);
      s += '<line x1="' + mx.toFixed(1) + '" y1="4" x2="' + mx.toFixed(1) + '" y2="' + (y2 + h + 6) + '" stroke="#2E9B5F" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>';
    }
    const label = o.label || ('Bars lined up: ' + a + '/' + d + ' and ' + b + '/' + d2);
    return '<svg class="frac-svg frac-svg--pair" viewBox="0 0 300 112" role="img" aria-label="' + esc(label) + '">' + s + '</svg>';
  };
})();
