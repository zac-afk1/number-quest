/* Skill: using a number line to add and subtract within 20 */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeQuestion(op, a, b) {
    const answer = op === '+' ? a + b : a - b;
    const start = a;
    const delta = op === '+' ? b : -b;
    const moveWord = op === '+' ? 'count on' : 'count back';
    return {
      kind: 'number-line',
      op: op,
      a: a,
      b: b,
      start: start,
      delta: delta,
      answer: answer,
      choices: NQ.util.numChoices(answer, { min: 0, max: 20, extras: [answer + 1, Math.abs(answer - 1)] }),
      prompt: a + ' ' + op + ' ' + b + ' = ?',
      hint: op === '+'
        ? 'Find ' + a + ' on the number line. Hop ' + b + ' spots to the right.'
        : 'Find ' + a + ' on the number line. Hop ' + b + ' spots to the left.',
      explain: op === '+'
        ? a + ' + ' + b + ' = ' + answer + '. Start at ' + a + ' and hop ' + b + ' spots to the right. You land on ' + answer + '.'
        : a + ' − ' + b + ' = ' + answer + '. Start at ' + a + ' and hop ' + b + ' spots to the left. You land on ' + answer + '.',
      moveWord: moveWord
    };
  }

  NQ.content.registerChapter({
    id: 'number-line',
    order: 3,
    topic: 'add-sub',
    title: 'Number Line Trail',
    quest: 'Hop Along',
    skillId: 'number-line',
    skillName: 'Using a number line',
    blurb: 'Follow the firefly trail. Hop right to add and hop left to subtract.',
    how: 'Tap “Show my hops” to see the jumps. Then pick where the firefly lands.',
    icon: 'firefly',
    color: '#F2A93B',
    soft: '#FFF0D2',
    deep: '#B47518',
    game: 'numberline',
    object: 'firefly',
    teach: [
      {
        title: 'Hop right to add',
        text: 'Start at the first number. For adding, hop to the right one spot at a time. The number you land on is the answer.',
        tip: 'Start at 4. Hop 3 spots right: 5, 6, 7. So 4 + 3 = 7.',
        visual: { type: 'numberLine', start: 4, delta: 3, min: 0, max: 20 }
      },
      {
        title: 'Hop left to subtract',
        text: 'For subtracting, start at the first number and hop to the left. Each hop counts back by one.',
        tip: 'Start at 9. Hop 4 spots left: 8, 7, 6, 5. So 9 − 4 = 5.',
        visual: { type: 'numberLine', start: 9, delta: -4, min: 0, max: 20 }
      },
      {
        title: 'Find the start first',
        text: 'Always find the first number on the line before you hop. The hops are the second number.',
        tip: 'For 7 + 6, start at 7 and hop 6 spots right. You land on 13.',
        visual: { type: 'numberLine', start: 7, delta: 6, min: 0, max: 20 }
      }
    ],
    generate: function () {
      const list = [];
      /* Three adds and two takes, then mix them up. */
      let guard = 0;
      while (list.length < 3 && guard < 80) {
        const a = NQ.util.randInt(2, 12);
        const b = NQ.util.randInt(2, 8);
        if (a + b <= 20 && !list.some(function (q) { return q.a === a && q.b === b; })) list.push(makeQuestion('+', a, b));
        guard++;
      }
      guard = 0;
      while (list.length < 5 && guard < 80) {
        const a = NQ.util.randInt(7, 20);
        const b = NQ.util.randInt(2, Math.min(8, a - 2));
        if (!list.some(function (q) { return q.a === a && q.b === b; })) list.push(makeQuestion('-', a, b));
        guard++;
      }
      return NQ.util.shuffle(list);
    }
  });
})();
