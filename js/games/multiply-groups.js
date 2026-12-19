/* Mini-game: Groups & Skip. Pick the total for equal groups or a skip-counting pattern. */
(function () {
  'use strict';
  const NQ = window.NQ;

  NQ.games.register('multiplyGroups', {
    mount: function (stage, ctx) {
      const q = ctx.question;
      return NQ.multiplyChoice(stage, ctx, {
        game: 'groups',
        sub: q.skip ? 'Add the same number each time.' : 'Equal groups. How many in all?',
        helperLabel: 'Show groups',
        note: q.skip ? 'Count in steps of ' + q.per + '.' : q.groups + ' groups of ' + q.per + '.',
        helper: function () {
          if (q.skip) return NQ.multiplyViz.skip({ rows: [{ step: q.per, count: q.groups }] });
          return NQ.multiplyViz.groups({ groups: q.groups, per: q.per, totals: true, times: true });
        }
      });
    }
  });
})();
