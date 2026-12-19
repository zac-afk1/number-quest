/* Number Quest - badges and unlockable Pip looks. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const rewards = (NQ.rewards = {});

  rewards.badges = [
    { id: 'first-step', name: 'First Step', desc: 'Finish your first quest.', icon: 'footprints', test: function (p, s) { return s.completed >= 1; } },
    { id: 'three-star', name: 'Three Stars', desc: 'Earn 3 stars on one quest.', icon: 'flame', test: function (p) { return NQ.content.listChapters().some(function (c) { return ((p.progress[c.id] || {}).stars || 0) >= 3; }); } },
    { id: 'star-collector', name: 'Star Collector', desc: 'Collect 10 stars.', icon: 'star', test: function (p, s) { return s.stars >= 10; } },
    { id: 'perfect-quest', name: 'Perfect Quest', desc: 'Finish a quest with every answer right on the first try.', icon: 'crown', test: function (p, s) { return s.perfect >= 1; } },
    { id: 'ten-friend', name: 'Ten Friend', desc: 'Finish Ten Tree.', icon: 'leaf', test: function (p) { return ((p.progress['make-ten'] || {}).stars || 0) >= 1; } },
    { id: 'family-house', name: 'Family House', desc: 'Finish Fact Family Farm.', icon: 'house', test: function (p) { return ((p.progress['fact-families'] || {}).stars || 0) >= 1; } },
    { id: 'halfway', name: 'Halfway Hero', desc: 'Finish 5 quests.', icon: 'flag', test: function (p, s) { return s.completed >= 5; } },
    { id: 'coin-keeper', name: 'Coin Keeper', desc: 'Collect 50 coins.', icon: 'coins', test: function (p) { return (p.coins || 0) >= 50; } },
    { id: 'canyon-carry', name: 'Canyon Carry', desc: 'Finish Carry Canyon.', icon: 'bridge', test: function (p) { return ((p.progress['regrouping'] || {}).stars || 0) >= 1; } },
    { id: 'number-champion', name: 'Number Champion', desc: 'Finish all 9 quests.', icon: 'trophy', test: function (p, s) { return s.completed >= NQ.content.listChapters().length; } }
  ];

  rewards.looks = [
    { id: 'explorer', name: 'Explorer Pip', desc: 'Ready for every quest.', stars: 0 },
    { id: 'sunhat', name: 'Sunny Pip', desc: 'A straw hat for bright days.', stars: 6 },
    { id: 'wizard', name: 'Wizard Pip', desc: 'A magic hat for big numbers.', stars: 15 },
    { id: 'star', name: 'Star Pip', desc: 'A crown for a true number hero.', stars: 27 }
  ];

  rewards.getBadge = function (id) {
    return rewards.badges.find(function (b) { return b.id === id; }) || null;
  };

  rewards.getLook = function (id) {
    const look = rewards.looks.find(function (l) { return l.id === id; });
    if (look) return look;
    /* Extra shop looks (js/shop.js) are kept apart from the free star looks. */
    if (NQ.shop && NQ.shop.getLook) {
      const shopLook = NQ.shop.getLook(id);
      if (shopLook) return shopLook;
    }
    return rewards.looks[0];
  };

  rewards.looksUnlocked = function (totalStars) {
    return rewards.looks.filter(function (l) { return totalStars >= l.stars; });
  };

  rewards.lookUnlocked = function (lookId, totalStars) {
    const look = rewards.looks.find(function (l) { return l.id === lookId; });
    if (look) return totalStars >= look.stars;
    /* A shop look is unlocked only when this child has bought it with coins. */
    if (NQ.shop && NQ.shop.getLook && NQ.shop.getLook(lookId)) {
      const p = NQ.profiles.getActive();
      return !!(p && NQ.shop.owns(p, lookId));
    }
    return false;
  };

  rewards.evaluate = function (profile, event) {
    const chapters = NQ.content.listChapters();
    const prevStars = event && event.beforeStars != null ? event.beforeStars : 0;
    let stars = 0;
    let completed = 0;
    let perfect = 0;
    chapters.forEach(function (c) {
      const p = profile.progress[c.id];
      if (!p) return;
      stars += p.stars || 0;
      if ((p.stars || 0) >= 1) completed++;
      if ((p.bestFirstTry || 0) >= 5) perfect++;
    });
    const stats = { stars: stars, completed: completed, perfect: perfect };
    const owned = Array.isArray(profile.badges) ? profile.badges : [];
    const newBadges = [];
    rewards.badges.forEach(function (b) {
      if (owned.indexOf(b.id) === -1 && b.test(profile, stats)) {
        owned.push(b.id);
        newBadges.push(b);
      }
    });
    profile.badges = owned;
    const newLooks = rewards.looks.filter(function (l) {
      return l.stars > prevStars && l.stars <= stars;
    });
    return { newBadges: newBadges, newLooks: newLooks, stats: stats };
  };
})();
