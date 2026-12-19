/* Skill: thirds and other simple parts, equal and unequal parts, and naming a fraction. */
(function () {
  'use strict';
  const NQ = window.NQ;
  const LETTERS = ['A', 'B', 'C'];

  function partsText(n) { return n + ' part' + (n === 1 ? '' : 's'); }

  function fractionChoices(n, d) {
    const answer = n + '/' + d;
    const wrongs = [];
    if (n + 1 <= d - 1) wrongs.push((n + 1) + '/' + d);
    else if (n - 1 >= 1) wrongs.push((n - 1) + '/' + d);
    if (d - n !== n && d - n >= 1) wrongs.push((d - n) + '/' + d);
    wrongs.push(n + '/' + (d + 1));
    if (d - 1 >= 2) wrongs.push(n + '/' + (d - 1));
    wrongs.push((n + 1) + '/' + (d + 1));
    const out = [answer];
    NQ.util.shuffle(wrongs).forEach(function (w) {
      if (out.length < 4 && w !== answer && out.indexOf(w) === -1) out.push(w);
    });
    let guard = 0;
    while (out.length < 4 && guard < 80) {
      guard++;
      const wn = NQ.util.randInt(1, Math.max(1, d - 1));
      const wd = NQ.util.randInt(2, d + 2);
      const cand = wn + '/' + wd;
      if (cand !== answer && out.indexOf(cand) === -1) out.push(cand);
    }
    return NQ.util.shuffle(out);
  }

  function makeName(forcedShape) {
    const d = NQ.util.pick([3, 4, 5, 6]);
    const n = NQ.util.randInt(1, d - 1);
    const shape = forcedShape || NQ.util.pick(['bar', 'cup', 'pizza']);
    const isCup = shape === 'cup';
    const shapeWord = isCup ? 'glass' : (shape === 'pizza' ? 'pizza' : 'chocolate bar');
    const prompt = isCup
      ? 'This glass has some juice. What fraction is filled?'
      : (shape === 'pizza' ? 'This pizza has some colored parts. What fraction is colored?' : 'This chocolate bar has some colored parts. What fraction is colored?');
    return {
      kind: 'fraction-name',
      mode: 'name',
      d: d,
      n: n,
      shape: shape,
      prompt: prompt,
      sub: 'Count the colored parts and all the equal parts.',
      show: '<div class="frac-pic">' + NQ.frac.shapeSVG(shape, d, n) + '</div>',
      choices: fractionChoices(n, d),
      answer: n + '/' + d,
      hint: 'Count all the equal parts for the bottom number. Count the ' + (isCup ? 'filled' : 'colored') + ' parts for the top number.',
      explain: n + ' of ' + d + ' equal parts ' + (n === 1 ? 'is' : 'are') + ' ' + (isCup ? 'filled' : 'colored') + ' in this ' + shapeWord + '. That is ' + n + '/' + d + '. The top number is ' + n + '. The bottom number is ' + d + '.',
      helper: { parts: d, filled: n, shape: 'bar' }
    };
  }

  function makeEqual() {
    const d = NQ.util.pick([3, 4]);
    const widths = [0.62];
    for (let i = 1; i < d; i++) widths.push(0.38 / (d - 1));
    const equalFirst = NQ.util.pick([true, false]);
    const equalOpt = { value: 'A', shape: 'bar', parts: d, filled: 0 };
    const unevenOpt = { value: 'B', shape: 'bar', parts: d, filled: 0, widths: widths };
    const options = equalFirst ? [equalOpt, unevenOpt] : [unevenOpt, equalOpt];
    const answer = options.find(function (o) { return !o.widths; }).value;
    return {
      kind: 'fraction-name',
      mode: 'equal',
      d: d,
      options: options,
      answer: answer,
      prompt: 'Which bar has equal parts?',
      sub: 'Equal parts are all the same size.',
      hint: 'Look for parts that are all the same size. One bar has a big part and small parts.',
      explain: 'Bar ' + answer + ' has ' + d + ' equal parts. The other bar has parts of different sizes, so it is not cut into equal parts.',
      helper: { parts: d, filled: 0, shape: 'bar' }
    };
  }

  function makeTop() {
    const d = NQ.util.pick([3, 4, 5, 6, 8]);
    const n = NQ.util.randInt(1, d - 1);
    return {
      kind: 'fraction-name',
      mode: 'top',
      d: d,
      n: n,
      prompt: 'Which fraction means ' + n + ' of ' + d + ' equal pieces?',
      sub: 'Top number: pieces we count. Bottom number: equal pieces in all.',
      choices: fractionChoices(n, d),
      answer: n + '/' + d,
      hint: 'The top number is ' + n + '. The bottom number is ' + d + '.',
      explain: n + ' of ' + d + ' equal pieces is ' + n + '/' + d + '. The top number ' + n + ' counts the pieces. The bottom number ' + d + ' tells how many equal pieces in all.',
      helper: { parts: d, filled: n, shape: 'bar' }
    };
  }

  function makePickPic() {
    const d = NQ.util.pick([3, 4, 5, 6]);
    const n = NQ.util.randInt(1, d - 1);
    const cands = [];
    if (n - 1 >= 1) cands.push({ parts: d, filled: n - 1 });
    if (n + 1 <= d - 1) cands.push({ parts: d, filled: n + 1 });
    const d2 = d + 1 <= 6 ? d + 1 : d - 1;
    cands.push({ parts: d2, filled: Math.min(n, d2 - 1) });
    const picks = NQ.util.shuffle(cands).slice(0, 2);
    const all = NQ.util.shuffle([{ parts: d, filled: n }].concat(picks));
    const options = all.map(function (o, i) { return { value: LETTERS[i], shape: 'bar', parts: o.parts, filled: o.filled }; });
    const answer = options.find(function (o) { return o.parts === d && o.filled === n; }).value;
    return {
      kind: 'fraction-name',
      mode: 'pickpic',
      d: d,
      n: n,
      options: options,
      answer: answer,
      prompt: 'Which bar shows ' + n + '/' + d + '?',
      sub: n + '/' + d + ' means ' + n + ' of ' + d + ' equal parts.',
      hint: 'Find the bar with ' + d + ' equal parts and ' + partsText(n) + ' colored.',
      explain: n + '/' + d + ' means ' + n + ' of ' + d + ' equal parts. Bar ' + answer + ' has ' + d + ' equal parts and ' + n + (n === 1 ? ' is' : ' are') + ' colored.',
      helper: { parts: d, filled: n, shape: 'bar' }
    };
  }

  NQ.content.registerChapter({
    id: 'fraction-parts',
    order: 17,
    topic: 'fractions',
    title: 'Choco Creek',
    quest: 'Name the Part',
    skillId: 'fraction-parts',
    skillName: 'Thirds, other parts and naming fractions',
    blurb: 'See that fractions need equal parts, and name a fraction from the picture.',
    how: 'Look at the picture. Count the colored parts and all the equal parts. Tap the fraction that matches.',
    icon: 'bulb',
    color: '#9B5DE5',
    soft: '#F1E7FF',
    deep: '#5F2D9E',
    game: 'fractionName',
    object: 'apple',
    teach: [
      {
        title: 'Parts must be equal',
        text: 'Fractions use equal parts. The top bar is cut into 3 equal parts. The bottom bar is not equal: it has one big part and two small parts. We cannot name a fraction with unequal parts.',
        tip: 'Equal parts are all the same size.',
        visual: {
          type: 'fracUnequal',
          d: 3,
          tone: 'choco',
          caption: 'Fractions only work when every part is equal.'
        }
      },
      {
        title: 'Thirds',
        text: 'This bar is cut into 3 equal parts. 1 part out of 3 is colored. That is one third.',
        tip: 'One third is written 1/3. Three thirds make one whole.',
        visual: {
          type: 'fracBar',
          parts: 3,
          filled: 1,
          tone: 'choco',
          show: { n: 1, d: 3, word: 'one third' },
          caption: '3 equal parts · 1 part colored'
        }
      },
      {
        title: 'More simple parts',
        text: 'This bar is cut into 6 equal parts. 2 parts out of 6 are colored. That is two sixths. The parts are smaller because there are more of them.',
        tip: '2/6 is 2 of 6 equal parts.',
        visual: {
          type: 'fracBar',
          parts: 6,
          filled: 2,
          tone: 'berry',
          show: { n: 2, d: 6, word: 'two sixths' },
          caption: '6 equal parts · 2 parts colored'
        }
      },
      {
        title: 'Name a fraction',
        text: '3 of the 4 pieces are colored. We write this as 3/4. The top number, 3, tells how many parts we have. The bottom number, 4, tells how many equal parts in all.',
        tip: '3/4 is 3 of 4 equal parts. Top number: parts we count. Bottom number: equal parts in all.',
        visual: {
          type: 'fracBar',
          parts: 4,
          filled: 3,
          tone: 'berry',
          numbered: true,
          show: { n: 3, d: 4, word: 'three quarters' },
          caption: '3 of 4 pieces are colored.'
        }
      },
      {
        title: 'A filled glass',
        text: 'This glass is cut into 5 equal parts. 2 parts are filled with juice. That is 2/5: 2 of 5 equal parts.',
        tip: '2/5 is 2 of 5 equal parts. The top number is 2. The bottom number is 5.',
        visual: {
          type: 'fracContainer',
          parts: 5,
          filled: 2,
          tone: 'juice',
          show: { n: 2, d: 5, word: 'two fifths' },
          caption: '5 equal parts · 2 parts filled'
        }
      }
    ],
    generate: function () {
      const first = makeName();
      let second = makeName();
      let guard = 0;
      while (second.prompt === first.prompt && guard < 30) { guard++; second = makeName(); }
      if (second.prompt === first.prompt) {
        const shape = first.shape === 'cup' ? 'pizza' : 'cup';
        second = makeName(shape);
      }
      return NQ.util.shuffle([makeEqual(), first, makeTop(), makePickPic(), second]);
    }
  });
})();
