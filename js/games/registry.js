/* Number Quest - mini-game registry. Each game teaches a skill, then lets the child practice it. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const registry = {};

  NQ.games = {
    register: function (id, game) {
      registry[id] = game;
    },
    get: function (id) {
      return registry[id] || null;
    },
    ids: function () {
      return Object.keys(registry);
    }
  };
})();
