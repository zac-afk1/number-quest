/* Skill: adding and subtracting within 20 by making ten (bridging through ten) */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeAdd(a, b) {
    const answer = a + b;
    const need = 10 - a;
    const left = b - need;
    return {
      kind: 'within-20',
      op: '+',
      a: a,
      b: b,
      answer: answer,
      need: need,
      left: left,
      choices: NQ.util.numChoices(answer, { min: 8, max: 20, extras: [answer + 1, answer - 1] }),
      prompt: a + ' + ' + b + ' = ?',
      hint: 'Make 10 first. How many does ' + a + ' need to make 10?',
      explain: 'Make 10 first: ' + a + ' + ' + need + ' = 10. Then add the rest: 10 + ' + left + ' = ' + answer + '.'
    };
  }

  function makeSub(a, b) {
    const answer = a - b;
    const ones = a - 10;
    const extra = b - ones;
    return {
      kind: 'within-20',
      op: '−',
      a: a,
      b: b,
      answer: answer,
      ones: ones,
      extra: extra,
      rem: 10 - extra,
      choices: NQ.util.numChoices(answer, { min: 0, max: 15, extras: [answer + 1, answer - 1] }),
      prompt: a + ' − ' + b + ' = ?',
      hint: 'Take away the ones first to get to 10. How many more do you still need to take?',
      explain: 'Take ' + ones + ' to get to 10: ' + a + ' − ' + ones + ' = 10. Then take ' + extra + ' more: 10 − ' + extra + ' = ' + answer + '.'
    };
  }

  NQ.content.registerChapter({
    id: 'within-20',
    order: 7,
    topic: 'add-sub',
    title: 'Cloud Castle',
    quest: 'Bridge to 20',
    skillId: 'within-20',
    skillName: 'Add and subtract within 20',
    blurb: 'Make a ten first, then cross the bridge to numbers up to 20.',
    how: 'Cross the bridge one stone at a time. Use the ten-frame helper if you need it.',
    icon: 'cloud',
    color: '#38A8C9',
    soft: '#DCF4FB',
    deep: '#1D7E9C',
    game: 'bridge',
    object: 'star',
    teach: [
      {
        title: 'Make 10 first',
        text: 'For 8 + 5, give 2 from the 5 to the 8. That makes a full ten. What is left from the 5? Three.',
        tip: '8 + 2 = 10, then 10 + 3 = 13. So 8 + 5 = 13.',
        visual: { type: 'bridgeAdd', a: 8, b: 5 }
      },
      {
        title: 'Bridge through 10',
        text: 'Split the second number to make 10. For 9 + 6, 9 needs 1 more. Split 6 into 1 and 5.',
        tip: '9 + 1 = 10, then 10 + 5 = 15. So 9 + 6 = 15.',
        visual: { type: 'bridgeAdd', a: 9, b: 6 }
      },
      {
        title: 'Take away through 10',
        text: 'For 13 − 5, first take away the 3 ones to get to 10. You still need to take away 2 more.',
        tip: '13 − 3 = 10, then 10 − 2 = 8. So 13 − 5 = 8.',
        visual: { type: 'bridgeSub', a: 13, b: 5 }
      },
      {
        title: 'Two steps every time',
        text: 'First make 10. Then add or take away what is left. A ten frame helps you see both steps.',
        tip: 'Make 10 first. Then finish the job!',
        visual: {
          type: 'flashcards',
          cards: [
            { big: '8 + 5', small: '8 + 2 = 10, then 10 + 3 = 13.' },
            { big: '7 + 6', small: '7 + 3 = 10, then 10 + 3 = 13.' },
            { big: '15 − 7', small: '15 − 5 = 10, then 10 − 2 = 8.' }
          ]
        }
      }
    ],
    generate: function () {
      const addPool = [[8, 5], [7, 6], [9, 4], [6, 7], [5, 8], [9, 6], [7, 8], [8, 7], [9, 8], [6, 8], [9, 7], [5, 9], [8, 4], [7, 5], [9, 5], [8, 6]];
      const subPool = [[13, 5], [15, 8], [12, 4], [16, 7], [14, 6], [17, 9], [11, 3], [13, 6], [14, 8], [15, 9], [12, 5], [16, 8], [18, 9]];
      const adds = NQ.util.shuffle(addPool).slice(0, 3).map(function (p) { return makeAdd(p[0], p[1]); });
      const subs = NQ.util.shuffle(subPool).slice(0, 2).map(function (p) { return makeSub(p[0], p[1]); });
      return NQ.util.shuffle(adds.concat(subs));
    }
  });
})();
