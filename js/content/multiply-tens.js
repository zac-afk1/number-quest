/* Skill: multiplying by tens, and one two-digit by one-digit problem split into tens and ones. */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeTens(tens, b) {
    const a = tens * 10;
    const answer = a * b;
    const small = tens * b;
    return {
      kind: 'multiply-tens',
      mode: 'tens',
      tens: tens,
      a: a,
      b: b,
      answer: answer,
      choices: NQ.util.numChoices(answer, { min: 0, max: 400, extras: [small, answer + 10, answer - 10, answer + a] }),
      prompt: a + ' × ' + b + ' = ?',
      hint: 'Multiply the tens first: ' + tens + ' × ' + b + '. Then count the tens.',
      explain: a + ' × ' + b + ' = ' + answer + '. ' + tens + ' × ' + b + ' = ' + small + ', so ' + small + ' tens = ' + answer + '.'
    };
  }

  function makeSplit(a, b) {
    const tens = Math.floor(a / 10) * 10;
    const ones = a % 10;
    const pt = tens * b;
    const po = ones * b;
    const answer = a * b;
    return {
      kind: 'multiply-tens',
      mode: 'split',
      a: a,
      b: b,
      tensPart: tens,
      onesPart: ones,
      partTens: pt,
      partOnes: po,
      answer: answer,
      choices: NQ.util.numChoices(answer, { min: 0, max: 400, extras: [pt, answer + 10, answer - 10, answer + ones, answer - ones] }),
      prompt: a + ' × ' + b + ' = ?',
      hint: 'Split ' + a + ' into ' + tens + ' and ' + ones + '. Multiply each part by ' + b + '.',
      explain: a + ' × ' + b + ' = ' + answer + '. Split ' + a + ' into ' + tens + ' and ' + ones + '. ' + tens + ' × ' + b + ' = ' + pt + '. ' + ones + ' × ' + b + ' = ' + po + '. ' + pt + ' + ' + po + ' = ' + answer + '.'
    };
  }

  NQ.content.registerChapter({
    id: 'multiply-tens',
    order: 12,
    topic: 'multiply',
    title: 'Tens Times Peak',
    quest: 'Split & Multiply',
    skillId: 'multiply-tens',
    skillName: 'Multiplying by tens',
    blurb: 'Multiply tens in a snap, then split a two-digit number to multiply it by a one-digit number.',
    how: 'Find the tens first. Split big numbers into tens and ones. Tap the helper to see the picture.',
    icon: 'mountain',
    color: '#3D7BD9',
    soft: '#E1EDFF',
    deep: '#2557A8',
    game: 'multiplyTens',
    object: 'star',
    teach: [
      {
        title: 'Tens are groups of ten',
        text: '20 is 2 tens. 20 × 3 means 3 groups of 20. Each group has 2 ten-frames. Each ten-frame holds 10 dots.',
        tip: '3 groups of 2 tens is 6 tens in all.',
        visual: { type: 'mgTens', tens: 2, groups: 3, totals: false }
      },
      {
        title: 'Multiply the tens',
        text: 'To find 20 × 3, first do 2 × 3 = 6. Then count the tens: 6 tens is 60. So 20 × 3 = 60.',
        tip: '2 × 3 = 6, so 20 × 3 = 60.',
        visual: { type: 'mgTens', tens: 2, groups: 3, totals: true }
      },
      {
        title: 'Split a two-digit number',
        text: 'Now try 23 × 3. Split 23 into 20 and 3. Multiply each part by 3.',
        tip: '20 × 3 = 60 and 3 × 3 = 9.',
        visual: { type: 'mgSplit', a: 23, b: 3, stage: 1 }
      },
      {
        title: 'Add the parts',
        text: 'Add the two parts: 60 + 9 = 69. So 23 × 3 = 69. Split, multiply, then add.',
        tip: '23 × 3 = 69.',
        visual: { type: 'mgSplit', a: 23, b: 3, stage: 2 }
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
      const tensPool = [];
      for (let tens = 2; tens <= 9; tens++) {
        for (let b = 2; b <= 6; b++) {
          if (tens * b <= 40 && tens * b >= 4) tensPool.push([tens, b]);
        }
      }
      const picks = NQ.util.shuffle(tensPool);
      for (let i = 0; i < picks.length && out.length < 3; i++) add(makeTens(picks[i][0], picks[i][1]));
      let guard = 0;
      while (out.length < 5 && guard++ < 300) {
        const t = NQ.util.randInt(2, 4);
        const o = NQ.util.randInt(1, 9);
        const b = NQ.util.randInt(2, 4);
        const a = t * 10 + o;
        if (a * b > 200) continue;
        add(makeSplit(a, b));
      }
      return NQ.util.shuffle(out).slice(0, 5);
    }
  });
})();
