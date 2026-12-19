/* Mini-game: Split & Multiply. Multiply by tens, or split a two-digit number into tens and ones. */
(function () {
  'use strict';
  const NQ = window.NQ;

  NQ.games.register('multiplyTens', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      const split = q.mode === 'split';
      return NQ.multiplyChoice(stage, ctx, {
        game: 'tens',
        sub: split ? 'Split into tens and ones.' : 'Multiply the tens first.',
        helperLabel: split ? 'Show split' : 'Show tens',
        note: split ? 'Make two easier problems.' : q.tens + ' tens × ' + q.b + '.',
        helper: function () {
          if (split) return NQ.multiplyViz.split({ a: q.a, b: q.b, stage: 2 });
          return NQ.multiplyViz.tens({ tens: q.tens, groups: q.b, totals: true });
        }
      });
    }
  });
})();
