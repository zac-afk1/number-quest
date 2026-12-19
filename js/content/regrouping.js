/* Skill: carrying and borrowing (regrouping) with 2-digit column addition and subtraction */
(function () {
  'use strict';
  const NQ = window.NQ;

  function makeAdd() {
    let ta, tb, oa, ob;
    do {
      ta = NQ.util.randInt(1, 7);
      tb = NQ.util.randInt(1, 8 - ta);
      oa = NQ.util.randInt(3, 9);
      ob = NQ.util.randInt(2, 9);
    } while (oa + ob < 10 || tb < 1);
    const a = ta * 10 + oa;
    const b = tb * 10 + ob;
    const onesSum = oa + ob;
    const onesDigit = onesSum % 10;
    const tensSum = ta + tb + 1;
    const answer = tensSum * 10 + onesDigit;
    return {
      kind: 'regroup',
      op: '+',
      a: a,
      b: b,
      ta: ta,
      tb: tb,
      oa: oa,
      ob: ob,
      carry: true,
      borrow: false,
      answer: answer,
      steps: [
        {
          place: 'ones',
          prompt: 'Add the ones: ' + oa + ' + ' + ob + '. Which digit goes in the ones place?',
          helper: oa + ' + ' + ob + ' = ' + onesSum + '. Write ' + onesDigit + ' in the ones. Carry 1 ten to the tens column.',
          answerDigit: onesDigit
        },
        {
          place: 'tens',
          prompt: 'Now add the tens. Do not forget the carried 1 ten!',
          helper: '1 + ' + ta + ' + ' + tb + ' = ' + tensSum + '. Write ' + tensSum + ' in the tens.',
          answerDigit: tensSum
        }
      ],
      prompt: a + ' + ' + b + ' = ?',
      hint: 'Start with the ones. ' + oa + ' + ' + ob + ' = ' + onesSum + '. Write ' + onesDigit + ' and carry 1 ten.',
      explain: a + ' + ' + b + ' = ' + answer + '. Ones: ' + oa + ' + ' + ob + ' = ' + onesSum + '. Write ' + onesDigit + ', carry 1 ten. Tens: 1 + ' + ta + ' + ' + tb + ' = ' + tensSum + '.'
    };
  }

  function makeSub() {
    let ta, tb, oa, ob;
    do {
      ta = NQ.util.randInt(3, 9);
      tb = NQ.util.randInt(1, ta - 2);
      oa = NQ.util.randInt(0, 7);
      ob = NQ.util.randInt(oa + 1, 9);
    } while (oa === ob || tb < 1);
    const a = ta * 10 + oa;
    const b = tb * 10 + ob;
    const onesAs = oa + 10;
    const onesDigit = onesAs - ob;
    const tensDigit = (ta - 1) - tb;
    const answer = tensDigit * 10 + onesDigit;
    return {
      kind: 'regroup',
      op: '−',
      a: a,
      b: b,
      ta: ta,
      tb: tb,
      oa: oa,
      ob: ob,
      carry: false,
      borrow: true,
      answer: answer,
      steps: [
        {
          place: 'ones',
          prompt: 'Subtract the ones: ' + oa + ' − ' + ob + '. You need to borrow. Which digit goes in the ones place?',
          helper: 'Borrow 1 ten. ' + oa + ' becomes ' + onesAs + ' and ' + ta + ' tens becomes ' + (ta - 1) + ' tens. ' + onesAs + ' − ' + ob + ' = ' + onesDigit + '. Write ' + onesDigit + '.',
          answerDigit: onesDigit
        },
        {
          place: 'tens',
          prompt: 'Now subtract the tens. Use the ' + (ta - 1) + ' left after borrowing.',
          helper: (ta - 1) + ' − ' + tb + ' = ' + tensDigit + '. Write ' + tensDigit + ' in the tens.',
          answerDigit: tensDigit
        }
      ],
      prompt: a + ' − ' + b + ' = ?',
      hint: 'Start with the ones. ' + oa + ' − ' + ob + ' needs a borrow. ' + oa + ' becomes ' + onesAs + '. Now ' + onesAs + ' − ' + ob + ' = ' + onesDigit + '.',
      explain: a + ' − ' + b + ' = ' + answer + '. Ones: borrow 1 ten, so ' + onesAs + ' − ' + ob + ' = ' + onesDigit + '. Tens: ' + (ta - 1) + ' − ' + tb + ' = ' + tensDigit + '.'
    };
  }

  NQ.content.registerChapter({
    id: 'regrouping',
    order: 9,
    topic: 'add-sub',
    title: 'Carry Canyon',
    quest: 'Column Quest',
    skillId: 'regrouping',
    skillName: 'Carrying and borrowing',
    blurb: 'Solve big 2-digit problems column by column. Carry a ten or borrow a ten when you need it.',
    how: 'Start with the ones. Tap the digit for each column. Tap “Show me how” for help.',
    icon: 'bridge',
    color: '#7A5AE0',
    soft: '#E9E3FF',
    deep: '#4E34A8',
    game: 'column',
    object: 'star',
    teach: [
      {
        title: 'Line up the columns',
        text: 'Write one number above the other. Line up the tens and the ones. Always start with the ones column on the right.',
        tip: 'We will add 47 + 28. Start with 7 + 8 in the ones column.',
        visual: { type: 'column', a: 47, b: 28, op: '+', active: 'ones', marks: 'none', onesValue: '', tensValue: '' }
      },
      {
        title: 'Carry a ten',
        text: 'Add the ones: 7 + 8 = 15. That is 1 ten and 5 ones. Write 5 in the ones. Carry the 1 ten to the top of the tens column.',
        tip: '7 + 8 = 15. Write 5, carry 1 ten.',
        visual: { type: 'column', a: 47, b: 28, op: '+', active: 'ones', marks: 'carry', onesValue: '5', tensValue: '' }
      },
      {
        title: 'Add the tens with the carry',
        text: 'Now add the tens. Remember the carried ten: 1 + 4 + 2 = 7. Write 7 in the tens. So 47 + 28 = 75.',
        tip: '1 + 4 + 2 = 7. 47 + 28 = 75.',
        visual: { type: 'column', a: 47, b: 28, op: '+', active: 'tens', marks: 'carry', onesValue: '5', tensValue: '7' }
      },
      {
        title: 'Borrow a ten',
        text: 'For 52 − 27, start with the ones. 2 − 7 cannot be done yet. Borrow 1 ten from the 5 tens. The 5 becomes 4, and 2 becomes 12. Now 12 − 7 = 5, and 4 − 2 = 2.',
        tip: '52 − 27 = 25.',
        visual: { type: 'column', a: 52, b: 27, op: '−', active: 'ones', marks: 'borrow', onesValue: '5', tensValue: '2' }
      }
    ],
    generate: function () {
      const used = {};
      function pick(make) {
        let q = make();
        let guard = 0;
        while (used[q.prompt] && guard++ < 60) q = make();
        used[q.prompt] = true;
        return q;
      }
      /* Three adds and two takes, never the same sum or difference twice in one quest. */
      const adds = [pick(makeAdd), pick(makeAdd), pick(makeAdd)];
      const subs = [pick(makeSub), pick(makeSub)];
      return NQ.util.shuffle(adds.concat(subs));
    }
  });
})();
