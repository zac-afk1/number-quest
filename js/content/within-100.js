/* Skill: adding and subtracting within 100 without regrouping (tens and ones) */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeQuestion(a, b, op) {
    const tA = Math.floor(a / 10);
    const oA = a % 10;
    const tB = Math.floor(b / 10);
    const oB = b % 10;
    const tensOnly = oA === 0 && oB === 0;
    const tRes = op === '+' ? (tA + tB) * 10 : (tA - tB) * 10;
    const oRes = op === '+' ? oA + oB : oA - oB;
    const answer = op === '+' ? a + b : a - b;
    let explain;
    if (tensOnly) {
      if (op === '+') explain = a + ' + ' + b + ' = ' + answer + '. ' + tA + ' tens + ' + tB + ' tens = ' + (answer / 10) + ' tens.';
      else explain = a + ' − ' + b + ' = ' + answer + '. ' + tA + ' tens − ' + tB + ' tens = ' + (answer / 10) + ' tens.';
    } else if (op === '+') {
      explain = a + ' + ' + b + ' = ' + answer + '. Tens: ' + (tA * 10) + ' + ' + (tB * 10) + ' = ' + tRes + '. Ones: ' + oA + ' + ' + oB + ' = ' + oRes + '. ' + tRes + ' + ' + oRes + ' = ' + answer + '.';
    } else {
      explain = a + ' − ' + b + ' = ' + answer + '. Tens: ' + (tA * 10) + ' − ' + (tB * 10) + ' = ' + tRes + '. Ones: ' + oA + ' − ' + oB + ' = ' + oRes + '. ' + tRes + ' + ' + oRes + ' = ' + answer + '.';
    }
    return {
      kind: 'within-100',
      op: op,
      a: a,
      b: b,
      answer: answer,
      tensOnly: tensOnly,
      split: { tl: tA * 10, tr: tB * 10, ol: oA, or: oB, tRes: tRes, oRes: oRes },
      prompt: a + ' ' + op + ' ' + b + ' = ?',
      hint: op === '+'
        ? 'Add the tens. Add the ones. Then put them together.'
        : 'Take the tens. Take the ones. Then put them together.',
      explain: explain
    };
  }

  function makePool() {
    const pool = [];
    /* tens + tens */
    let ta = NQ.util.randInt(2, 4);
    let tb = NQ.util.randInt(2, 9 - ta);
    pool.push([ta * 10, tb * 10, '+']);
    /* 2-digit + 1-digit, ones do not cross 10 */
    let t = NQ.util.randInt(2, 8);
    let o = NQ.util.randInt(2, 7);
    let b = NQ.util.randInt(2, 9 - o);
    pool.push([t * 10 + o, b, '+']);
    /* 2-digit + 2-digit, ones do not cross 10 */
    ta = NQ.util.randInt(2, 5);
    tb = NQ.util.randInt(2, 9 - ta);
    let oa = NQ.util.randInt(1, 4);
    let ob = NQ.util.randInt(1, 9 - oa);
    pool.push([ta * 10 + oa, tb * 10 + ob, '+']);
    /* tens − tens */
    ta = NQ.util.randInt(4, 9);
    tb = NQ.util.randInt(1, ta - 2);
    pool.push([ta * 10, tb * 10, '-']);
    /* 2-digit − 2-digit, ones do not need to borrow */
    ta = NQ.util.randInt(3, 9);
    tb = NQ.util.randInt(1, ta - 1);
    oa = NQ.util.randInt(2, 9);
    ob = NQ.util.randInt(1, oa);
    pool.push([ta * 10 + oa, tb * 10 + ob, '-']);
    /* 2-digit − 1-digit */
    t = NQ.util.randInt(2, 9);
    o = NQ.util.randInt(4, 9);
    b = NQ.util.randInt(2, Math.min(6, o));
    pool.push([t * 10 + o, b, '-']);
    return NQ.util.shuffle(pool).slice(0, 5).map(function (p) { return makeQuestion(p[0], p[1], p[2]); });
  }

  NQ.content.registerChapter({
    id: 'within-100',
    order: 8,
    topic: 'add-sub',
    title: 'Tens Town',
    quest: 'Tens & Ones Builder',
    skillId: 'within-100',
    skillName: 'Add and subtract within 100',
    blurb: 'Build numbers with tens and ones. Add or take away each part on its own.',
    how: 'Use the + and − buttons to build the answer. Then tap “Check”.',
    icon: 'tower',
    color: '#E8962E',
    soft: '#FFEFD5',
    deep: '#A66310',
    game: 'tensTown',
    object: 'star',
    teach: [
      {
        title: 'Split tens and ones',
        text: 'Every 2-digit number is made of tens and ones. For 34 + 25, split each number into its tens and its ones.',
        tip: '34 is 30 and 4. 25 is 20 and 5. Add tens with tens, and ones with ones.',
        visual: { type: 'split', a: 34, b: 25, op: '+' }
      },
      {
        title: 'Add tens, then ones',
        text: 'Add the tens first: 30 + 20 = 50. Then add the ones: 4 + 5 = 9. Put them together: 50 + 9 = 59.',
        tip: '34 + 25 = 59.',
        visual: { type: 'split', a: 34, b: 25, op: '+' }
      },
      {
        title: 'Take tens, then ones',
        text: 'For subtraction, take the tens from the tens and the ones from the ones. For 68 − 25: 60 − 20 = 40, and 8 − 5 = 3.',
        tip: '40 + 3 = 43. So 68 − 25 = 43.',
        visual: { type: 'split', a: 68, b: 25, op: '-' }
      },
      {
        title: 'Tens are easy',
        text: 'When both numbers end in zero, you only need to work with the tens. 4 tens + 3 tens = 7 tens.',
        tip: '40 + 30 = 70.',
        visual: { type: 'split', a: 40, b: 30, op: '+' }
      }
    ],
    generate: function () {
      return makePool();
    }
  });
})();
