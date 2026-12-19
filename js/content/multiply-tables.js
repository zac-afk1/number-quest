/* Skill: times tables up to 10, taught with a dot array helper. */
(function () {
  'use strict';
  const NQ = window.NQ;

  function rowSeq(rows, per) {
    const seq = [];
    for (let i = 1; i <= rows; i++) seq.push(i * per);
    return seq.join(', ');
  }

  function makeTimes(a, b) {
    const answer = a * b;
    let explain;
    if (a === 10) explain = '10 × ' + b + ' = ' + answer + '. Times 10 is easy: add a zero to ' + b + '.';
    else if (b === 10) explain = a + ' × 10 = ' + answer + '. Times 10 is easy: add a zero to ' + a + '.';
    else explain = a + ' × ' + b + ' = ' + answer + '. ' + a + ' rows of ' + b + '. Skip count by ' + b + ': ' + rowSeq(a, b) + '.';
    return {
      kind: 'multiply-tables',
      a: a,
      b: b,
      rows: a,
      cols: b,
      answer: answer,
      choices: NQ.util.numChoices(answer, { min: 0, max: 110, extras: [answer + a, answer + b, answer - a, answer - b, answer + 1, answer - 1] }),
      prompt: a + ' × ' + b + ' = ?',
      hint: 'Picture ' + a + ' rows of ' + b + '. Skip count by ' + b + '. Tap “Show array” to see it.',
      explain: explain
    };
  }

  NQ.content.registerChapter({
    id: 'multiply-tables',
    order: 11,
    topic: 'multiply',
    title: 'Times Table Tower',
    quest: 'Dot Array',
    skillId: 'multiply-tables',
    skillName: 'Times tables up to 10',
    blurb: 'See times tables as rows of dots. Count the rows, then find the answer.',
    how: 'Picture the rows of dots. Pick the answer. Tap “Show array” to see the picture.',
    icon: 'firefly',
    color: '#D9557A',
    soft: '#FFE3EB',
    deep: '#A32F52',
    game: 'multiplyTables',
    object: 'star',
    teach: [
      {
        title: 'An array shows equal rows',
        text: 'An array is dots in rows and columns. This array has 3 rows. Each row has 4 dots.',
        tip: '3 rows of 4 is 3 × 4.',
        visual: { type: 'mgArray', rows: 3, cols: 4, totals: false }
      },
      {
        title: 'Count the rows',
        text: 'Skip count by 4 for each row: 4, 8, 12. So 3 rows of 4 is 12. 3 × 4 = 12.',
        tip: '3 × 4 = 12.',
        visual: { type: 'mgArray', rows: 3, cols: 4, totals: true }
      },
      {
        title: 'Turn it around',
        text: '4 rows of 3 has the same number of dots as 3 rows of 4. 4 × 3 = 12 and 3 × 4 = 12.',
        tip: 'You can swap the two numbers and get the same answer.',
        visual: { type: 'mgArray', rows: 4, cols: 3, totals: true }
      },
      {
        title: 'Tricks for big tables',
        text: 'Times 10 is easy: add a zero. Times 5: skip count by 5. Times 9: do 10 times, then take one group away.',
        tip: '6 × 10 = 60, then 60 − 6 = 54. So 6 × 9 = 54.',
        visual: {
          type: 'flashcards',
          cards: [
            { big: '7 × 10 = 70', small: 'Times 10: add a zero to 7.' },
            { big: '6 × 5 = 30', small: 'Skip count by 5: 5, 10, 15, 20, 25, 30.' },
            { big: '6 × 9 = 54', small: '6 × 10 = 60, then 60 − 6 = 54.' }
          ]
        }
      }
    ],
    generate: function () {
      const used = {};
      const out = [];
      function add(a, b) {
        const key = a + 'x' + b;
        const swap = b + 'x' + a;
        if (used[key] || used[swap]) return false;
        used[key] = true;
        out.push(makeTimes(a, b));
        return true;
      }
      const easy = [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [3, 5], [4, 4], [4, 5], [5, 5], [5, 6], [5, 7], [5, 8], [2, 8], [3, 6], [4, 6], [2, 10], [3, 10], [4, 10], [5, 10]];
      const big = [[6, 6], [6, 7], [6, 8], [6, 9], [7, 7], [7, 8], [7, 9], [8, 8], [8, 9], [9, 9], [6, 10], [7, 10], [8, 10], [9, 10], [7, 6], [8, 7], [9, 7], [9, 8]];
      const easyPick = NQ.util.shuffle(easy);
      for (let i = 0; i < easyPick.length && out.length < 2; i++) add(easyPick[i][0], easyPick[i][1]);
      const bigPick = NQ.util.shuffle(big);
      for (let i = 0; i < bigPick.length && out.length < 5; i++) add(bigPick[i][0], bigPick[i][1]);
      return NQ.util.shuffle(out).slice(0, 5);
    }
  });
})();
