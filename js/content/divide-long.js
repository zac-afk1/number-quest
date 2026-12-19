/* Skill: long division with a one-digit divisor, shown column by column */
(function () {
  'use strict';
  const NQ = window.NQ;

  function digitsOf(n) { return String(n).split('').map(Number); }

  /* Two-digit answer, no remainder. Example: 84 ÷ 2 = 42. */
  function makeNoRemainder() {
    let dividend, divisor, quotient, guard = 0;
    do {
      guard++;
      divisor = NQ.util.randInt(2, 5);
      const tens = NQ.util.randInt(1, 4);
      const ones = NQ.util.randInt(0, 9);
      quotient = tens * 10 + ones;
      dividend = quotient * divisor;
    } while ((dividend < 10 || dividend > 99 || Math.floor(dividend / 10) < divisor) && guard < 200);

    const qStr = String(quotient);
    const t = digitsOf(quotient)[0];
    const o = digitsOf(quotient)[1];
    const T = Math.floor(dividend / 10);
    const O = dividend % 10;
    const firstProd = t * divisor;
    const rem1 = T - firstProd;
    const nextPartial = rem1 * 10 + O;
    const secondProd = o * divisor;
    const work = [
      { text: String(firstProd), col: 0 },
      { text: String(rem1), col: 0 },
      { text: String(secondProd), col: 2 - String(secondProd).length },
      { text: '0', col: 1 }
    ];
    const steps = [
      {
        type: 'ask', place: 'tens', digit: t, rows: 0, quot: 0, active: 0,
        prompt: 'Divide the tens: ' + T + ' ÷ ' + divisor + ' = ?',
        helper: T + ' ÷ ' + divisor + ' = ' + t + '. Tap ' + t + ' for the tens of the answer.'
      },
      {
        type: 'show', rows: 1, quot: 1,
        prompt: 'Multiply: ' + t + ' × ' + divisor + ' = ' + firstProd + '.',
        helper: 'Write ' + firstProd + ' under the ' + T + '. Then subtract.'
      },
      {
        type: 'show', rows: 2, quot: 1,
        prompt: 'Subtract: ' + T + ' − ' + firstProd + ' = ' + rem1 + '.',
        helper: rem1 === 0 ? 'Nothing is left in the tens. Bring down the ' + O + '.' : rem1 + (rem1 === 1 ? ' ten is' : ' tens are') + ' left. Bring down the ' + O + '.'
      },
      {
        type: 'show', rows: 2, quot: 1,
        prompt: 'Bring down the ' + O + ' to make ' + nextPartial + '.',
        helper: 'Bring down the ones digit next to ' + rem1 + '. Now divide ' + nextPartial + ' by ' + divisor + '.'
      },
      {
        type: 'ask', place: 'ones', digit: o, rows: 2, quot: 1, active: 1,
        prompt: 'Divide: ' + nextPartial + ' ÷ ' + divisor + ' = ?',
        helper: nextPartial + ' ÷ ' + divisor + ' = ' + o + '. Tap ' + o + ' for the ones of the answer.'
      },
      {
        type: 'show', rows: 3, quot: 2,
        prompt: 'Multiply: ' + o + ' × ' + divisor + ' = ' + secondProd + '.',
        helper: 'Write ' + secondProd + ' under ' + nextPartial + '. Then subtract.'
      },
      {
        type: 'show', rows: 4, quot: 2, last: true,
        prompt: 'Subtract: ' + nextPartial + ' − ' + secondProd + ' = 0.',
        helper: 'No remainder. ' + dividend + ' ÷ ' + divisor + ' = ' + qStr + '.'
      }
    ];
    return build(dividend, divisor, quotient, 0, steps, work);
  }

  /* One-digit answer with a remainder. Example: 47 ÷ 5 = 9 remainder 2. */
  function makeRemainder() {
    let dividend, divisor, quotient, remainder, guard = 0;
    do {
      guard++;
      divisor = NQ.util.randInt(2, 5);
      quotient = NQ.util.randInt(2, 9);
      remainder = NQ.util.randInt(1, divisor - 1);
      dividend = divisor * quotient + remainder;
    } while ((dividend < 10 || dividend > 49) && guard < 200);

    const product = quotient * divisor;
    const work = [
      { text: String(product), col: 2 - String(product).length },
      { text: String(remainder), col: 1 }
    ];
    const steps = [
      {
        type: 'ask', place: 'ones', digit: quotient, rows: 0, quot: 0, active: 0,
        prompt: 'Divide: how many ' + divisor + 's fit in ' + dividend + '?',
        helper: dividend + ' ÷ ' + divisor + ' = ' + quotient + ' with ' + remainder + ' left over. Tap ' + quotient + '.'
      },
      {
        type: 'show', rows: 1, quot: 1,
        prompt: 'Multiply: ' + quotient + ' × ' + divisor + ' = ' + product + '.',
        helper: 'Write ' + product + ' under ' + dividend + '. Then subtract.'
      },
      {
        type: 'show', rows: 2, quot: 1, last: true,
        prompt: 'Subtract: ' + dividend + ' − ' + product + ' = ' + remainder + '.',
        helper: 'The remainder is ' + remainder + '. ' + dividend + ' ÷ ' + divisor + ' = ' + quotient + ' remainder ' + remainder + '.'
      }
    ];
    return build(dividend, divisor, quotient, remainder, steps, work);
  }

  function build(dividend, divisor, quotient, remainder, steps, work) {
    const quotientText = String(quotient) + (remainder ? ' remainder ' + remainder : '');
    return {
      kind: 'divide-long',
      a: dividend,
      b: divisor,
      answer: quotient,
      remainder: remainder,
      quotient: String(quotient),
      work: work,
      steps: steps,
      prompt: dividend + ' ÷ ' + divisor + ' = ?',
      hint: 'Divide the tens first. Then multiply, subtract and bring down the next digit.',
      explain: dividend + ' ÷ ' + divisor + ' = ' + quotientText + '. ' +
        (remainder
          ? quotient + ' × ' + divisor + ' = ' + (quotient * divisor) + ', and ' + dividend + ' − ' + (quotient * divisor) + ' = ' + remainder + ' left over.'
          : quotient + ' × ' + divisor + ' = ' + dividend + ', so there is no remainder.')
    };
  }

  NQ.content.registerChapter({
    id: 'divide-long',
    order: 15,
    topic: 'multiply-divide',
    title: 'Divide Steps',
    quest: 'Step by Step',
    skillId: 'divide-long',
    skillName: 'Long division',
    blurb: 'Divide a big number one step at a time: divide, multiply, subtract, bring down. Remainders are welcome here.',
    how: 'Tap the answer digits. Use “Show me how” and “Next step” to walk through divide, multiply, subtract and bring down.',
    icon: 'tower',
    color: '#3D7BD6',
    soft: '#E1EDFF',
    deep: '#24549E',
    game: 'divide-long',
    object: 'star',
    teach: [
      {
        title: 'Set it up',
        text: 'We will divide 84 by 2. Write the 2 on the outside of the bracket. Write the 84 inside. The answer goes on top. Start with the tens digit, 8.',
        tip: '84 ÷ 2 starts with 8 ÷ 2 in the tens.',
        visual: {
          type: 'divideLong', dividend: 84, divisor: 2, quotient: '42',
          work: [{ text: '8', col: 0 }, { text: '0', col: 0 }, { text: '4', col: 1 }, { text: '0', col: 1 }],
          rowCount: 0, quotCount: 0, legend: 'The answer sits on top of the bracket. Start with the tens.'
        }
      },
      {
        title: 'Divide and multiply',
        text: 'Divide: 8 ÷ 2 = 4. Write 4 in the tens place on top. Multiply to check: 4 × 2 = 8. Write 8 under the 8.',
        tip: '8 ÷ 2 = 4, and 4 × 2 = 8.',
        visual: {
          type: 'divideLong', dividend: 84, divisor: 2, quotient: '42',
          work: [{ text: '8', col: 0 }, { text: '0', col: 0 }, { text: '4', col: 1 }, { text: '0', col: 1 }],
          rowCount: 1, quotCount: 1, legend: 'Multiply to keep the columns lined up.'
        }
      },
      {
        title: 'Subtract and bring down',
        text: 'Subtract: 8 − 8 = 0. Now bring down the 4. Divide again: 4 ÷ 2 = 2. Write 2 in the ones place on top. Multiply 2 × 2 = 4, then subtract: 4 − 4 = 0. So 84 ÷ 2 = 42.',
        tip: 'Divide, multiply, subtract, bring down. Again.',
        visual: {
          type: 'divideLong', dividend: 84, divisor: 2, quotient: '42',
          work: [{ text: '8', col: 0 }, { text: '0', col: 0 }, { text: '4', col: 1 }, { text: '0', col: 1 }],
          rowCount: 4, quotCount: 2, legend: 'Bring down the next digit, then divide again.'
        }
      },
      {
        title: 'When something is left',
        text: 'Try 47 ÷ 5. 5 fits into 47 nine times, because 9 × 5 = 45. Subtract: 47 − 45 = 2. We cannot make another group of 5, so 2 is the remainder. We write 47 ÷ 5 = 9 remainder 2.',
        tip: 'The remainder is always smaller than the number you divide by.',
        visual: {
          type: 'divideLong', dividend: 47, divisor: 5, quotient: '9', remainder: 2,
          work: [{ text: '45', col: 0 }, { text: '2', col: 1 }],
          rowCount: 2, quotCount: 1, legend: '2 is left over. 2 is smaller than 5.'
        }
      }
    ],
    generate: function () {
      const used = {};
      const out = [];
      function push(make) {
        let guard = 0;
        let q = make();
        while (used[q.prompt] && guard++ < 120) q = make();
        used[q.prompt] = true;
        out.push(q);
      }
      /* Three with no remainder, then two with a remainder. */
      push(makeNoRemainder);
      push(makeNoRemainder);
      push(makeNoRemainder);
      push(makeRemainder);
      push(makeRemainder);
      return NQ.util.shuffle(out);
    }
  });
})();
