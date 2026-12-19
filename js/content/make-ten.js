/* Skill: make-ten pairs (number bonds to 10) */
(function () {
  'use strict';
  const NQ = window.NQ;

  NQ.content.registerChapter({
    id: 'make-ten',
    order: 4,
    topic: 'add-sub',
    title: 'Ten Tree',
    quest: 'Make Ten Pairs',
    skillId: 'make-ten',
    skillName: 'Making ten',
    blurb: 'Find the leaves that are missing. Two numbers that make 10 are a perfect pair.',
    how: 'Count the empty spots in the ten frame. Pick the number that makes 10.',
    icon: 'leaf',
    color: '#3FAE6B',
    soft: '#DDF5E5',
    deep: '#257F48',
    game: 'maketen',
    object: 'leaf',
    teach: [
      {
        title: 'Ten is a friendly number',
        text: 'A ten frame has 10 spots. It helps us see how many are filled and how many are empty.',
        tip: '7 leaves are filled. 3 spots are empty. 7 + 3 = 10.',
        visual: { type: 'makeTen', a: 7, helper: true }
      },
      {
        title: 'Count the empty spots',
        text: 'Look at the leaves. Count the empty spots in the frame. That number is what you need to make 10.',
        tip: '6 leaves are filled. 4 spots are empty. So 6 + 4 = 10.',
        visual: { type: 'makeTen', a: 6, helper: false }
      },
      {
        title: 'Pairs that make 10',
        text: 'Some pairs are easy to remember: 1 and 9, 2 and 8, 3 and 7, 4 and 6, 5 and 5. They work in either order.',
        tip: '3 + 7 = 10, and 7 + 3 = 10 too.',
        visual: { type: 'makeTen', a: 3, helper: true }
      }
    ],
    generate: function () {
      const numbers = NQ.util.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
      return numbers.map(function (a) {
        const answer = 10 - a;
        return {
          kind: 'make-ten',
          a: a,
          answer: answer,
          choices: NQ.util.numChoices(answer, { min: 1, max: 9, extras: [a, 10 - a + 1, 10] }),
          prompt: a + ' + ? = 10',
          hint: 'Count the empty spots in the ten frame. How many more leaves make 10?',
          explain: a + ' + ' + answer + ' = 10. The frame has ' + a + ' leaves and ' + answer + ' empty spots.'
        };
      });
    }
  });
})();
