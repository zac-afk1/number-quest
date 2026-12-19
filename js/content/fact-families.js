/* Skill: fact families (related addition and subtraction facts) */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeFacts(p1, p2) {
    const w = p1 + p2;
    return [p1 + ' + ' + p2 + ' = ' + w, p2 + ' + ' + p1 + ' = ' + w, w + ' − ' + p1 + ' = ' + p2, w + ' − ' + p2 + ' = ' + p1];
  }

  NQ.content.registerChapter({
    id: 'fact-families',
    order: 5,
    topic: 'add-sub',
    title: 'Fact Family Farm',
    quest: 'Family Houses',
    skillId: 'fact-families',
    skillName: 'Fact families',
    blurb: 'Every family house has three numbers. Use them to make two adds and two takes.',
    how: 'Look at the roof and the two rooms. Pick the fact that fits the family.',
    icon: 'house',
    color: '#8E6CE6',
    soft: '#EBE4FF',
    deep: '#5B3DB5',
    game: 'factfamily',
    object: 'apple',
    teach: [
      {
        title: 'Meet a fact family',
        text: 'The roof is the whole. The two rooms are the parts. Together they make a fact family: 3, 5, and 8.',
        tip: '3 + 5 = 8. The whole is 8, and the parts are 3 and 5.',
        visual: { type: 'factFamily', whole: 8, p1: 3, p2: 5 }
      },
      {
        title: 'Two adds and two takes',
        text: 'Switch the parts to get two adding facts. Start with the whole and take away a part to get two taking facts.',
        tip: '4 + 5 = 9, 5 + 4 = 9, 9 − 4 = 5, 9 − 5 = 4.',
        visual: { type: 'factFamily', whole: 9, p1: 4, p2: 5 }
      },
      {
        title: 'Find the missing fact',
        text: 'If one fact is hidden, use the same three numbers. Ask yourself: which fact is true for this family?',
        tip: 'The hidden fact is 7 − 5 = 2.',
        visual: { type: 'factFamily', whole: 7, p1: 2, p2: 5, hidden: 3 }
      }
    ],
    generate: function () {
      const out = [];
      let guard = 0;
      while (out.length < 5 && guard < 200) {
        guard++;
        const p1 = NQ.util.randInt(2, 4);
        const p2 = NQ.util.randInt(p1 + 1, Math.min(7, 10 - p1));
        const w = p1 + p2;
        if (out.some(function (q) { return q.p1 === p1 && q.p2 === p2; })) continue;
        const facts = makeFacts(p1, p2);
        const hidden = NQ.util.randInt(0, 3);
        const correct = facts[hidden];
        const shown = facts.filter(function (_, i) { return i !== hidden; });
        const pool = [
          p1 + ' + ' + p2 + ' = ' + (w + 1),
          p1 + ' + ' + p2 + ' = ' + (w - 1),
          w + ' − ' + p1 + ' = ' + (p2 + 1),
          w + ' − ' + p2 + ' = ' + (p1 - 1),
          w + ' + ' + p1 + ' = ' + p2,
          p1 + ' − ' + p2 + ' = ' + w,
          p1 + ' + ' + w + ' = ' + p2,
          w + ' − ' + p1 + ' = ' + (p2 - 1)
        ].filter(function (f, i, arr) { return f !== correct && arr.indexOf(f) === i; });
        const wrong = NQ.util.shuffle(pool).slice(0, 3);
        out.push({
          kind: 'fact-family',
          p1: p1,
          p2: p2,
          whole: w,
          facts: facts,
          shown: shown,
          hidden: hidden,
          answer: correct,
          choices: NQ.util.shuffle([correct].concat(wrong)),
          prompt: 'Which fact is missing from this family?',
          hint: 'Use the same three numbers: ' + p1 + ', ' + p2 + ', and ' + w + '.',
          explain: correct + ' is in this fact family. The family uses ' + p1 + ', ' + p2 + ', and ' + w + ' to make two adding facts and two taking facts.'
        });
      }
      return out;
    }
  });
})();
