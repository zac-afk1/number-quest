/* Skill: division facts and the link to multiplication (fact families of × and ÷) */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeFact() {
    const b = NQ.util.randInt(2, 5);
    const a = NQ.util.randInt(2, 6);
    const product = a * b;
    return {
      kind: 'divide-facts',
      a: a,
      b: b,
      product: product,
      answer: a,
      choices: NQ.util.numChoices(a, { min: 1, max: 12, extras: [b, a + b, Math.abs(a - b)] }),
      prompt: product + ' ÷ ' + b + ' = ?',
      hint: 'Think of the times fact: ' + b + ' × ? = ' + product + '.',
      explain: a + ' × ' + b + ' = ' + product + ', so ' + product + ' ÷ ' + b + ' = ' + a + '. Division undoes multiplication.'
    };
  }

  NQ.content.registerChapter({
    id: 'divide-facts',
    order: 14,
    topic: 'multiply-divide',
    title: 'Fact Bridge',
    quest: 'Flip the Fact',
    skillId: 'divide-facts',
    skillName: 'Division facts',
    blurb: 'Every times fact hides a division fact. If you know 4 × 5 = 20, you know 20 ÷ 5 = 4 too.',
    how: 'Read the division question. Tap “Show the times fact” to see the fact that helps. Then pick the answer.',
    icon: 'refresh',
    color: '#E08A2E',
    soft: '#FFF1D9',
    deep: '#A85E10',
    game: 'divide-facts',
    object: 'apple',
    teach: [
      {
        title: 'Groups of apples',
        text: 'Here are 4 groups of 5 apples. Together they make 20 apples. The times fact is 4 × 5 = 20.',
        tip: '4 groups of 5 make 20.',
        visual: { type: 'divideFacts', a: 4, b: 5, showDivision: false }
      },
      {
        title: 'Turn the fact around',
        text: 'The same 20 apples can be shared into groups of 5. How many groups? 4. So 20 ÷ 5 = 4. The times fact and the division fact use the same three numbers: 4, 5 and 20.',
        tip: '4 × 5 = 20 and 20 ÷ 5 = 4.',
        visual: { type: 'divideFacts', a: 4, b: 5 }
      },
      {
        title: 'Division undoes multiplication',
        text: 'If you forget a division fact, think of the times table. To find 18 ÷ 6, ask: 6 × ? = 18. The answer is 3, so 18 ÷ 6 = 3.',
        tip: '6 × 3 = 18, so 18 ÷ 6 = 3.',
        visual: { type: 'divideFacts', a: 3, b: 6 }
      }
    ],
    generate: function () {
      const used = {};
      const out = [];
      let guard = 0;
      while (out.length < 5 && guard < 300) {
        guard++;
        const q = makeFact();
        if (used[q.prompt]) continue;
        used[q.prompt] = true;
        out.push(q);
      }
      return out;
    }
  });
})();
