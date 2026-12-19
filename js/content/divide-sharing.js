/* Skill: sharing and grouping (the first idea of division) */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeShare() {
    const groups = NQ.util.randInt(2, 5);
    const perGroup = NQ.util.randInt(2, 5);
    const total = groups * perGroup;
    return {
      kind: 'divide-sharing',
      mode: 'share',
      total: total,
      groups: groups,
      perGroup: perGroup,
      answer: perGroup,
      choices: NQ.util.numChoices(perGroup, { min: 1, max: 12, extras: [groups, total - groups, perGroup + 1] }),
      prompt: total + ' apples shared into ' + groups + ' baskets. How many in each basket?',
      hint: 'Deal the apples out one at a time. Give each basket the same number.',
      explain: total + ' ÷ ' + groups + ' = ' + perGroup + '. Each basket gets ' + perGroup + ' apples. ' + groups + ' groups of ' + perGroup + ' make ' + total + '.'
    };
  }

  function makeGroup() {
    const perGroup = NQ.util.randInt(2, 5);
    const groups = NQ.util.randInt(2, 5);
    const total = groups * perGroup;
    return {
      kind: 'divide-sharing',
      mode: 'group',
      total: total,
      groups: groups,
      perGroup: perGroup,
      answer: groups,
      choices: NQ.util.numChoices(groups, { min: 1, max: 12, extras: [perGroup, total - perGroup, groups + 1] }),
      prompt: total + ' apples. Each basket holds ' + perGroup + '. How many baskets can we fill?',
      hint: 'Count the groups of ' + perGroup + ' in ' + total + '.',
      explain: total + ' ÷ ' + perGroup + ' = ' + groups + '. We make ' + groups + ' groups of ' + perGroup + '.'
    };
  }

  NQ.content.registerChapter({
    id: 'divide-sharing',
    order: 13,
    topic: 'multiply-divide',
    title: 'Sharing Grove',
    quest: 'Deal It Out',
    skillId: 'divide-sharing',
    skillName: 'Sharing and grouping',
    blurb: 'Share apples into baskets and make equal groups. Sharing fairly is the start of division.',
    how: 'Tap “Deal it out” to hand out the apples. Then pick how many are in each basket or how many groups there are.',
    icon: 'apple',
    color: '#2FA79B',
    soft: '#DDF6F1',
    deep: '#17776E',
    game: 'divide-sharing',
    object: 'apple',
    teach: [
      {
        title: 'Share the apples fairly',
        text: 'Pip has 12 apples and 3 baskets. To share fairly, every basket must get the same number. Deal the apples out one by one: basket 1, basket 2, basket 3, then start again.',
        tip: 'Each basket gets 4 apples. Every basket is equal.',
        visual: { type: 'divideShare', groups: 3, perGroup: 4 }
      },
      {
        title: 'Make equal groups',
        text: 'You can also make groups of a fixed size. Put 4 apples in each basket. Stop when the apples run out. Now count how many baskets you filled.',
        tip: '12 apples in groups of 4 make 3 groups.',
        visual: { type: 'divideShare', groups: 3, perGroup: 4, mode: 'group' }
      },
      {
        title: 'Write it as a division',
        text: 'Division means “share into equal groups”. We write 12 ÷ 3 = 4. That means 12 apples in 3 baskets gives 4 apples in each basket. The ÷ sign says “share” or “groups of”.',
        tip: '12 ÷ 3 = 4. Say it: “twelve shared by three is four”.',
        visual: { type: 'divideShare', groups: 4, perGroup: 3 }
      }
    ],
    generate: function () {
      const used = {};
      const out = [];
      function push(make) {
        let guard = 0;
        let q = make();
        while (used[q.prompt] && guard++ < 80) q = make();
        used[q.prompt] = true;
        out.push(q);
      }
      /* Three sharing questions and two grouping questions. */
      push(makeShare);
      push(makeShare);
      push(makeGroup);
      push(makeShare);
      push(makeGroup);
      return NQ.util.shuffle(out);
    }
  });
})();
