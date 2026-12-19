/* Skill: counting objects to add */
(function () {
  'use strict';
  const NQ = window.NQ;

  NQ.content.registerChapter({
    id: 'count-add',
    order: 1,
    topic: 'add-sub',
    title: 'Apple Grove',
    quest: 'Count & Combine',
    skillId: 'add-counting',
    skillName: 'Counting to add',
    blurb: 'Put two groups of apples together and count how many there are in all.',
    how: 'Tap the apples to count them. Then pick the answer.',
    icon: 'apple',
    color: '#F26B4E',
    soft: '#FFE5D8',
    deep: '#B84830',
    game: 'count',
    object: 'apple',
    teach: [
      {
        title: 'Adding means putting together',
        text: 'Look at the two groups of apples. Adding tells us how many apples there are in all.',
        tip: '3 apples and 2 apples make 5 apples.',
        visual: { type: 'countAdd', a: 3, b: 2, kind: 'apple' }
      },
      {
        title: 'Count on from the first group',
        text: 'Start with the first group. Then count on one apple at a time for the next group.',
        tip: 'Start at 4. Count on: 5, 6, 7. So 4 + 3 = 7.',
        visual: { type: 'countAdd', a: 4, b: 3, kind: 'apple' }
      },
      {
        title: 'Count every apple to check',
        text: 'The answer is the number of apples in both groups together. Point and count each one to be sure.',
        tip: '5 + 4 = 9. There are 9 apples in all.',
        visual: { type: 'countAdd', a: 5, b: 4, kind: 'apple' }
      }
    ],
    generate: function () {
      const pairs = NQ.util.shuffle([[3, 2], [4, 3], [5, 2], [3, 4], [2, 5], [4, 4], [6, 2], [5, 3]]).slice(0, 5);
      return pairs.map(function (p) {
        const a = p[0];
        const b = p[1];
        return {
          kind: 'count-add',
          a: a,
          b: b,
          answer: a + b,
          choices: NQ.util.numChoices(a + b, { min: 1, max: 12, extras: [Math.abs(a - b), a + b + 1] }),
          prompt: a + ' + ' + b + ' = ?',
          hint: 'Tap the apples to count them. Start with ' + a + ', then count on ' + b + ' more.',
          explain: a + ' + ' + b + ' = ' + (a + b) + '. Count all the apples: ' + a + ' and ' + b + ' more make ' + (a + b) + '.'
        };
      });
    }
  });
})();
