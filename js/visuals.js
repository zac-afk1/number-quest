/* Number Quest - shared visual helpers (number line, ten frames, column sums, teach slides). */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const visuals = (NQ.visuals = {});

  function opSym(op) { return op === '-' ? '−' : '+'; }
  function eqNum(a, b, op) { return op === '+' ? a + b : a - b; }
  function hasValue(v) { return v !== '' && v !== null && v !== undefined; }

  /* ---------- Counting objects ---------- */
  visuals.objects = function (kind, count, opts) {
    const o = opts || {};
    const popped = o.popped || 0;
    let html = '';
    for (let i = 0; i < count; i++) {
      const isPopped = i >= count - popped;
      html += '<span class="object-tile' + (isPopped ? ' is-popped' : '') + '">' + art.object(kind) + '</span>';
    }
    return html;
  };

  /* ---------- Number line ---------- */
  visuals.numberLine = function (opts) {
    const o = Object.assign({ min: 0, max: 20, start: 5, delta: 0, steps: null, color: '#F2A93B' }, opts || {});
    const W = 360;
    const H = 150;
    const pad = 24;
    const baseY = 86;
    const span = o.max - o.min;
    let steps = o.steps == null ? Math.abs(o.delta) : o.steps;
    steps = NQ.util.clamp(steps, 0, Math.abs(o.delta));
    const sign = o.delta >= 0 ? 1 : -1;
    const current = o.start + sign * steps;
    const x = function (v) { return pad + ((v - o.min) / span) * (W - pad * 2); };
    let svg = '';
    /* ticks and labels. On a 0-20 line the labels take turns on two rows so
       two-digit numbers never touch each other on a small phone. */
    const twoRows = span > 12;
    for (let v = o.min; v <= o.max; v++) {
      const px = x(v);
      const major = v === o.start || v === o.start + o.delta || v % 5 === 0;
      svg += '<line class="nl-tick' + (major ? ' is-major' : '') + '" x1="' + px.toFixed(1) + '" y1="' + baseY + '" x2="' + px.toFixed(1) + '" y2="' + (baseY + (major ? 9 : 6)) + '"/>';
      const ly = baseY + (twoRows ? ((v - o.min) % 2 === 0 ? 23 : 37) : 25);
      svg += '<text class="nl-num' + (v === o.start + o.delta && steps === Math.abs(o.delta) ? ' is-landing' : '') + '" x="' + px.toFixed(1) + '" y="' + ly + '" text-anchor="middle">' + v + '</text>';
    }
    svg += '<line class="nl-axis" x1="' + x(o.min) + '" y1="' + baseY + '" x2="' + x(o.max) + '" y2="' + baseY + '"/>';
    /* start dot */
    svg += '<circle class="nl-start-dot" cx="' + x(o.start).toFixed(1) + '" cy="' + baseY + '" r="5.5"/>';
    /* hops */
    for (let i = 0; i < steps; i++) {
      const v1 = o.start + sign * i;
      const v2 = v1 + sign;
      const x1 = x(v1);
      const x2 = x(v2);
      const mid = (x1 + x2) / 2;
      svg += '<path class="nl-hop" d="M ' + x1.toFixed(1) + ' ' + baseY + ' Q ' + mid.toFixed(1) + ' ' + (baseY - 40) + ' ' + x2.toFixed(1) + ' ' + baseY + '"/>';
      svg += '<circle class="nl-bump-dot" cx="' + mid.toFixed(1) + '" cy="' + (baseY - 20) + '" r="2.6"/>';
    }
    if (steps > 0) {
      svg += '<circle class="nl-here-dot" cx="' + x(current).toFixed(1) + '" cy="' + baseY + '" r="5.5"/>';
    }
    /* marker bubble above the current number */
    const xm = x(current);
    const bubbleW = 34;
    const bx = NQ.util.clamp(xm - bubbleW / 2, 2, W - bubbleW - 2);
    svg += '<g class="nl-marker" transform="translate(' + bx.toFixed(1) + ', 10)">' +
      '<rect width="' + bubbleW + '" height="27" rx="11"/>' +
      '<path d="M ' + (xm - bx - 6).toFixed(1) + ' 27 L ' + (xm - bx).toFixed(1) + ' 36 L ' + (xm - bx + 6).toFixed(1) + ' 27 Z"/>' +
      '<text x="' + (bubbleW / 2) + '" y="19" text-anchor="middle">' + current + '</text></g>';
    const label = o.delta
      ? 'Number line from ' + o.min + ' to ' + o.max + '. Start at ' + o.start + '. ' + Math.abs(o.delta) + ' hops ' + (sign > 0 ? 'to the right' : 'to the left') + '. The marker is at ' + current + '.'
      : 'Number line from ' + o.min + ' to ' + o.max + '. Start at ' + o.start + '.';
    return '<div class="nl-wrap" style="--nl:' + o.color + '" data-testid="number-line">' +
      '<svg class="nl-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '">' + svg + '</svg></div>';
  };

  /* ---------- Ten frame ---------- */
  visuals.tenFrame = function (opts) {
    const o = Object.assign({ filled: 0, total: 10, ghost: 0, moved: 0, gone: 0, kind: 'leaf', label: '' }, opts || {});
    let html = '<div class="tenframe" role="img" aria-label="' + (o.label || ('Ten frame with ' + o.filled + ' counters')) + '">';
    for (let i = 0; i < o.total; i++) {
      let cls = 'tf-slot';
      let inner = '';
      if (i < o.filled - o.gone) {
        inner = art.object(o.kind);
        cls += ' is-filled';
      } else if (i < o.filled && i >= o.filled - o.gone) {
        inner = art.object(o.kind);
        cls += ' is-filled is-gone';
      } else if (i < o.filled + o.moved) {
        inner = art.object(o.kind);
        cls += ' is-filled is-moved';
      } else if (i < o.filled + o.moved + o.ghost) {
        inner = art.object(o.kind);
        cls += ' is-ghost';
      }
      html += '<span class="' + cls + '">' + inner + '</span>';
    }
    html += '</div>';
    return html;
  };

  visuals.bridgeHelper = function (q) {
    let first, second, cap1, cap2, step1;
    if (q.op === '+') {
      first = visuals.tenFrame({ filled: q.a, moved: q.need, kind: 'star', label: 'Ten frame: ' + q.a + ' and ' + q.need + ' make 10' });
      second = visuals.tenFrame({ filled: q.left, kind: 'star', label: 'Ten frame: ' + q.left + ' more' });
      step1 = 'Make 10';
      cap1 = q.a + ' + ' + q.need + ' = 10';
      cap2 = '10 + ' + q.left + ' = ' + q.answer;
    } else {
      first = visuals.tenFrame({ filled: 10, gone: q.extra, kind: 'star', label: 'Ten frame: take ' + q.extra + ' from 10' });
      second = visuals.tenFrame({ filled: q.ones, gone: q.ones, kind: 'star', label: 'Ten frame: take away ' + q.ones });
      step1 = 'Take the ones first';
      cap1 = q.a + ' − ' + q.ones + ' = 10';
      cap2 = '10 − ' + q.extra + ' = ' + q.answer;
    }
    return '<div class="bridge-helper" data-testid="bridge-helper">' +
      '<div class="bridge-helper__step"><span class="bridge-step-label">' + step1 + '</span>' + first + '<span class="bridge-eq">' + cap1 + '</span></div>' +
      '<div class="bridge-helper__arrow" aria-hidden="true">→</div>' +
      '<div class="bridge-helper__step"><span class="bridge-step-label">Then</span>' + second + '<span class="bridge-eq">' + cap2 + '</span></div>' +
      '</div>';
  };

  /* ---------- Fact family house ---------- */
  visuals.factHouse = function (opts) {
    const o = Object.assign({ whole: 8, p1: 3, p2: 5, rows: null, hidden: null }, opts || {});
    const rows = o.rows || [
      o.p1 + ' + ' + o.p2 + ' = ' + o.whole,
      o.p2 + ' + ' + o.p1 + ' = ' + o.whole,
      o.whole + ' − ' + o.p1 + ' = ' + o.p2,
      o.whole + ' − ' + o.p2 + ' = ' + o.p1
    ];
    let list = '';
    rows.forEach(function (row, i) {
      const hidden = row === null || row === undefined || i === o.hidden;
      list += '<div class="fact-row' + (hidden ? ' is-hidden-fact' : '') + '">' + (hidden ? '<span>?</span>' : row) + '</div>';
    });
    return '<div class="fact-family" data-testid="fact-house">' +
      '<div class="fact-house" role="img" aria-label="Fact family house: whole ' + o.whole + ', parts ' + o.p1 + ' and ' + o.p2 + '">' +
      '<div class="fact-roof"><span>' + o.whole + '</span></div>' +
      '<div class="fact-body"><div class="fact-room"><span>' + o.p1 + '</span></div><div class="fact-room"><span>' + o.p2 + '</span></div></div>' +
      '</div>' +
      '<div class="fact-list">' + list + '</div>' +
      '</div>';
  };

  /* ---------- Column sum ---------- */
  visuals.columnSum = function (spec) {
    const s = Object.assign({ a: 47, b: 28, op: '+', marks: 'none', onesValue: '', tensValue: '', active: null, label: '' }, spec || {});
    const ta = Math.floor(s.a / 10);
    const oa = s.a % 10;
    const tb = Math.floor(s.b / 10);
    const ob = s.b % 10;
    let carry = false;
    let borrow = false;
    if (s.marks === 'carry' && s.op === '+' && oa + ob >= 10) carry = true;
    if (s.marks === 'borrow' && s.op === '−' && oa < ob) borrow = true;
    const sym = opSym(s.op === '−' ? '-' : '+');
    const topTens = borrow
      ? '<span class="cs-old">' + ta + '</span><span class="cs-new">' + (ta - 1) + '</span>'
      : String(ta);
    const topOnes = borrow
      ? '<span class="cs-borrow-one">1</span><span class="cs-borrow-base">' + oa + '</span>'
      : String(oa);
    const boxCls = function (place) {
      let c = 'cs-box';
      const filled = hasValue(place === 'ones' ? s.onesValue : s.tensValue);
      if (s.active === place && !filled) c += ' is-active';
      if (filled) c += ' is-filled';
      return c;
    };
    const topCls = function (place) {
      return 'cs-cell cs-cell--' + place + (s.active === place ? ' is-active-col' : '');
    };
    const aria = s.label || (s.a + ' ' + (s.op === '+' ? 'plus' : 'minus') + ' ' + s.b + (hasValue(s.onesValue) || hasValue(s.tensValue) ? '. Answer ' + (hasValue(s.tensValue) ? s.tensValue : '?') + (hasValue(s.onesValue) ? s.onesValue : '?') : ''));
    return '<div class="colsum' + (carry ? ' has-carry' : '') + (borrow ? ' has-borrow' : '') + '" role="img" aria-label="' + aria + '" data-testid="column-sum">' +
      '<div class="cs-row cs-marks">' +
        '<span class="cs-op"></span>' +
        '<span class="cs-cell cs-cell--tens">' + (carry ? '<span class="cs-carry">1</span>' : '') + '</span>' +
        '<span class="cs-cell cs-cell--ones"></span>' +
      '</div>' +
      '<div class="cs-row cs-top">' +
        '<span class="cs-op"></span>' +
        '<span class="' + topCls('tens') + '">' + topTens + '</span>' +
        '<span class="' + topCls('ones') + '">' + topOnes + '</span>' +
      '</div>' +
      '<div class="cs-row cs-bottom">' +
        '<span class="cs-op">' + sym + '</span>' +
        '<span class="' + topCls('tens') + '">' + tb + '</span>' +
        '<span class="' + topCls('ones') + '">' + ob + '</span>' +
      '</div>' +
      '<div class="cs-line"></div>' +
      '<div class="cs-row cs-answer">' +
        '<span class="cs-op"></span>' +
        '<span class="' + boxCls('tens') + '" data-answer-box="tens">' + (hasValue(s.tensValue) ? s.tensValue : '') + '</span>' +
        '<span class="' + boxCls('ones') + '" data-answer-box="ones">' + (hasValue(s.onesValue) ? s.onesValue : '') + '</span>' +
      '</div>' +
    '</div>';
  };

  /* ---------- Place-value split card ---------- */
  visuals.splitCard = function (opts) {
    const o = Object.assign({ a: 34, b: 25, op: '+' }, opts || {});
    const op = o.op === '-' ? '-' : '+';
    const sym = opSym(op);
    const ans = eqNum(o.a, o.b, op);
    const ta = Math.floor(o.a / 10);
    const oa = o.a % 10;
    const tb = Math.floor(o.b / 10);
    const ob = o.b % 10;
    const tensOnly = oa === 0 && ob === 0;
    if (tensOnly) {
      return '<div class="split-card split-card--tens" data-testid="split-card">' +
        '<div class="split-big">' + o.a + ' ' + sym + ' ' + o.b + ' = ' + ans + '</div>' +
        '<div class="split-tens-row"><span class="chip chip--tens">' + ta + ' tens</span><span>' + sym + '</span><span class="chip chip--tens">' + tb + ' tens</span><span>=</span><span class="chip chip--tens">' + (ans / 10) + ' tens</span></div>' +
        '<div class="split-total">' + o.a + ' ' + sym + ' ' + o.b + ' = ' + ans + '</div>' +
        '</div>';
    }
    const tl = ta * 10;
    const tr = tb * 10;
    const tRes = op === '+' ? tl + tr : tl - tr;
    const oRes = op === '+' ? oa + ob : oa - ob;
    return '<div class="split-card" data-testid="split-card">' +
      '<div class="split-nums">' +
        '<div class="split-num"><span class="split-num__label">' + o.a + '</span><span>' + tl + '</span><span>+</span><span>' + oa + '</span></div>' +
        '<span class="split-op">' + sym + '</span>' +
        '<div class="split-num"><span class="split-num__label">' + o.b + '</span><span>' + tr + '</span><span>+</span><span>' + ob + '</span></div>' +
      '</div>' +
      '<div class="split-work">' +
        '<div class="split-work__row"><span class="chip chip--tens">Tens</span><strong>' + tl + ' ' + sym + ' ' + tr + ' = ' + tRes + '</strong></div>' +
        '<div class="split-work__row"><span class="chip chip--ones">Ones</span><strong>' + oa + ' ' + sym + ' ' + ob + ' = ' + oRes + '</strong></div>' +
      '</div>' +
      '<div class="split-total">' + tRes + ' + ' + oRes + ' = ' + ans + '</div>' +
      '</div>';
  };

  /* ---------- Teach slide visual dispatcher ---------- */
  visuals.teach = function (spec) {
    if (!spec) return '';
    const t = spec.type;
    if (t === 'countAdd') {
      return '<div class="teach-count" data-testid="teach-count-add">' +
        '<div class="count-group"><div class="object-grid object-grid--teach">' + visuals.objects(spec.kind || 'apple', spec.a) + '</div><span class="group-label">' + spec.a + ' ' + (spec.kind === 'bubble' ? 'bubbles' : 'apples') + '</span></div>' +
        '<span class="count-op">+</span>' +
        '<div class="count-group"><div class="object-grid object-grid--teach">' + visuals.objects(spec.kind || 'apple', spec.b) + '</div><span class="group-label">' + spec.b + ' ' + (spec.kind === 'bubble' ? 'bubbles' : 'apples') + '</span></div>' +
        '<span class="count-op">=</span><span class="count-answer">?</span>' +
        '</div>' +
        '<p class="equation-line">' + spec.a + ' + ' + spec.b + ' = ?</p>';
    }
    if (t === 'countSub') {
      return '<div class="teach-takeaway" data-testid="teach-count-sub">' +
        '<div class="object-grid object-grid--teach object-grid--wide">' + visuals.objects(spec.kind || 'bubble', spec.a, { popped: spec.b }) + '</div>' +
        '<p class="equation-line">' + spec.a + ' − ' + spec.b + ' = ?</p>' +
        '<p class="teach-caption">The faded bubbles are popped.</p>' +
        '</div>';
    }
    if (t === 'numberLine') {
      return visuals.numberLine({ min: spec.min == null ? 0 : spec.min, max: spec.max == null ? 20 : spec.max, start: spec.start, delta: spec.delta, color: spec.color });
    }
    if (t === 'makeTen') {
      return '<div class="teach-maketen" data-testid="teach-maketen">' +
        visuals.tenFrame({ filled: spec.a, ghost: spec.helper ? 10 - spec.a : 0, kind: 'leaf' }) +
        '<p class="equation-line">' + spec.a + ' + ' + (spec.helper ? 10 - spec.a : '?') + ' = 10</p>' +
        '</div>';
    }
    if (t === 'factFamily') {
      return visuals.factHouse({ whole: spec.whole, p1: spec.p1, p2: spec.p2, hidden: spec.hidden == null ? null : spec.hidden });
    }
    if (t === 'bridgeAdd') {
      const need = 10 - spec.a;
      return visuals.bridgeHelper({ op: '+', a: spec.a, b: spec.b, need: need, left: spec.b - need, answer: spec.a + spec.b });
    }
    if (t === 'bridgeSub') {
      const ones = spec.a - 10;
      const extra = spec.b - ones;
      return visuals.bridgeHelper({ op: '−', a: spec.a, b: spec.b, ones: ones, extra: extra, answer: spec.a - spec.b });
    }
    if (t === 'split') {
      return visuals.splitCard({ a: spec.a, b: spec.b, op: spec.op });
    }
    if (t === 'column') {
      let legend = '';
      if (spec.marks === 'carry') legend = '<p class="column-legend"><span class="legend-carry">1</span> The carried ten is at the top of the tens column.</p>';
      if (spec.marks === 'borrow') legend = '<p class="column-legend"><span class="legend-borrow">1</span> Borrow 1 ten: the tens digit goes down by 1, and the ones digit becomes a teen number.</p>';
      return '<div class="teach-column" data-testid="teach-column">' +
        visuals.columnSum({ a: spec.a, b: spec.b, op: spec.op, marks: spec.marks, onesValue: spec.onesValue, tensValue: spec.tensValue, active: spec.active }) +
        legend + '</div>';
    }
    if (t === 'flashcards') {
      return '<div class="teach-cards" data-testid="teach-cards">' + (spec.cards || []).map(function (c, i) {
        return '<div class="teach-flash" style="animation-delay:' + (i * 90) + 'ms"><strong>' + c.big + '</strong><span>' + c.small + '</span></div>';
      }).join('') + '</div>';
    }
    return '';
  };
})();
