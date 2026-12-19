/* More fraction pictures for helpers and teach slides: tappable equal parts,
   number line, lined-up strips, and the fraction teach-slide dispatcher. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const F = (NQ.frac = NQ.frac || {});
  let uid = 0;

  function esc(v) { return NQ.util.escapeHTML(v); }

  /* ---------- Shape cut into equal parts that a child can tap ---------- */
  F.pickable = function (shape, parts) {
    if (shape === 'pizza') {
      const t = { fill: '#F7A93B', more: '#F2704B', empty: '#FFF4DE', line: '#C47A2C', edge: '#B9702C', base: '#F1B45C' };
      const cx = 90, cy = 90, rIn = 64, rOut = 78;
      function pt(r, deg) {
        const a = ((deg - 90) * Math.PI) / 180;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      }
      function wedge(r, a1, a2) {
        const p1 = pt(r, a1);
        const p2 = pt(r, a2);
        const large = (a2 - a1) > 180 ? 1 : 0;
        return 'M ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) +
          ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + ' Z';
      }
      let s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOut + '" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="3"/>';
      for (let i = 0; i < parts; i++) {
        const a1 = (360 * i) / parts;
        const a2 = (360 * (i + 1)) / parts;
        s += '<g class="frac-part">' +
          '<path class="frac-fill" d="' + wedge(rIn, a1, a2) + '" fill="' + t.empty + '"/>' +
          '<path class="frac-hit" data-part="' + i + '" d="' + wedge(rOut, a1, a2) + '" fill="transparent" tabindex="0" role="button" aria-label="Piece ' + (i + 1) + ' of ' + parts + '"/>' +
          '</g>';
      }
      for (let i = 0; i < parts; i++) {
        const p = pt(rOut, (360 * i) / parts);
        s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="' + t.edge + '" stroke-width="2.6" pointer-events="none"/>';
      }
      return '<svg class="frac-svg frac-svg--pizza frac-pick-svg" viewBox="0 0 180 180" role="group" aria-label="Pizza cut into ' + parts + ' equal parts">' + s + '</svg>';
    }
    const t = { fill: '#7A4A2B', more: '#E0663C', empty: '#F1E4D6', line: '#CDB49C', edge: '#A98462', base: '#B98A62' };
    const x0 = 6, y0 = 8, w = 288, h = 44, rx = 12;
    const clip = 'fracClip' + (++uid);
    let fills = '', hits = '', lines = '';
    for (let i = 0; i < parts; i++) {
      const xa = x0 + (w * i) / parts;
      const xb = x0 + (w * (i + 1)) / parts;
      fills += '<rect class="frac-fill" x="' + xa.toFixed(1) + '" y="' + y0 + '" width="' + (xb - xa).toFixed(1) + '" height="' + h + '" fill="' + t.empty + '"/>';
      hits += '<rect class="frac-hit" data-part="' + i + '" x="' + xa.toFixed(1) + '" y="' + y0 + '" width="' + (xb - xa).toFixed(1) + '" height="' + h + '" fill="transparent" tabindex="0" role="button" aria-label="Piece ' + (i + 1) + ' of ' + parts + '"/>';
      if (i > 0) lines += '<line x1="' + xa.toFixed(1) + '" y1="' + y0 + '" x2="' + xa.toFixed(1) + '" y2="' + (y0 + h) + '" stroke="' + t.line + '" stroke-width="2.4" pointer-events="none"/>';
    }
    return '<svg class="frac-svg frac-svg--bar frac-pick-svg" viewBox="0 0 300 60" role="group" aria-label="Bar cut into ' + parts + ' equal parts">' +
      '<defs><clipPath id="' + clip + '"><rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + clip + ')">' + fills + '</g>' + hits + lines +
      '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="none" stroke="' + t.edge + '" stroke-width="3.2" pointer-events="none"/>' +
      '</svg>';
  };
})();
