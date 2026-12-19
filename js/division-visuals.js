/* Number Quest - division pictures: sharing baskets, fact pairs and a long-division column.
   All art is drawn in code. This file only adds new visual types; the shared dispatcher
   is wrapped, so existing teach slides keep working. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const division = (NQ.division = NQ.division || {});

  function appleRow(count) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += '<span class="share-apple" aria-hidden="true">' + art.object('apple') + '</span>';
    }
    return html;
  }

  /* ---------- Sharing board: a pile of apples and baskets ---------- */
  division.shareBoard = function (opts) {
    const o = Object.assign({ total: 12, groups: 3, perGroup: 4, mode: 'share', dealt: 0 }, opts || {});
    const dealt = NQ.util.clamp(o.dealt, 0, o.total);
    const left = o.total - dealt;
    let baskets = 0;
    let counts = [];
    if (o.mode === 'group') {
      baskets = Math.max(1, Math.ceil(dealt / o.perGroup));
      for (let i = 0; i < baskets; i++) {
        counts.push(NQ.util.clamp(dealt - i * o.perGroup, 0, o.perGroup));
      }
    } else {
      baskets = o.groups;
      for (let i = 0; i < baskets; i++) {
        counts.push(Math.max(0, Math.floor((dealt + (baskets - 1 - i)) / baskets)));
      }
    }
    let basketHTML = '';
    for (let i = 0; i < baskets; i++) {
      basketHTML +=
        '<div class="share-basket' + (o.mode === 'group' ? ' share-basket--made' : '') + '">' +
          '<div class="share-basket__apples">' + appleRow(counts[i]) + '</div>' +
          '<span class="share-basket__base" aria-hidden="true"></span>' +
          '<span class="share-basket__tag">' + (o.mode === 'group' ? 'Group ' + (i + 1) : 'Basket ' + (i + 1)) + '</span>' +
        '</div>';
    }
    const pile = left > 0
      ? '<div class="share-pile__apples">' + appleRow(left) + '</div><span class="share-pile__label">' + left + ' left to deal</span>'
      : '<span class="share-pile__label">All ' + o.total + ' apples are dealt out.</span>';
    const label = o.mode === 'group'
      ? o.total + ' apples, ' + o.perGroup + ' in each group. ' + baskets + ' groups so far.'
      : o.total + ' apples in ' + o.groups + ' baskets. ' + dealt + ' apples dealt out.';
    return '<div class="share-board" data-testid="share-board" role="img" aria-label="' + label + '">' +
      '<div class="share-pile">' + pile + '</div>' +
      '<div class="share-baskets">' + basketHTML + '</div>' +
      '</div>';
  };

  /* ---------- Multiplication link: dots and two related facts ---------- */
  division.factLink = function (opts) {
    const o = Object.assign({ a: 4, b: 5, showTimes: true, showDivision: true }, opts || {});
    const product = o.a * o.b;
    let dots = '';
    for (let g = 0; g < o.a; g++) {
      dots += '<span class="link-group">' + appleRow(o.b) + '</span>';
    }
    return '<div class="fact-link" data-testid="fact-link">' +
      '<div class="link-dots" role="img" aria-label="' + o.a + ' groups of ' + o.b + ' make ' + product + '">' + dots + '</div>' +
      '<div class="link-facts">' +
        (o.showTimes
          ? '<div class="link-fact link-fact--times"><span>' + o.a + ' × ' + o.b + ' = ' + product + '</span><small>' + o.a + ' groups of ' + o.b + '</small></div>'
          : '<div class="link-fact link-fact--blank"><span>?' + ' × ' + o.b + ' = ' + product + '</span><small>Use the dots</small></div>') +
        (o.showDivision
          ? '<div class="link-fact link-fact--divide"><span>' + product + ' ÷ ' + o.b + ' = ' + o.a + '</span><small>Share ' + product + ' into groups of ' + o.b + '</small></div>'
          : '') +
      '</div>' +
      '</div>';
  };

  /* ---------- Long division column (division bracket) ---------- */
  division.longBoard = function (opts) {
    const o = Object.assign({
      dividend: 84, divisor: 2, quotient: '42', work: [], rowCount: 0,
      quotCount: 0, activeQuot: -1, remainder: 0, done: false
    }, opts || {});
    const width = String(o.dividend).length;
    const quotient = String(o.quotient);

    function cells(text, col) {
      const chars = String(text).split('');
      let html = '';
      for (let i = 0; i < width; i++) {
        const at = i - col;
        const ch = at >= 0 && at < chars.length ? chars[at] : '';
        html += '<span class="ld-cell">' + ch + '</span>';
      }
      return html;
    }

    let quotientCells = '';
    for (let i = 0; i < width; i++) {
      const at = i - (width - quotient.length);
      const shown = at >= 0 && at < quotient.length && at < o.quotCount;
      quotientCells += '<span class="ld-cell' + (shown && at === o.activeQuot ? ' is-active' : '') + (shown ? ' is-filled' : '') + '">' +
        (shown ? quotient.charAt(at) : '') + '</span>';
    }

    let work = '';
    o.work.slice(0, o.rowCount).forEach(function (w, i) {
      work += '<div class="ld-workrow' + (i % 2 === 1 ? ' is-diff' : '') + '">' + cells(w.text, w.col) + '</div>';
    });

    const rem = o.done && o.remainder > 0
      ? '<span class="longdiv__rem">Remainder ' + o.remainder + '</span>'
      : '';
    const label = o.dividend + ' divided by ' + o.divisor + ' is ' + (o.done ? quotient + (o.remainder ? ' remainder ' + o.remainder : '') : 'not finished yet') + '.';
    return '<div class="longdiv" data-testid="longdiv" style="--ld-w:' + width + '" role="img" aria-label="' + label + '">' +
      '<div class="longdiv__top"><span class="ld-gutter"></span><div class="ld-quot">' + quotientCells + '</div></div>' +
      '<div class="longdiv__mid">' +
        '<span class="ld-divisor">' + o.divisor + '</span>' +
        '<div class="ld-frame"><div class="ld-dividend">' + cells(o.dividend, 0) + '</div></div>' +
      '</div>' +
      '<div class="longdiv__work"><span class="ld-gutter"></span><div class="ld-works">' + work + '</div></div>' +
      rem +
      '</div>';
  };

  /* ---------- Teach slide pictures ---------- */
  function shareTeach(spec) {
    const dealt = spec.dealt == null ? spec.groups * spec.perGroup : spec.dealt;
    return '<div class="teach-share" data-testid="teach-divide-share">' +
      division.shareBoard({ total: spec.groups * spec.perGroup, groups: spec.groups, perGroup: spec.perGroup, mode: spec.mode || 'share', dealt: dealt }) +
      '<p class="equation-line">' + (spec.groups * spec.perGroup) + ' ÷ ' + (spec.mode === 'group' ? spec.perGroup : spec.groups) + ' = ' + (spec.mode === 'group' ? spec.groups : spec.perGroup) + '</p>' +
      '</div>';
  }

  function factTeach(spec) {
    return '<div class="teach-facts" data-testid="teach-divide-facts">' +
      division.factLink({ a: spec.a, b: spec.b, showTimes: spec.showTimes !== false, showDivision: spec.showDivision !== false }) +
      '</div>';
  }

  const baseTeach = NQ.visuals.teach;
  NQ.visuals.teach = function (spec) {
    if (spec && spec.type === 'divideShare') return shareTeach(spec);
    if (spec && spec.type === 'divideFacts') return factTeach(spec);
    if (spec && spec.type === 'divideLong') {
      return '<div class="teach-long" data-testid="teach-divide-long">' +
        division.longBoard({
          dividend: spec.dividend, divisor: spec.divisor, quotient: spec.quotient,
          work: spec.work || [], rowCount: spec.rowCount == null ? (spec.work || []).length : spec.rowCount,
          quotCount: spec.quotCount == null ? String(spec.quotient).length : spec.quotCount,
          remainder: spec.remainder || 0, done: true
        }) +
        '<p class="equation-line">' + spec.dividend + ' ÷ ' + spec.divisor + ' = ' + spec.quotient + (spec.remainder ? ' r ' + spec.remainder : '') + '</p>' +
        (spec.legend ? '<p class="column-legend">' + spec.legend + '</p>' : '') +
        '</div>';
    }
    return baseTeach(spec);
  };
})();
