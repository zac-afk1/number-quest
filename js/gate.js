/* Number Quest - grown-up gate question bank and difficulty level. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const util = NQ.util;
  const randInt = util.randInt;
  const pick = util.pick;

  const STORAGE_KEY = 'number-quest.gate.v1';
  const LEVELS = ['easy', 'standard', 'hard'];

  function validAnswer(n) {
    if (typeof n !== 'number' || !isFinite(n)) return false;
    const scaled = Math.abs(n) * 10000;
    return Math.abs(scaled - Math.round(scaled)) < 1e-9;
  }

  function fmtNum(n) {
    return String(n);
  }

  /* ---------- Easier (about 3rd grade) ---------- */
  function eMul2() {
    const a = randInt(10, 99), b = randInt(2, 9);
    return { prompt: a + ' \u00d7 ' + b + ' = ?', answer: a * b };
  }
  function eFracOf() {
    const fracs = [[1, 2], [1, 3], [1, 4]];
    const f = pick(fracs);
    const k = randInt(2, 9);
    const base = f[1] * k;
    return { prompt: f[0] + '/' + f[1] + ' of ' + base + ' = ?', answer: (f[0] * base) / f[1] };
  }
  function eFracAdd() {
    const opts = [
      { p: '1/2 + 1/4 = ?', a: 0.75 },
      { p: '1/4 + 1/4 = ?', a: 0.5 },
      { p: '1/2 + 1/8 = ?', a: 0.625 },
      { p: '1/4 + 1/8 = ?', a: 0.375 },
      { p: '1/2 + 1/2 = ?', a: 1 }
    ];
    const o = pick(opts);
    return { prompt: o.p, answer: o.a };
  }
  function eSimplify() {
    const opts = [
      { p: 'Simplify 2/4 = ? (decimal)', a: 0.5 },
      { p: 'Simplify 4/8 = ? (decimal)', a: 0.5 },
      { p: 'Simplify 3/6 = ? (decimal)', a: 0.5 },
      { p: 'Simplify 6/8 = ? (decimal)', a: 0.75 },
      { p: 'Simplify 5/10 = ? (decimal)', a: 0.5 }
    ];
    const o = pick(opts);
    return { prompt: o.p, answer: o.a };
  }

  /* ---------- Standard (6th grade) ---------- */
  function sFracAdd() {
    const dens = [2, 4, 5, 8, 10];
    for (let t = 0; t < 10; t++) {
      const d1 = pick(dens), d2 = pick(dens);
      const n1 = randInt(1, d1 - 1), n2 = randInt(1, d2 - 1);
      const ans = n1 / d1 + n2 / d2;
      if (!validAnswer(ans)) continue;
      return { prompt: n1 + '/' + d1 + ' + ' + n2 + '/' + d2 + ' = ?', answer: ans };
    }
    return null;
  }
  function sFracOf() {
    const fracs = [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5], [2, 5], [3, 5]];
    const f = pick(fracs);
    const k = randInt(2, 9);
    const base = f[1] * k;
    const ans = (f[0] * base) / f[1];
    if (!validAnswer(ans)) return null;
    return { prompt: f[0] + '/' + f[1] + ' of ' + base + ' = ?', answer: ans };
  }
  function sSimplify() {
    const pairs = [[2, 4], [3, 6], [4, 8], [6, 8], [2, 6], [4, 6], [3, 9], [5, 10], [4, 10]];
    const p = pick(pairs);
    const ans = p[0] / p[1];
    if (!validAnswer(ans)) return null;
    return { prompt: 'Simplify ' + p[0] + '/' + p[1] + ' = ? (decimal)', answer: ans };
  }
  function sDecMul() {
    const a = randInt(1, 9), b = randInt(1, 9);
    return { prompt: (a / 10).toFixed(1) + ' \u00d7 ' + (b / 10).toFixed(1) + ' = ?', answer: (a * b) / 100 };
  }
  function sDecAdd() {
    const a = randInt(10, 49);
    const b = randInt(25, 175);
    const x = a / 10, y = b / 100;
    const ans = x + y;
    if (!validAnswer(ans)) return null;
    return { prompt: fmtNum(x) + ' + ' + fmtNum(y) + ' = ?', answer: ans };
  }
  function sPercentOf() {
    const percents = [5, 10, 15, 20, 25, 50];
    const bases = [20, 40, 50, 80, 100];
    for (let t = 0; t < 20; t++) {
      const p = pick(percents), base = pick(bases);
      if ((p * base) % 100 !== 0) continue;
      return { prompt: p + '% of ' + base + ' = ?', answer: (p * base) / 100 };
    }
    return null;
  }
  function sPercentDec() {
    const p = pick([5, 10, 15, 20, 25, 50]);
    return { prompt: 'What is ' + p + '% as a decimal?', answer: p / 100 };
  }
  function sOrderOps() {
    if (Math.random() < 0.5) {
      const a = randInt(1, 6), b = randInt(2, 6), c = randInt(2, 9);
      return { prompt: a + ' + ' + b + ' \u00d7 ' + c + ' = ?', answer: a + b * c };
    }
    const a = randInt(1, 5), b = a + randInt(1, 6);
    const d = b - a;
    return { prompt: '(' + b + ' \u2212 ' + a + ')\u00b2 = ?', answer: d * d };
  }
  function sAlgebra() {
    if (Math.random() < 0.5) {
      const a = randInt(2, 5), x = randInt(1, 9), b = randInt(1, 10);
      const c = a * x + b;
      return { prompt: a + 'x + ' + b + ' = ' + c + ', x = ?', answer: x };
    }
    const d = randInt(2, 6), x = d * randInt(1, 8), q = x / d;
    return { prompt: 'x / ' + d + ' = ' + q + ', x = ?', answer: x };
  }
  function sRatio() {
    const a = randInt(1, 4), b = randInt(2, 6), k = randInt(2, 5);
    return { prompt: a + ' : ' + b + ' = ' + (a * k) + ' : ?', answer: b * k };
  }
  function sNeg() {
    const a = randInt(1, 9), b = randInt(1, 9);
    return { prompt: a + ' \u2212 (\u2212' + b + ') = ?', answer: a + b };
  }

  /* ---------- Harder (7th to 8th grade) ---------- */
  function hNegAdd() {
    const a = randInt(1, 9), b = randInt(1, 9);
    return { prompt: '\u2212' + a + ' + (\u2212' + b + ') = ?', answer: -(a + b) };
  }
  function hNegSquare() {
    const a = randInt(2, 5), b = randInt(1, 9);
    return { prompt: '(\u2212' + a + ')\u00b2 + ' + b + ' = ?', answer: a * a + b };
  }
  function hNegCube() {
    const a = randInt(2, 4), b = randInt(1, 9);
    return { prompt: '(\u2212' + a + ')\u00b3 + ' + b + ' = ?', answer: -a * a * a + b };
  }
  function hTwoStep() {
    const v = Math.random();
    if (v < 0.34) {
      const a = randInt(2, 4), x = randInt(1, 6), b = randInt(1, 9);
      const c = a * x + b;
      return { prompt: a + 'x + ' + b + ' = ' + c + ', x = ?', answer: x };
    }
    if (v < 0.67) {
      const a = randInt(2, 4), x = randInt(1, 6), b = randInt(1, 5);
      const c = a * (x + b);
      return { prompt: a + '(x + ' + b + ') = ' + c + ', x = ?', answer: x };
    }
    const a = randInt(2, 4), x = randInt(2, 7), b = randInt(1, 9);
    const c = a * x - b;
    return { prompt: a + 'x \u2212 ' + b + ' = ' + c + ', x = ?', answer: x };
  }
  function hPercentOver100Of() {
    const ps = [110, 125, 150, 200];
    const bases = [20, 40, 50, 80];
    for (let t = 0; t < 20; t++) {
      const p = pick(ps), base = pick(bases);
      if ((p * base) % 100 !== 0) continue;
      return { prompt: p + '% of ' + base + ' = ?', answer: (p * base) / 100 };
    }
    return null;
  }
  function hPercentOver100Dec() {
    const p = pick([110, 125, 150, 200]);
    return { prompt: 'What is ' + p + '% as a decimal?', answer: p / 100 };
  }
  function hDecMul() {
    const opts = [
      { p: '0.25 \u00d7 0.8 = ?', a: 0.2 },
      { p: '0.75 \u00d7 0.4 = ?', a: 0.3 },
      { p: '0.125 \u00d7 8 = ?', a: 1 },
      { p: '1.5 \u00d7 0.5 = ?', a: 0.75 }
    ];
    const o = pick(opts);
    return { prompt: o.p, answer: o.a };
  }
  function hRatio() {
    const a = randInt(2, 5), b = randInt(3, 7), k = randInt(3, 6);
    return { prompt: a + ' : ' + b + ' = ' + (a * k) + ' : ?', answer: b * k };
  }
  function hOrderOps() {
    const a = randInt(2, 4), b = randInt(1, 9);
    return { prompt: '(\u2212' + a + ')\u00b3 + ' + b + ' = ?', answer: -a * a * a + b };
  }

  const BANK = {
    easy: [eMul2, eFracOf, eFracAdd, eSimplify],
    standard: [sFracAdd, sFracOf, sSimplify, sDecMul, sDecAdd, sPercentOf, sPercentDec, sOrderOps, sAlgebra, sRatio, sNeg],
    hard: [hNegAdd, hNegSquare, hNegCube, hTwoStep, hPercentOver100Of, hPercentOver100Dec, hDecMul, hRatio, hOrderOps]
  };

  function getLevel() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && LEVELS.indexOf(parsed.level) !== -1) {
          return parsed.level;
        }
      }
    } catch (e) { /* ignore */ }
    return 'standard';
  }

  function setLevel(level) {
    if (LEVELS.indexOf(level) === -1) return false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, level: level }));
    } catch (e) { /* ignore */ }
    return true;
  }

  function generate(level, avoid) {
    const gens = BANK[level] || BANK.standard;
    let q = null;
    for (let i = 0; i < 100; i++) {
      const g = gens[randInt(0, gens.length - 1)];
      const c = g();
      if (!c) continue;
      if (!validAnswer(c.answer)) continue;
      if (avoid && c.prompt === avoid) continue;
      q = c;
      break;
    }
    if (!q) {
      for (let i = 0; i < gens.length; i++) {
        const c = gens[i]();
        if (c && validAnswer(c.answer)) { q = c; break; }
      }
    }
    if (!q) q = { prompt: '6 \u00d7 7 = ?', answer: 42 };
    return q;
  }

  NQ.gate = {
    STORAGE_KEY: STORAGE_KEY,
    LEVELS: LEVELS.slice(),
    getLevel: getLevel,
    setLevel: setLevel,
    generate: generate,
    currentQuestion: null
  };
})();
