/* Skill: comparing fractions and adding fractions with the same bottom number. */
(function () {
  'use strict';
  const NQ = window.NQ;

  function partsText(n) { return n + ' part' + (n === 1 ? '' : 's'); }

  function makeCompare() {
    const d = NQ.util.pick([4, 5, 6]);
    const ns = NQ.util.shuffle([1, 2, 3, 4, 5].filter(function (x) { return x < d; })).slice(0, 2);
    const a = ns[0], b = ns[1];
    const big = Math.max(a, b), small = Math.min(a, b);
    const answer = big + '/' + d;
    /* Four fractions with the same bottom number, so the top number does the talking. */
    const others = [];
    for (let k = 1; k <= d; k++) {
      if (k !== big && k !== small) others.push(k + '/' + d);
    }
    const extra = NQ.util.shuffle(others).slice(0, 2);
    return {
      kind: 'fraction-compare',
      mode: 'compare',
      d: d,
      n1: a,
      n2: b,
      answer: answer,
      choices: NQ.util.shuffle([a + '/' + d, b + '/' + d].concat(extra)),
      prompt: 'Which fraction is bigger: ' + a + '/' + d + ' or ' + b + '/' + d + '?',
      show: '<div class="frac-vs">' + NQ.frac.frac(a, d) + '<span class="frac-vs__or">or</span>' + NQ.frac.frac(b, d) + '</div>',
      helperNote: big + '/' + d + ' is longer. ' + small + '/' + d + ' is shorter. So ' + big + '/' + d + ' is bigger than ' + small + '/' + d + '.',
      hint: 'Look at the two fractions in the question: ' + a + '/' + d + ' and ' + b + '/' + d + '. Count the parts on top: ' + big + ' parts is more than ' + partsText(small) + '.',
      explain: big + '/' + d + ' is bigger than ' + small + '/' + d + '. Both bars have ' + d + ' equal parts. ' + big + ' parts is more than ' + partsText(small) + '.'
    };
  }

  function makeAdd() {
    const d = NQ.util.pick([2, 3, 4, 5, 6]);
    let n1, n2;
    do {
      n1 = NQ.util.randInt(1, d - 1);
      n2 = NQ.util.randInt(1, d - 1);
    } while (n1 + n2 > d);
    const sum = n1 + n2;
    const answer = sum + '/' + d;
    const wrongs = [];
    wrongs.push(sum + '/' + (d + d));
    if (Math.max(n1, n2) !== sum) wrongs.push(Math.max(n1, n2) + '/' + d);
    if (Math.min(n1, n2) !== Math.max(n1, n2) && Math.min(n1, n2) !== sum) wrongs.push(Math.min(n1, n2) + '/' + d);
    if (sum + 1 <= d) wrongs.push((sum + 1) + '/' + d);
    else if (sum - 1 >= 1) wrongs.push((sum - 1) + '/' + d);
    wrongs.push(sum + '/' + (d + 1));
    const out = [answer];
    NQ.util.shuffle(wrongs).forEach(function (w) {
      if (out.length < 4 && w !== answer && out.indexOf(w) === -1) out.push(w);
    });
    let guard = 0;
    while (out.length < 4 && guard < 80) {
      guard++;
      const cand = NQ.util.randInt(1, d) + '/' + NQ.util.pick([d, d + 1, d + d]);
      if (cand !== answer && out.indexOf(cand) === -1) out.push(cand);
    }
    return {
      kind: 'fraction-compare',
      mode: 'add',
      d: d,
      n1: n1,
      n2: n2,
      answer: answer,
      choices: NQ.util.shuffle(out),
      prompt: 'What is ' + n1 + '/' + d + ' + ' + n2 + '/' + d + '?',
      show: '<div class="frac-vs frac-vs--sum">' + NQ.frac.frac(n1, d) + '<span class="frac-vs__op">+</span>' + NQ.frac.frac(n2, d) + '<span class="frac-vs__op">=</span><span class="frac-qmark">?</span></div>',
      pic: NQ.frac.pic(NQ.frac.barSVG({ parts: d, filled: n1, more: n2, tone: 'choco', label: n1 + ' colored parts and ' + n2 + ' more parts out of ' + d }), ''),
      helperNote: partsText(n1) + ' and ' + partsText(n2) + ' make ' + partsText(sum) + '. ' + n1 + '/' + d + ' + ' + n2 + '/' + d + ' = ' + sum + '/' + d + '.',
      hint: 'Count the colored parts. ' + partsText(n1) + ' plus ' + partsText(n2) + ' make ' + partsText(sum) + ' out of ' + d + '.',
      explain: n1 + '/' + d + ' + ' + n2 + '/' + d + ' = ' + sum + '/' + d + '. Add the top numbers: ' + n1 + ' + ' + n2 + ' = ' + sum + '. Keep the bottom number ' + d + '.'
    };
  }

  function uniquePick(list, used, make) {
    let q = make();
    let guard = 0;
    while (used.indexOf(q.prompt) !== -1 && guard < 200) { guard++; q = make(); }
    used.push(q.prompt);
    return q;
  }

  NQ.content.registerChapter({
    id: 'fraction-compare',
    order: 18,
    topic: 'fractions',
    title: 'Fraction Ferry',
    quest: 'Compare & Add',
    skillId: 'fraction-compare',
    skillName: 'Comparing and adding fractions',
    blurb: 'See which fraction is bigger and add fractions with the same bottom number.',
    how: 'Line the two fractions up in your head. Tap the bigger fraction or the sum.',
    icon: 'compass',
    color: '#2E9CCA',
    soft: '#E3F5FC',
    deep: '#1D6E92',
    game: 'fractionCompare',
    object: 'apple',
    teach: [
      {
        title: 'Which is bigger?',
        text: 'Look at these two bars. They are the same length and both have 4 equal parts. The top bar has 1 part colored: 1/4. The bottom bar has 3 parts colored: 3/4. 3/4 is bigger than 1/4.',
        tip: 'When the bottom numbers are the same, the fraction with more parts on top is bigger. 3/4 is bigger than 1/4.',
        visual: {
          type: 'fracCompare',
          d: 4,
          a: 1,
          b: 3,
          tone: 'cheese',
          label: 'Bars lined up: one quarter and three quarters',
          caption: 'The dashed line shows where the shorter bar ends.'
        }
      },
      {
        title: 'Add with the same bottom number',
        text: 'Here is 1/4 plus 2/4. Color 1 part of the bar. Then color 2 more parts. Now 3 parts out of 4 are colored: 3/4.',
        tip: 'Add the top numbers: 1 + 2 = 3. Keep the bottom number: 3/4.',
        visual: {
          type: 'fracAdd',
          d: 4,
          n1: 1,
          n2: 2,
          tone: 'choco',
          caption: '1 part and 2 more parts make 3 parts out of 4.'
        }
      },
      {
        title: 'On a number line',
        text: 'This number line goes from 0 to 1 and is cut into quarters. 1/4 is near the left. 3/4 is farther to the right. Farther to the right means bigger.',
        tip: '3/4 is farther right than 1/4, so 3/4 is bigger.',
        visual: {
          type: 'fracNumberLine',
          d: 4,
          marks: [{ n: 1, color: '#2E9CCA' }, { n: 3, color: '#F2704B' }],
          caption: 'Both marks show quarters on the same line.'
        }
      },
      {
        title: 'Add in a glass',
        text: 'This glass is cut into 5 equal parts. 2 parts are filled: 2/5. Fill 1 more part. Now 3 of 5 equal parts are filled: 3/5.',
        tip: '2/5 + 1/5 = 3/5. Add the top numbers: 2 + 1 = 3. Keep the bottom number 5.',
        visual: {
          type: 'fracContainer',
          parts: 5,
          filled: 2,
          more: 1,
          tone: 'juice',
          show: { n: 3, d: 5, word: 'three fifths' },
          caption: '2 parts and 1 more part make 3 parts.'
        }
      }
    ],
    generate: function () {
      const used = [];
      const list = [];
      list.push(uniquePick(list, used, makeCompare));
      list.push(uniquePick(list, used, makeAdd));
      list.push(uniquePick(list, used, makeCompare));
      list.push(uniquePick(list, used, makeAdd));
      list.push(uniquePick(list, used, function () { return NQ.util.pick([makeCompare, makeAdd])(); }));
      return NQ.util.shuffle(list);
    }
  });
})();
