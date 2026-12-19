/* Skill: halves and quarters. Cut a shape into 2 or 4 equal parts and name one part. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const LETTERS = ['A', 'B', 'C'];

  function othersFor(d, howMany) {
    const pool = [2, 3, 4, 5, 6].filter(function (p) { return p !== d; });
    return NQ.util.shuffle(pool).slice(0, howMany);
  }

  function makeCuts(d, shape) {
    const all = NQ.util.shuffle([d].concat(othersFor(d, 2)));
    const options = all.map(function (p, i) { return { value: LETTERS[i], parts: p, filled: 0 }; });
    const answer = options.find(function (o) { return o.parts === d; }).value;
    const word = d === 2 ? 'one half' : 'one quarter';
    const shapeWord = shape === 'pizza' ? 'pizza' : 'chocolate bar';
    return {
      kind: 'fraction-pick',
      mode: 'cuts',
      shape: shape,
      d: d,
      prompt: 'Which ' + shapeWord + ' is cut into ' + d + ' equal parts?',
      sub: 'All the parts must be the same size.',
      options: options,
      answer: answer,
      hint: 'Count the parts. Look for ' + d + ' parts that are all the same size.',
      explain: 'This ' + shapeWord + ' has ' + d + ' equal parts. Each part is ' + word + '. 1 of ' + d + ' equal parts is 1/' + d + '.',
      helper: { shape: shape, parts: d }
    };
  }

  function makeName(d, shape) {
    const all = NQ.util.shuffle([d].concat(othersFor(d, 2)));
    const options = all.map(function (p, i) { return { value: LETTERS[i], parts: p, filled: 1 }; });
    const answer = options.find(function (o) { return o.parts === d; }).value;
    const word = d === 2 ? 'one half' : 'one quarter';
    const shapeWord = shape === 'pizza' ? 'pizza' : 'chocolate bar';
    return {
      kind: 'fraction-pick',
      mode: 'name',
      shape: shape,
      d: d,
      prompt: 'Which ' + shapeWord + ' shows ' + word + '?',
      sub: 'Look for equal parts and 1 colored part.',
      options: options,
      answer: answer,
      hint: word + ' is 1 of ' + d + ' equal parts. Find the picture with ' + d + ' equal parts and 1 part colored.',
      explain: 'This ' + shapeWord + ' has ' + d + ' equal parts and 1 part is colored. 1 of ' + d + ' equal parts is ' + word + ': 1/' + d + '.',
      helper: { shape: shape, parts: d }
    };
  }

  NQ.content.registerChapter({
    id: 'fraction-halves',
    order: 16,
    topic: 'fractions',
    title: 'Pizza Piazza',
    quest: 'Fair Shares',
    skillId: 'fraction-halves',
    skillName: 'Halves and quarters',
    blurb: 'Cut a pizza or a chocolate bar into 2 or 4 equal parts and name one part.',
    how: 'Count the equal parts. Tap the picture that matches.',
    icon: 'heart',
    color: '#F2704B',
    soft: '#FFEDE6',
    deep: '#B8431F',
    game: 'fractionPick',
    object: 'apple',
    teach: [
      {
        title: 'Equal parts',
        text: 'Look at this pizza. It is cut into 2 equal parts. Each part is the same size. One part is one half.',
        tip: '1 of 2 equal parts is one half: 1/2.',
        visual: {
          type: 'fracPizza',
          parts: 2,
          filled: 1,
          tone: 'cheese',
          show: { n: 1, d: 2, word: 'one half' },
          caption: '2 equal parts · 1 part colored'
        }
      },
      {
        title: 'One half of a bar',
        text: 'This chocolate bar is cut into 2 equal parts. 1 part out of 2 is colored. We call it one half.',
        tip: 'One half is written 1/2. Two halves make one whole.',
        visual: {
          type: 'fracBar',
          parts: 2,
          filled: 1,
          tone: 'choco',
          show: { n: 1, d: 2, word: 'one half' },
          caption: '2 equal parts · 1 part colored'
        }
      },
      {
        title: 'Quarters',
        text: 'Now cut the pizza into 4 equal parts. Each part is smaller than a half. 1 part out of 4 is one quarter.',
        tip: 'One quarter is written 1/4. Four quarters make one whole.',
        visual: {
          type: 'fracPizza',
          parts: 4,
          filled: 1,
          tone: 'cheese',
          show: { n: 1, d: 4, word: 'one quarter' },
          caption: '4 equal parts · 1 part colored'
        }
      },
      {
        title: 'Half or quarter?',
        text: 'Look at these two bars. They are the same length. One half is bigger than one quarter. When you cut a shape into more equal parts, each part gets smaller.',
        tip: '1/2 is bigger than 1/4. Two quarters make one half.',
        visual: {
          type: 'fracCompare',
          d: 2,
          a: 1,
          d2: 4,
          b: 1,
          tone: 'choco',
          label: 'Two bars lined up: one half and one quarter',
          caption: 'The dashed line shows where the shorter part ends.'
        }
      }
    ],
    generate: function () {
      const list = [
        makeCuts(4, 'pizza'),
        makeName(2, 'bar'),
        makeName(4, 'pizza'),
        makeCuts(2, 'bar'),
        NQ.util.pick([makeCuts(2, 'pizza'), makeCuts(4, 'bar'), makeName(2, 'pizza'), makeName(4, 'bar')])
      ];
      return NQ.util.shuffle(list);
    }
  });
})();
