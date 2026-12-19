/* Skill: multiplication as equal groups, plus skip counting by 2, 5 and 10.
   This file also holds the shared multiplication picture helpers (dots, groups, arrays,
   ten-frames and split cards) used by all three multiplication chapters, and adds those
   picture types to the teach-slide dispatcher without editing visuals.js. */
(function () {
  'use strict';
  const NQ = window.NQ;

  NQ.content.registerTopic({
    id: 'multiply',
    name: 'Multiplication',
    tagline: 'Groups, arrays, times tables and tens with Pip the Fox.'
  });

  /* ===================================================================== */
  /* Shared multiplication pictures                                         */
  /* ===================================================================== */
  const viz = {};

  function dot(cls) { return '<span class="mg-dot' + (cls ? ' ' + cls : '') + '"></span>'; }
  function dots(n, cls) { let s = ''; for (let i = 0; i < n; i++) s += dot(cls); return s; }

  viz.groups = function (o) {
    const g = Math.max(1, o.groups || 1);
    const p = Math.max(1, o.per || 1);
    const total = g * p;
    let boxes = '';
    for (let i = 0; i < g; i++) {
      boxes += '<div class="mg-group"><div class="mg-group__box">' + dots(p) + '</div><span class="mg-group__label">' + p + '</span>' +
        (o.totals ? '<span class="mg-run">' + ((i + 1) * p) + '</span>' : '') + '</div>';
    }
    const aria = g + ' groups of ' + p + (o.totals ? ', ' + total + ' in all' : '');
    return '<div class="mg-groups" data-testid="mg-groups" role="img" aria-label="' + aria + '">' +
      '<div class="mg-groups__row">' + boxes + '</div>' +
      '<p class="mg-eq">' + g + (o.times ? ' × ' : ' groups of ') + p + ' = ' + total + '</p>' +
      '</div>';
  };

  viz.skip = function (o) {
    const rows = o.rows || [];
    let html = '';
    rows.forEach(function (r) {
      let boxes = '';
      for (let i = 0; i < r.count; i++) {
        boxes += '<div class="mg-group"><div class="mg-group__box">' + dots(r.step) + '</div><span class="mg-run">' + ((i + 1) * r.step) + '</span></div>';
      }
      html += '<div class="mg-skip__row">' +
        '<span class="mg-skip__label">Count by ' + r.step + '</span>' +
        '<div class="mg-groups__row">' + boxes + '</div>' +
        '</div>';
    });
    return '<div class="mg-skip" data-testid="mg-skip" role="img" aria-label="Skip counting with equal groups">' + html + '</div>';
  };

  viz.array = function (o) {
    const rows = Math.max(1, o.rows || 1);
    const cols = Math.max(1, o.cols || 1);
    const total = rows * cols;
    let body = '';
    for (let r = 0; r < rows; r++) {
      body += '<div class="mg-array__row"><span class="mg-array__rowdots">' + dots(cols, 'mg-dot--array') + '</span>' +
        (o.totals ? '<span class="mg-run">' + ((r + 1) * cols) + '</span>' : '') + '</div>';
    }
    const aria = rows + ' rows of ' + cols + ' dots' + (o.totals ? ', ' + total + ' dots in all' : '');
    return '<div class="mg-array" data-testid="mg-array" role="img" aria-label="' + aria + '">' +
      body +
      '<p class="mg-eq">' + rows + ' rows of ' + cols + ' = ' + total + '</p>' +
      '</div>';
  };

  viz.tens = function (o) {
    const tens = Math.max(1, o.tens || 1);
    const groups = Math.max(1, o.groups || 1);
    const total = tens * 10 * groups;
    let list = '';
    for (let g = 0; g < groups; g++) {
      let chips = '';
      for (let t = 0; t < tens; t++) chips += '<span class="mg-tenchip" aria-hidden="true">' + dots(10, 'mg-dot--ten') + '</span>';
      list += '<div class="mg-tens__group"><span class="mg-tens__label">' + (tens * 10) + '</span><div class="mg-tens__chips">' + chips + '</div></div>';
    }
    const aria = groups + ' groups of ' + (tens * 10) + ', ' + total + ' in all';
    return '<div class="mg-tens" data-testid="mg-tens" role="img" aria-label="' + aria + '">' +
      list +
      (o.totals
        ? '<p class="mg-eq">' + tens + ' × ' + groups + ' = ' + (tens * groups) + '</p><p class="mg-eq mg-eq--sub">' + (tens * groups) + ' tens = ' + total + '</p>'
        : '<p class="mg-eq">' + groups + ' groups of ' + (tens * 10) + '</p>') +
      '</div>';
  };

  viz.split = function (o) {
    const a = o.a;
    const b = o.b;
    const tens = Math.floor(a / 10) * 10;
    const ones = a % 10;
    const pt = tens * b;
    const po = ones * b;
    const ans = a * b;
    const full = o.stage !== 1;
    const aria = 'Split ' + a + ' into ' + tens + ' and ' + ones + ' to multiply by ' + b + (full ? ', answer ' + ans : '');
    return '<div class="mg-split' + (full ? ' is-full' : '') + '" data-testid="mg-split" role="img" aria-label="' + aria + '">' +
      '<div class="mg-split__top"><span class="mg-split__num">' + a + '</span><span class="mg-split__times">× ' + b + '</span></div>' +
      '<div class="mg-split__parts">' +
        '<div class="mg-split__part mg-split__part--tens"><span class="mg-split__chip">' + tens + '</span><span class="mg-split__work">' + tens + ' × ' + b + ' = ' + (full ? pt : '?') + '</span></div>' +
        '<span class="mg-split__plus" aria-hidden="true">+</span>' +
        '<div class="mg-split__part mg-split__part--ones"><span class="mg-split__chip">' + ones + '</span><span class="mg-split__work">' + ones + ' × ' + b + ' = ' + (full ? po : '?') + '</span></div>' +
      '</div>' +
      (full
        ? '<div class="mg-split__total">' + pt + ' + ' + po + ' = ' + ans + '</div>'
        : '<p class="mg-split__hint">Multiply each part by ' + b + '.</p>') +
      '</div>';
  };

  viz.teach = function (spec) {
    const t = spec.type;
    if (t === 'mgGroups') return viz.groups({ groups: spec.groups, per: spec.per, totals: spec.totals, times: spec.times });
    if (t === 'mgSkip') return viz.skip({ rows: spec.rows });
    if (t === 'mgArray') return viz.array({ rows: spec.rows, cols: spec.cols, totals: spec.totals });
    if (t === 'mgTens') return viz.tens({ tens: spec.tens, groups: spec.groups, totals: spec.totals });
    if (t === 'mgSplit') return viz.split({ a: spec.a, b: spec.b, stage: spec.stage });
    return '';
  };

  NQ.multiplyViz = viz;

  /* Add the multiplication picture types to the teach-slide dispatcher. */
  const baseTeach = NQ.visuals.teach;
  NQ.visuals.teach = function (spec) {
    if (spec && typeof spec.type === 'string' && spec.type.indexOf('mg') === 0) return viz.teach(spec);
    return baseTeach(spec);
  };

  /* ===================================================================== */
  /* Chapter 10: Equal groups and skip counting                             */
  /* ===================================================================== */
  function countSeq(groups, per) {
    const seq = [];
    for (let i = 1; i <= groups; i++) seq.push(i * per);
    return seq.join(', ');
  }

  function makeGroup(g, p, style) {
    const answer = g * p;
    const prompt = style === 'times' ? g + ' × ' + p + ' = ?' : g + ' groups of ' + p + ' = ?';
    return {
      kind: 'multiply-groups',
      groups: g,
      per: p,
      skip: false,
      answer: answer,
      choices: NQ.util.numChoices(answer, { min: 0, max: 100, extras: [answer + p, answer - p, answer + 1, answer - 1, g + p] }),
      prompt: prompt,
      hint: 'Skip count by ' + p + '. Each group adds ' + p + ' more.',
      explain: g + ' groups of ' + p + ' = ' + answer + '. Skip count by ' + p + ': ' + countSeq(g, p) + '. ' + g + ' × ' + p + ' = ' + answer + '.'
    };
  }

  function makeSkip(step, count) {
    const answer = step * count;
    const seq = [];
    for (let i = 1; i <= count; i++) seq.push(i * step);
    const shown = seq.slice(0, count - 1).join(', ');
    return {
      kind: 'multiply-groups',
      groups: count,
      per: step,
      skip: true,
      answer: answer,
      choices: NQ.util.numChoices(answer, { min: 0, max: 100, extras: [answer + step, answer - step, answer + 1, answer - 1] }),
      prompt: 'Skip count by ' + step + ': ' + shown + ', ?',
      hint: 'Add ' + step + ' each time. The last number is ' + seq[count - 2] + '. Add ' + step + ' more.',
      explain: 'Skip count by ' + step + ': ' + seq.join(', ') + '. The next number is ' + answer + '. That is ' + count + ' groups of ' + step + ' = ' + answer + '.'
    };
  }

  NQ.content.registerChapter({
    id: 'multiply-groups',
    order: 10,
    topic: 'multiply',
    title: 'Skip Stone Shore',
    quest: 'Groups & Skip',
    skillId: 'multiply-groups',
    skillName: 'Equal groups and skip counting',
    blurb: 'See equal groups and skip count by 2, 5 and 10 to find how many in all.',
    how: 'Count the groups. Pick the answer. Tap “Show groups” for help.',
    icon: 'compass',
    color: '#2E9E8F',
    soft: '#DDF5F0',
    deep: '#1B7468',
    game: 'multiplyGroups',
    object: 'star',
    teach: [
      {
        title: 'Equal groups',
        text: 'Multiplication is a fast way to add equal groups. Here are 3 groups. Each group has 4 dots.',
        tip: '3 groups of 4 is the same as 4 + 4 + 4.',
        visual: { type: 'mgGroups', groups: 3, per: 4, totals: false }
      },
      {
        title: 'Skip count to find the total',
        text: 'Skip count by 4 for each group: 4, 8, 12. Each group adds 4 more. So 3 groups of 4 is 12.',
        tip: '3 × 4 = 12. Say: three times four is twelve.',
        visual: { type: 'mgGroups', groups: 3, per: 4, totals: true, times: true }
      },
      {
        title: 'Skip count by 2, 5 and 10',
        text: 'Skip counting helps you multiply. Count by 2: 2, 4, 6, 8. Count by 5: 5, 10, 15, 20. Count by 10: 10, 20, 30.',
        tip: 'Each step adds the same number.',
        visual: { type: 'mgSkip', rows: [{ step: 2, count: 4 }, { step: 5, count: 4 }, { step: 10, count: 3 }] }
      },
      {
        title: 'Groups all around us',
        text: 'Think of 4 plates with 2 apples on each plate. That is 4 groups of 2. Skip count by 2: 2, 4, 6, 8. There are 8 apples.',
        tip: '4 × 2 = 8. Look for equal groups every day.',
        visual: { type: 'mgGroups', groups: 4, per: 2, totals: true, times: true }
      }
    ],
    generate: function () {
      const used = {};
      const out = [];
      function add(q) {
        if (used[q.prompt]) return false;
        used[q.prompt] = true;
        out.push(q);
        return true;
      }
      let guard = 0;
      /* Two "groups of" questions and one "×" question. */
      const styles = NQ.util.shuffle(['groups', 'groups', 'times']);
      let si = 0;
      while (si < styles.length && guard++ < 200) {
        const g = NQ.util.randInt(2, 5);
        const p = NQ.util.randInt(2, 5);
        if (add(makeGroup(g, p, styles[si]))) si++;
      }
      /* One skip-counting question. */
      guard = 0;
      while (out.length < 4 && guard++ < 200) {
        const choices = [[2, 6], [5, 5], [10, 4], [2, 5], [5, 4], [10, 3]];
        const pair = NQ.util.pick(choices);
        add(makeSkip(pair[0], pair[1]));
      }
      /* One more equal-groups question, with a bigger total. */
      guard = 0;
      while (out.length < 5 && guard++ < 200) {
        const g = NQ.util.randInt(3, 5);
        const p = NQ.util.randInt(3, 5);
        add(makeGroup(g, p, Math.random() < 0.5 ? 'groups' : 'times'));
      }
      return NQ.util.shuffle(out).slice(0, 5);
    }
  });
})();
