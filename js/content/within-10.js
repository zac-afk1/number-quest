/* Skill: adding and subtracting within 10 */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeAdd(a, b) {
    const answer = a + b;
    return {
      kind: 'within-10',
      op: '+',
      a: a,
      b: b,
      answer: answer,
      choices: NQ.util.numChoices(answer, { min: 0, max: 12, extras: [answer + 1, Math.abs(a - b)] }),
      prompt: a + ' + ' + b + ' = ?',
      hint: 'Start at ' + a + ' and count on ' + b + ' more: ' + NQ.util.hopList(a, b, 1) + '.',
      explain: a + ' + ' + b + ' = ' + answer + '. Start at ' + a + ' and count on ' + b + ': ' + NQ.util.hopList(a, b, 1) + '.'
    };
  }

  function makeSub(a, b) {
    const answer = a - b;
    return {
      kind: 'within-10',
      op: '−',
      a: a,
      b: b,
      answer: answer,
      choices: NQ.util.numChoices(answer, { min: 0, max: 10, extras: [answer + 1, answer - 1] }),
      prompt: a + ' − ' + b + ' = ?',
      hint: 'Start at ' + a + ' and count back ' + b + ': ' + NQ.util.hopList(a, b, -1) + '.',
      explain: a + ' − ' + b + ' = ' + answer + '. Start at ' + a + ' and count back ' + b + ': ' + NQ.util.hopList(a, b, -1) + '.'
    };
  }

  NQ.content.registerChapter({
    id: 'within-10',
    order: 6,
    topic: 'add-sub',
    title: 'Balloon Hill',
    quest: 'Balloon Pop',
    skillId: 'within-10',
    skillName: 'Add and subtract within 10',
    blurb: 'Use counting on, counting back, and doubles to pop the right balloon.',
    how: 'Solve the problem in your head. Tap the balloon with the answer.',
    icon: 'flag',
    color: '#E85D8E',
    soft: '#FFE0EC',
    deep: '#B22E62',
    game: 'balloon',
    object: 'star',
    teach: [
      {
        title: 'Count on to add',
        text: 'For 4 + 5, start at the bigger number, 5, and count on 4: 6, 7, 8, 9. The last number is the answer.',
        tip: 'Start at 5. Count on 4: 6, 7, 8, 9. So 4 + 5 = 9.',
        visual: { type: 'numberLine', start: 5, delta: 4, min: 0, max: 12 }
      },
      {
        title: 'Count back to subtract',
        text: 'For 10 − 4, start at 10 and count back 4: 9, 8, 7, 6. Counting back is the opposite of counting on.',
        tip: '10 − 4 = 6.',
        visual: { type: 'numberLine', start: 10, delta: -4, min: 0, max: 12 }
      },
      {
        title: 'Tricks to help you',
        text: 'Doubles are easy to remember. You can use a double you know to solve a fact next to it.',
        tip: 'If you know 6 + 6 = 12, then 6 + 7 is one more: 13.',
        visual: {
          type: 'flashcards',
          cards: [
            { big: '5 + 5 = 10', small: 'Doubles are easy to remember.' },
            { big: '6 + 7 = 13', small: '6 + 6 = 12, so add one more.' },
            { big: '10 − 4 = 6', small: 'Count back 4 from 10.' }
          ]
        }
      }
    ],
    generate: function () {
      const list = [];
      let guard = 0;
      while (list.length < 3 && guard < 100) {
        guard++;
        const a = NQ.util.randInt(2, 8);
        const b = NQ.util.randInt(2, 10 - a);
        if (a + b < 4) continue;
        if (list.some(function (q) { return q.op === '+' && q.a === a && q.b === b; })) continue;
        list.push(makeAdd(a, b));
      }
      guard = 0;
      while (list.length < 5 && guard < 100) {
        guard++;
        const a = NQ.util.randInt(5, 10);
        const b = NQ.util.randInt(2, Math.max(2, a - 2));
        if (b >= a) continue;
        if (list.some(function (q) { return q.op === '−' && q.a === a && q.b === b; })) continue;
        list.push(makeSub(a, b));
      }
      return NQ.util.shuffle(list);
    }
  });
})();
