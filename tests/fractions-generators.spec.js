// @ts-check
/* Number Quest - fraction question generators: Pizza Piazza, Choco Creek, Fraction Ferry. */
const { test, expect } = require('./helpers');

test('fraction question generators produce valid questions on every run', async ({ page }) => {
  await page.goto('/');
  const problems = await page.evaluate(() => {
    const out = [];
    const check = (cond, msg) => { if (!cond) out.push(msg); };
    const ids = ['fraction-halves', 'fraction-parts', 'fraction-compare'];
    const chapters = NQ.content.listChapters();
    ids.forEach((id) => {
      const ch = chapters.find((c) => c.id === id);
      check(!!ch, id + ': chapter is not registered');
      if (!ch) return;
      check(ch.teach.length >= 4, id + ': needs at least 4 teach slides');
      check(!!NQ.games.get(ch.game), id + ': game not registered');
      for (let round = 0; round < 120; round++) {
        const qs = ch.generate();
        check(Array.isArray(qs) && qs.length === 5, id + ': expected 5 questions');
        const seen = new Set();
        qs.forEach((q, qi) => {
          const tag = id + '#' + round + '.' + qi + ' [' + q.prompt + ']';
          check(!!q.kind && !!q.prompt && !!q.explain && !!q.hint, tag + ': missing text');
          check(!seen.has(q.prompt), tag + ': duplicate prompt in one quest');
          seen.add(q.prompt);
          if (q.kind === 'fraction-pick') {
            check(q.options.length === 3, tag + ': needs 3 pictures');
            const vals = q.options.map((o) => o.value);
            check(new Set(vals).size === 3 && vals.includes(q.answer), tag + ': bad option values');
            const parts = q.options.map((o) => o.parts);
            check(new Set(parts).size === 3, tag + ': picture parts must differ');
            const ans = q.options.find((o) => o.value === q.answer);
            check(ans.parts === q.d && (q.d === 2 || q.d === 4), tag + ': answer is not the right cut');
            check(q.mode === 'cuts' ? ans.filled === 0 : ans.filled === 1, tag + ': answer picture fill wrong');
            check(q.helper && q.helper.parts === q.d && q.helper.shape === q.shape, tag + ': bad helper');
            check(/^Which (pizza|chocolate bar) /.test(q.prompt), tag + ': odd prompt');
          } else if (q.kind === 'fraction-name') {
            if (q.mode === 'equal') {
              check(q.options.length === 2, tag + ': equal needs 2 bars');
              const ans = q.options.find((o) => o.value === q.answer);
              check(!!ans && !ans.widths, tag + ': equal answer must be the equal bar');
              check(q.options.some((o) => o.widths), tag + ': no unequal bar');
            } else if (q.mode === 'pickpic') {
              check(q.options.length === 3, tag + ': pickpic needs 3 bars');
              const vals = q.options.map((o) => o.value);
              check(new Set(vals).size === 3 && vals.includes(q.answer), tag + ': bad values');
              const ans = q.options.find((o) => o.value === q.answer);
              check(ans.parts === q.d && ans.filled === q.n && q.n >= 1 && q.n < q.d, tag + ': pickpic answer wrong');
              check(q.options.filter((o) => o.parts === q.d && o.filled === q.n).length === 1, tag + ': two matching bars');
            } else {
              check(q.choices.length === 4, tag + ': needs 4 choices');
              check(new Set(q.choices).size === 4 && q.choices.includes(q.answer), tag + ': bad choices');
              check(q.answer === q.n + '/' + q.d && q.n >= 1 && q.n < q.d && q.d >= 3, tag + ': answer out of range');
              if (q.mode === 'name') check(!!q.show && q.show.indexOf('<svg') !== -1, tag + ': missing picture');
            }
            check(!!q.helper && q.helper.parts >= 2, tag + ': bad helper');
          } else if (q.kind === 'fraction-compare') {
            check(q.choices.length === 4, tag + ': needs 4 choices');
            check(new Set(q.choices).size === 4 && q.choices.includes(q.answer), tag + ': bad choices');
            check(!!q.show && !!q.helperNote, tag + ': missing show or helper note');
            if (q.mode === 'compare') {
              check(q.n1 !== q.n2 && q.n1 >= 1 && q.n2 >= 1 && q.n1 < q.d && q.n2 < q.d, tag + ': bad compare parts');
              const big = Math.max(q.n1, q.n2);
              check(q.answer === big + '/' + q.d, tag + ': answer is not the bigger fraction');
              check(q.choices.every((c) => c.endsWith('/' + q.d)), tag + ': choices should share the bottom number');
              check(q.prompt === 'Which fraction is bigger: ' + q.n1 + '/' + q.d + ' or ' + q.n2 + '/' + q.d + '?', tag + ': prompt mismatch');
            } else {
              check(q.mode === 'add' && q.n1 >= 1 && q.n2 >= 1 && q.n1 + q.n2 <= q.d, tag + ': sum over one whole');
              check(q.answer === (q.n1 + q.n2) + '/' + q.d, tag + ': bad sum');
              check(!!q.pic && q.pic.indexOf('<svg') !== -1, tag + ': missing sum picture');
            }
          } else {
            check(false, tag + ': unexpected kind ' + q.kind);
          }
        });
      }
    });
    return out;
  });
  expect(problems, problems.slice(0, 12).join('\n')).toEqual([]);
});
