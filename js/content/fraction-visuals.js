/* Fraction pictures drawn in code: pizza, chocolate bar, glass and strips.
   Teach slides, number lines and lined-up strips live in fraction-teach.js. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const F = (NQ.frac = {});
  let uid = 0;

  const TONES = {
    cheese: { fill: '#F7A93B', more: '#F2704B', empty: '#FFF4DE', line: '#C47A2C', edge: '#B9702C', base: '#F1B45C' },
    choco: { fill: '#7A4A2B', more: '#E0663C', empty: '#F1E4D6', line: '#CDB49C', edge: '#A98462', base: '#B98A62' },
    juice: { fill: '#FFB02E', more: '#F2704B', empty: '#EEF7FF', line: '#A9CCE8', edge: '#7FB0D6', base: '#DCEFFC' },
    berry: { fill: '#9B5DE5', more: '#F2704B', empty: '#F4EDFF', line: '#CDB8EE', edge: '#9B7BD0', base: '#E4D6FA' }
  };

  function toneOf(name) { return TONES[name] || TONES.cheese; }
  function esc(v) { return NQ.util.escapeHTML(v); }
  function partWord(d) {
    if (d === 2) return 'half';
    if (d === 3) return 'third';
    if (d === 4) return 'quarter';
    if (d === 5) return 'fifth';
    if (d === 6) return 'sixth';
    if (d === 8) return 'eighth';
    return 'part';
  }
  F.partWord = partWord;

  /* Stacked fraction for buttons, prompts and captions. */
  F.frac = function (n, d, cls) {
    return '<span class="frac' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + n + ' over ' + d + '">' +
      '<span class="frac__top">' + n + '</span><span class="frac__bar"></span><span class="frac__bottom">' + d + '</span></span>';
  };

  F.text = function (n, d) { return n + '/' + d; };

  function picWrap(svg, caption) {
    return '<div class="frac-pic">' + svg + (caption ? '<p class="frac-caption">' + caption + '</p>' : '') + '</div>';
  }
  F.pic = picWrap;

  /* ---------- Chocolate bar / fraction strip ---------- */
  F.barSVG = function (o) {
    const t = toneOf(o.tone || 'choco');
    const parts = o.parts || 1;
    const filled = o.filled || 0;
    const more = o.more || 0;
    const x0 = 6, y0 = 8, w = 288, h = 44, rx = 12;
    const clip = 'fracClip' + (++uid);
    const widths = Array.isArray(o.widths) && o.widths.length ? o.widths : null;
    const xs = [x0];
    if (widths) {
      const total = widths.reduce(function (a, b) { return a + b; }, 0);
      let acc = 0;
      widths.forEach(function (wt) { acc += wt; xs.push(x0 + (acc / total) * w); });
    } else {
      for (let i = 1; i <= parts; i++) xs.push(x0 + (w * i) / parts);
    }
    const count = xs.length - 1;
    let segs = '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" fill="' + t.empty + '"/>';
    let marks = '';
    let nums = '';
    for (let i = 0; i < count; i++) {
      const xa = xs[i], xb = xs[i + 1];
      const on = i < filled + more;
      const fill = i < filled ? t.fill : (on ? t.more : null);
      if (fill) segs += '<rect x="' + xa.toFixed(1) + '" y="' + y0 + '" width="' + (xb - xa).toFixed(1) + '" height="' + h + '" fill="' + fill + '"/>';
      if (i > 0) marks += '<line x1="' + xa.toFixed(1) + '" y1="' + y0 + '" x2="' + xa.toFixed(1) + '" y2="' + (y0 + h) + '" stroke="' + t.line + '" stroke-width="2.4"/>';
      if (o.numbered) {
        const cx = (xa + xb) / 2;
        nums += '<text class="frac-num' + (on ? ' is-on' : '') + '" x="' + cx.toFixed(1) + '" y="' + (y0 + h / 2 + 5) + '" text-anchor="middle">' + (i + 1) + '</text>';
      }
    }
    const label = o.label || ('Bar cut into ' + count + ' parts' + (filled + more ? ', ' + (filled + more) + ' colored' : ''));
    return '<svg class="frac-svg frac-svg--bar" viewBox="0 0 300 60" role="img" aria-label="' + esc(label) + '">' +
      '<defs><clipPath id="' + clip + '"><rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + clip + ')">' + segs + marks + nums + '</g>' +
      '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="none" stroke="' + t.edge + '" stroke-width="3.2"/>' +
      '</svg>';
  };

  /* ---------- Pizza ---------- */
  function pt(cx, cy, r, deg) {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }
  function wedge(cx, cy, r, a1, a2) {
    const p1 = pt(cx, cy, r, a1);
    const p2 = pt(cx, cy, r, a2);
    const large = (a2 - a1) > 180 ? 1 : 0;
    return 'M ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + ' Z';
  }
  F.pizzaSVG = function (o) {
    const t = toneOf(o.tone || 'cheese');
    const parts = o.parts || 1;
    const filled = o.filled || 0;
    const more = o.more || 0;
    const cx = 90, cy = 90, rIn = 62, rOut = 78;
    let s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOut + '" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="3"/>';
    for (let i = 0; i < parts; i++) {
      const a1 = (360 * i) / parts;
      const a2 = (360 * (i + 1)) / parts;
      const on = i < filled + more;
      const fill = i < filled ? t.fill : (on ? t.more : t.empty);
      s += '<path d="' + wedge(cx, cy, rIn, a1, a2) + '" fill="' + fill + '"/>';
      if (on) {
        const mid = (a1 + a2) / 2;
        const spots = parts <= 4 ? [[30, -12], [44, 12]] : [[38, 0]];
        spots.forEach(function (sp) {
          const p = pt(cx, cy, sp[0], mid + sp[1]);
          s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (parts <= 4 ? 5 : 3.6) + '" fill="#D9452F" opacity=".82"/>';
        });
      }
    }
    for (let i = 0; i < parts; i++) {
      const p = pt(cx, cy, rOut, (360 * i) / parts);
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="' + t.edge + '" stroke-width="2.6"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="' + t.edge + '"/>';
    const label = o.label || ('Pizza cut into ' + parts + ' parts' + (filled + more ? ', ' + (filled + more) + ' colored' : ''));
    return '<svg class="frac-svg frac-svg--pizza" viewBox="0 0 180 180" role="img" aria-label="' + esc(label) + '">' + s + '</svg>';
  };

  /* ---------- Glass / container ---------- */
  F.cupSVG = function (o) {
    const t = toneOf(o.tone || 'juice');
    const parts = o.parts || 1;
    const filled = o.filled || 0;
    const more = o.more || 0;
    const x = 40, y = 10, w = 80, h = 150, rx = 16;
    const clip = 'fracClip' + (++uid);
    let s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + t.empty + '"/>';
    const bh = h / parts;
    for (let i = 0; i < parts; i++) {
      const fy = y + h - (i + 1) * bh;
      const fill = i < filled ? t.fill : (i < filled + more ? t.more : null);
      if (fill) s += '<rect x="' + x + '" y="' + fy.toFixed(1) + '" width="' + w + '" height="' + (bh + 0.5).toFixed(1) + '" fill="' + fill + '"/>';
    }
    for (let i = 1; i < parts; i++) {
      const ly = y + h - i * bh;
      s += '<line x1="' + x + '" y1="' + ly.toFixed(1) + '" x2="' + (x + w) + '" y2="' + ly.toFixed(1) + '" stroke="' + t.line + '" stroke-width="2.4"/>';
    }
    const label = o.label || ('Glass cut into ' + parts + ' parts' + (filled + more ? ', ' + (filled + more) + ' filled' : ''));
    return '<svg class="frac-svg frac-svg--cup" viewBox="0 0 160 172" role="img" aria-label="' + esc(label) + '">' +
      '<defs><clipPath id="' + clip + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + clip + ')">' + s + '</g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="none" stroke="' + t.edge + '" stroke-width="4"/>' +
      '</svg>';
  };

  /* ---------- Any shape, by name ---------- */
  F.shapeSVG = function (shape, parts, filled, extra) {
    if (shape === 'pizza') return F.pizzaSVG({ parts: parts, filled: filled || 0, more: (extra && extra.more) || 0, tone: 'cheese' });
    if (shape === 'cup' || shape === 'glass') return F.cupSVG({ parts: parts, filled: filled || 0, more: (extra && extra.more) || 0, tone: 'juice' });
    const o = { parts: parts, filled: filled || 0, more: (extra && extra.more) || 0, tone: 'choco' };
    if (extra && extra.widths) o.widths = extra.widths;
    return F.barSVG(o);
  };
})();
