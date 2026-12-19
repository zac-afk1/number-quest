/* Number Quest - small shared helpers */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const util = (NQ.util = {});

  util.randInt = function (min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  util.pick = function (list) {
    return list[Math.floor(Math.random() * list.length)];
  };

  util.shuffle = function (list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /*
   * Build friendly answer choices: the answer, useful nearby mistakes,
   * then other numbers in range. Always returns a shuffled list.
   */
  util.numChoices = function (answer, opts) {
    const o = opts || {};
    const min = o.min == null ? 0 : o.min;
    const max = o.max == null ? 20 : o.max;
    const count = o.count || 4;
    const extras = Array.isArray(o.extras) ? o.extras : [];
    const out = [answer];
    function add(v) {
      if (out.length >= count) return;
      if (typeof v !== 'number' || !isFinite(v) || Math.floor(v) !== v) return;
      if (v < min || v > max || out.indexOf(v) !== -1) return;
      out.push(v);
    }
    util.shuffle(extras).forEach(function (v) { add(v); });
    util.shuffle([1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 10, -10]).forEach(function (d) {
      add(answer + d);
    });
    let guard = 0;
    while (out.length < count && guard < 200) {
      add(util.randInt(min, max));
      guard++;
    }
    return util.shuffle(out);
  };

  /* "5, 6, 7" for counting on; "8, 7, 6" for counting back. */
  util.hopList = function (start, steps, dir) {
    const d = dir === -1 ? -1 : 1;
    const list = [];
    for (let i = 1; i <= steps; i++) list.push(start + d * i);
    return list.join(', ');
  };

  util.escapeHTML = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  util.clamp = function (n, min, max) {
    return Math.max(min, Math.min(max, n));
  };

  util.formatDay = function (ts) {
    if (!ts) return 'Not yet';
    const d = new Date(ts);
    const now = new Date();
    const dayStart = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
    const diff = Math.round((dayStart(now) - dayStart(d)) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  util.prefersReducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  util.uid = function (prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };

  util.praise = ['Yes! You got it!', 'Brilliant work!', 'You did it!', 'Super thinking!', 'High five!', 'Wonderful!'];
})();
