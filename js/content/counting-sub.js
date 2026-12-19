/* Skill: counting objects to subtract (take away) */
(function () {
  'use strict';
  const NQ = window.NQ;

  NQ.content.registerChapter({
    id: 'count-sub',
    order: 2,
    topic: 'add-sub',
    title: 'Bubble Bay',
    quest: 'Pop & Count',
    skillId: 'sub-counting',
    skillName: 'Counting to subtract',
    blurb: 'Pop some bubbles, then count the ones that are left.',
    how: 'Tap “Pop” to take bubbles away. Count the bubbles that are left.',
    icon: 'bubble',
    color: '#2BA8E0',
    soft: '#DDF4FF',
    deep: '#1476A8',
    game: 'takeaway',
    object: 'bubble',
    teach: [
      {
        title: 'Taking away means subtract',
        text: 'Start with all the bubbles. Popping some takes them away. Subtract to find how many are left.',
        tip: '7 bubbles. Pop 3. 4 bubbles are left.',
        visual: { type: 'countSub', a: 7, b: 3, kind: 'bubble' }
      },
      {
        title: 'Count the ones that are left',
        text: 'The popped bubbles are gone. Count only the bubbles that are still floating.',
        tip: '6 − 2 = 4. Count the floating bubbles: 4.',
        visual: { type: 'countSub', a: 6, b: 2, kind: 'bubble' }
      },
      {
        title: 'Check by counting back',
        text: 'You can also start at the first number and count back. The number you land on is the answer.',
        tip: '9 − 4 = 5. Start at 9 and count back 4: 8, 7, 6, 5.',
        visual: { type: 'countSub', a: 9, b: 4, kind: 'bubble' }
      }
    ],
    generate: function () {
      const pairs = NQ.util.shuffle([[7, 3], [6, 2], [8, 4], [9, 3], [5, 2], [10, 4], [8, 2], [9, 5]]).slice(0, 5);
      return pairs.map(function (p) {
        const a = p[0];
        const b = p[1];
        const ans = a - b;
        return {
          kind: 'count-sub',
          a: a,
          b: b,
          answer: ans,
          choices: NQ.util.numChoices(ans, { min: 0, max: 10, extras: [a - b + 1, a + b >= 10 ? b : a - b - 1] }),
          prompt: a + ' − ' + b + ' = ?',
          hint: 'Pop ' + b + ' bubbles. Then count the bubbles that are still floating.',
          explain: a + ' − ' + b + ' = ' + ans + '. Start with ' + a + ' bubbles. Take away ' + b + '. Count the ones left: ' + ans + '.'
        };
      });
    }
  });
})();
