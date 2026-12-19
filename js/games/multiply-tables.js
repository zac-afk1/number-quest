/* Mini-game: Dot Array. Pick the answer for a times table fact, with an array helper. */
(function () {
  'use strict';
  const NQ = window.NQ;

  NQ.games.register('multiplyTables', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      return NQ.multiplyChoice(stage, ctx, {
        game: 'tables',
        sub: 'Picture ' + q.a + ' rows of ' + q.b + '.',
        helperLabel: 'Show array',
        note: 'Each row has ' + q.b + ' dots.',
        helper: function () {
          return NQ.multiplyViz.array({ rows: q.rows, cols: q.cols, totals: true });
        }
      });
    }
  });
})();
