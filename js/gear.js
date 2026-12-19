/* Number Quest - earnable accessories and big unlockables.
 * Accessories are bought with coins and worn in slots (hat, face, body, back, held, feet).
 * Unlockables are earned by playing and change something visible.
 * Everything stays on this phone. No network, no money.
 */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;

  /* ---------- Accessories (bought with coins) ---------- */
  const accessories = [
    { id: 'number-hat', name: 'Number Hat', desc: 'A hat with a big number on it.', slot: 'hat', price: 8 },
    { id: 'cat-ears', name: 'Cat Ears', desc: 'Soft cat ears for a clever fox.', slot: 'hat', price: 12 },
    { id: 'wizard-hat', name: 'Wizard Hat', desc: 'A tall hat for big numbers.', slot: 'hat', price: 20 },
    { id: 'star-crown', name: 'Star Crown', desc: 'A crown of little stars.', slot: 'hat', price: 35 },
    { id: 'crown-of-sums', name: 'Crown of Sums', desc: 'A golden crown for a number hero.', slot: 'hat', price: 45 },
    { id: 'glasses', name: 'Smart Glasses', desc: 'Glasses for careful counting.', slot: 'face', price: 10 },
    { id: 'superhero-mask', name: 'Hero Mask', desc: 'A mask for a math hero.', slot: 'face', price: 22 },
    { id: 'robot-face', name: 'Robot Face', desc: 'A friendly robot face plate.', slot: 'face', price: 30 },
    { id: 'party-outfit', name: 'Party Outfit', desc: 'A bright outfit for quest days.', slot: 'body', price: 15 },
    { id: 'medal-sash', name: 'Medal Sash', desc: 'A sash full of medals.', slot: 'body', price: 18 },
    { id: 'math-cape', name: 'Math Cape', desc: 'A cape that flutters when you count.', slot: 'body', price: 28 },
    { id: 'rocket-backpack', name: 'Rocket Backpack', desc: 'A tiny rocket for fast thinking.', slot: 'back', price: 40 },
    { id: 'golden-pencil', name: 'Golden Pencil', desc: 'A pencil that never runs out.', slot: 'held', price: 12 },
    { id: 'sneakers', name: 'Speed Sneakers', desc: 'Sneakers for quick number hops.', slot: 'feet', price: 16 }
  ];

  const accessoryById = {};
  accessories.forEach(function (a) { accessoryById[a.id] = a; });

  const SLOTS = ['hat', 'face', 'body', 'back', 'held', 'feet'];

  /* ---------- Big unlockables (earned) ---------- */
  const unlockables = [
    { id: 'robot-buddy', name: 'Robot Buddy', desc: 'A little robot that stands next to Pip.', test: function (p) { return NQ.profiles.completedCount(p) >= 3; } },
    { id: 'golden-frame', name: 'Golden Frame', desc: 'A shiny gold frame around your picture.', test: function (p) { return NQ.profiles.totalStars(p) >= 15; } },
    { id: 'trophy-shelf', name: 'Trophy Shelf', desc: 'A shelf that shows your best prizes.', test: function (p) { return NQ.profiles.completedCount(p) >= NQ.content.listChapters().length; } },
    { id: 'number-hero', name: 'Number Hero', desc: 'A special title for a true number hero.', title: 'Number Hero', test: function (p) { return NQ.profiles.totalStars(p) >= 27; } }
  ];

  const unlockableById = {};
  unlockables.forEach(function (u) { unlockableById[u.id] = u; });

  /* ---------- Art: small SVG pieces for each accessory ---------- */
  const ART = {
    'number-hat': { slot: 'hat', svg: '<path d="M62 52 C80 30 140 30 158 52 C130 58 90 58 62 52z" fill="#5BC8F5"/><rect x="95" y="34" width="30" height="22" rx="6" fill="#FFD34E"/><text x="110" y="50" text-anchor="middle" font-size="16" font-weight="900" fill="#2B2433">7</text>' },
    'cat-ears': { slot: 'hat', svg: '<path d="M70 58 L82 20 L98 52 Z" fill="#F79445"/><path d="M78 50 L84 28 L92 48 Z" fill="#FFD9BF"/><path d="M150 58 L138 20 L122 52 Z" fill="#F79445"/><path d="M142 50 L136 28 L128 48 Z" fill="#FFD9BF"/>' },
    'wizard-hat': { slot: 'hat', svg: '<path d="M110 6 L78 56 L142 56 Z" fill="#7C5CE6"/><path d="M78 56 L142 56 L142 62 L78 62 Z" fill="#5A3FBF"/><circle cx="110" cy="22" r="4" fill="#FFD34E"/><path d="M96 40 L100 44 L96 48" stroke="#FFE27A" stroke-width="2" fill="none"/>' },
    'star-crown': { slot: 'hat', svg: '<path d="M72 56 L82 30 L96 46 L110 22 L124 46 L138 30 L148 56 Z" fill="#FFD34E" stroke="#E0A51C" stroke-width="2.5" stroke-linejoin="round"/><circle cx="110" cy="34" r="3.5" fill="#F26B5B"/><circle cx="88" cy="40" r="2.6" fill="#5BC8F5"/><circle cx="132" cy="40" r="2.6" fill="#7C5CE6"/>' },
    'crown-of-sums': { slot: 'hat', svg: '<path d="M68 58 L78 24 L94 44 L110 18 L126 44 L142 24 L152 58 Z" fill="#FFD34E" stroke="#B8790E" stroke-width="3" stroke-linejoin="round"/><circle cx="110" cy="30" r="5" fill="#F26B5B"/><text x="110" y="54" text-anchor="middle" font-size="12" font-weight="900" fill="#B8790E">+</text>' },
    'glasses': { slot: 'face', svg: '<circle cx="92" cy="90" r="13" fill="none" stroke="#2B2433" stroke-width="3.2"/><circle cx="128" cy="90" r="13" fill="none" stroke="#2B2433" stroke-width="3.2"/><path d="M105 90 L115 90" stroke="#2B2433" stroke-width="3.2" stroke-linecap="round"/><path d="M79 90 L70 86" stroke="#2B2433" stroke-width="2.6" stroke-linecap="round"/><path d="M141 90 L150 86" stroke="#2B2433" stroke-width="2.6" stroke-linecap="round"/>' },
    'superhero-mask': { slot: 'face', svg: '<path d="M74 86 C88 74 132 74 146 86 C144 100 132 108 110 108 C88 108 76 100 74 86z" fill="#E0475B"/><ellipse cx="92" cy="92" rx="9" ry="6" fill="#fff"/><ellipse cx="128" cy="92" rx="9" ry="6" fill="#fff"/><circle cx="92" cy="92" r="3" fill="#2B2433"/><circle cx="128" cy="92" r="3" fill="#2B2433"/>' },
    'robot-face': { slot: 'face', svg: '<rect x="78" y="78" width="64" height="34" rx="8" fill="#9FB3C8" stroke="#6B7F95" stroke-width="2.5"/><rect x="88" y="88" width="12" height="8" rx="2" fill="#2B2433"/><rect x="120" y="88" width="12" height="8" rx="2" fill="#2B2433"/><path d="M96 104 L124 104" stroke="#2B2433" stroke-width="2.5" stroke-linecap="round"/><antenna x="0" y="0"/>' },
    'party-outfit': { slot: 'body', svg: '<rect x="78" y="124" width="64" height="70" rx="12" fill="#FF8FB3"/><circle cx="96" cy="140" r="4" fill="#FFD34E"/><circle cx="124" cy="140" r="4" fill="#5BC8F5"/><circle cx="110" cy="160" r="4" fill="#7C5CE6"/><path d="M88 188 L100 170 L110 184 L120 170 L132 188" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' },
    'medal-sash': { slot: 'body', svg: '<path d="M86 118 L134 118 L128 192 L92 192 Z" fill="#22B8A6" opacity=".9"/><circle cx="110" cy="148" r="11" fill="#FFD34E" stroke="#D8911A" stroke-width="2"/><path d="M110 140 L112 146 L118 146 L113 150 L115 156 L110 152 L105 156 L107 150 L102 146 L108 146 Z" fill="#D8911A"/>' },
    'math-cape': { slot: 'body', svg: '<path d="M70 118 C44 146 38 188 46 222 C88 224 132 224 174 222 C182 188 176 146 150 118 Z" fill="#7C5CE6"/><path d="M70 118 C58 150 54 186 58 220 L76 221 C70 186 72 150 82 124 Z" fill="#5A3FBF"/><path d="M150 118 C162 150 166 186 162 220 L144 221 C150 186 148 150 138 124 Z" fill="#5A3FBF"/>' },
    'rocket-backpack': { slot: 'back', svg: '<g transform="translate(168,130)"><rect x="-14" y="-10" width="28" height="40" rx="8" fill="#9FB3C8" stroke="#6B7F95" stroke-width="2"/><path d="M-14 0 L-26 12 L-14 24" fill="#E0475B"/><path d="M14 0 L26 12 L14 24" fill="#E0475B"/><circle cx="0" cy="8" r="6" fill="#5BC8F5"/><path d="M-6 30 L0 44 L6 30" fill="#FFD34E"/></g>' },
    'golden-pencil': { slot: 'held', svg: '<g transform="translate(178,168) rotate(-35)"><rect x="-4" y="-34" width="8" height="52" rx="2" fill="#FFD34E"/><polygon points="0,-42 6,-34 -6,-34" fill="#F26B5B"/><rect x="-4" y="18" width="8" height="6" fill="#D8911A"/></g>' },
    'sneakers': { slot: 'feet', svg: '<ellipse cx="84" cy="212" rx="22" ry="8" fill="#5BC8F5" stroke="#3A9FCF" stroke-width="2"/><ellipse cx="136" cy="212" rx="22" ry="8" fill="#5BC8F5" stroke="#3A9FCF" stroke-width="2"/><path d="M70 210 L78 204" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M122 210 L130 204" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' }
  };

  /* ---------- Helpers ---------- */
  function owns(p, id) {
    return !!(p && Array.isArray(p.gearOwned) && p.gearOwned.indexOf(id) !== -1);
  }

  function equippedInSlot(p, slot) {
    if (!p || !p.gearEquipped) return null;
    const id = p.gearEquipped[slot];
    return (id && owns(p, id)) ? id : null;
  }

  function save(p) {
    if (!p) return;
    if (NQ.profiles && typeof NQ.profiles.persist === 'function') NQ.profiles.persist();
  }

  function buy(p, id) {
    const item = accessoryById[id];
    if (!p || !item) return { ok: false, reason: 'missing' };
    if (!Array.isArray(p.gearOwned)) p.gearOwned = [];
    if (p.gearOwned.indexOf(id) !== -1) return { ok: true, already: true };
    const coins = Number(p.coins) || 0;
    if (coins < item.price) return { ok: false, reason: 'coins', short: item.price - coins };
    p.coins = coins - item.price;
    p.gearOwned.push(id);
    if (!p.gearEquipped || typeof p.gearEquipped !== 'object') p.gearEquipped = {};
    if (!p.gearEquipped[item.slot]) p.gearEquipped[item.slot] = id;
    save(p);
    return { ok: true, item: item };
  }

  function equip(p, id) {
    const item = accessoryById[id];
    if (!p || !item || !owns(p, id)) return false;
    if (!p.gearEquipped || typeof p.gearEquipped !== 'object') p.gearEquipped = {};
    p.gearEquipped[item.slot] = id;
    save(p);
    return true;
  }

  function unequipSlot(p, slot) {
    if (!p || !p.gearEquipped) return;
    delete p.gearEquipped[slot];
    save(p);
  }

  function hasUnlockable(p, id) {
    return !!(p && Array.isArray(p.unlockables) && p.unlockables.indexOf(id) !== -1);
  }

  function checkUnlockables(p) {
    const owned = Array.isArray(p.unlockables) ? p.unlockables : (p.unlockables = []);
    const newOnes = [];
    unlockables.forEach(function (u) {
      if (owned.indexOf(u.id) === -1 && u.test(p)) {
        owned.push(u.id);
        newOnes.push(u);
        if (u.title) p.title = u.title;
      }
    });
    p.unlockables = owned;
    if (newOnes.length) save(p);
    return newOnes;
  }

  /* Evaluate on a quest finish: called from profiles.recordQuest wrapper. */
  function evaluateUnlockables(p) {
    return { newUnlockables: checkUnlockables(p) };
  }

  /* ---------- Next unlock hint ---------- */
  function nextUnlock(p) {
    if (!p) return null;
    const coins = Number(p.coins) || 0;
    const candidates = [];

    // accessories not owned
    accessories.forEach(function (a) {
      if (owns(p, a.id)) return;
      const need = Math.max(0, a.price - coins);
      candidates.push({ name: a.name, remaining: need, type: 'coins', need: need, text: 'Buy ' + a.name + ' for ' + a.price + ' coins (' + need + ' more needed)' });
    });

    // star looks not unlocked
    if (NQ.rewards && Array.isArray(NQ.rewards.looks)) {
      const stars = NQ.profiles.totalStars(p);
      NQ.rewards.looks.forEach(function (l) {
        if (l.stars <= 0) return;
        if (stars >= l.stars) return;
        // skip if already unlocked via shop? star looks are free by stars
        candidates.push({ name: l.name, remaining: l.stars - stars, type: 'stars', text: 'Unlock ' + l.name + ' with ' + l.stars + ' stars (' + (l.stars - stars) + ' more)' });
      });
    }

    // shop looks not owned
    if (NQ.shop && Array.isArray(NQ.shop.looks)) {
      NQ.shop.looks.forEach(function (l) {
        if (owns(p, l.id) || (NQ.shop.owns && NQ.shop.owns(p, l.id))) return;
        const need = l.price - coins;
        candidates.push({ name: l.name, remaining: need < 0 ? 0 : need, type: 'coins', text: 'Buy ' + l.name + ' for ' + l.price + ' coins (' + Math.max(0, l.price - coins) + ' more needed)' });
      });
    }

    // unlockables not owned
    unlockables.forEach(function (u) {
      if (hasUnlockable(p, u.id)) return;
      // estimate remaining by stars/chapters
      let rem = 999;
      let text = 'Earn ' + u.name;
      if (u.id === 'robot-buddy') { rem = Math.max(0, 3 - NQ.profiles.completedCount(p)); text = 'Finish ' + Math.max(0, 3 - NQ.profiles.completedCount(p)) + ' more quest' + (Math.max(0, 3 - NQ.profiles.completedCount(p)) === 1 ? '' : 's') + ' to get ' + u.name; }
      if (u.id === 'golden-frame') { const s = NQ.profiles.totalStars(p); rem = Math.max(0, 15 - s); text = 'Earn ' + Math.max(0, 15 - s) + ' more star' + (Math.max(0, 15 - s) === 1 ? '' : 's') + ' to get ' + u.name; }
      if (u.id === 'trophy-shelf') { const c = NQ.profiles.completedCount(p); const total = NQ.content.listChapters().length; rem = Math.max(0, total - c); text = 'Finish all quests to get ' + u.name; }
      if (u.id === 'number-hero') { const s = NQ.profiles.totalStars(p); rem = Math.max(0, 27 - s); text = 'Earn ' + Math.max(0, 27 - s) + ' more star' + (Math.max(0, 27 - s) === 1 ? '' : 's') + ' to get ' + u.name; }
      candidates.push({ name: u.name, remaining: rem, type: 'unlock', text: text });
    });

    // badges not earned
    if (NQ.rewards && Array.isArray(NQ.rewards.badges)) {
      const ownedBadges = Array.isArray(p.badges) ? p.badges : [];
      NQ.rewards.badges.forEach(function (b) {
        if (ownedBadges.indexOf(b.id) !== -1) return;
        // only simple chapter-based hints
        candidates.push({ name: b.name, remaining: 1, type: 'badge', text: 'Earn the ' + b.name + ' badge' });
      });
    }

    if (!candidates.length) return null;
    // pick smallest remaining; tie-break by name
    candidates.sort(function (a, b) { return a.remaining - b.remaining || String(a.name).localeCompare(b.name); });
    return candidates[0];
  }

  /* ---------- Shop section (injected into shop modal) ---------- */
  function shopSection(p) {
    const coins = Number(p.coins) || 0;
    const bySlot = {};
    SLOTS.forEach(function (s) { bySlot[s] = []; });
    accessories.forEach(function (a) { bySlot[a.slot].push(a); });

    let html = '<h3 class="shop-group">Avatar gear</h3>';
    html += '<p class="shop-hint">Mix and match hats, faces, outfits and more.</p>';
    SLOTS.forEach(function (slot) {
      const list = bySlot[slot];
      if (!list.length) return;
      html += '<p class="shop-hint shop-hint--slot">' + slot.charAt(0).toUpperCase() + slot.slice(1) + '</p>';
      html += '<div class="shop-grid">';
      list.forEach(function (item) {
        const owned = owns(p, item.id);
        const equipped = equippedInSlot(p, item.slot) === item.id;
        const canAfford = coins >= item.price;
        let action;
        if (equipped) {
          action = '<button type="button" class="btn btn--small btn--secondary shop-card__btn" data-gear-unequip="' + item.slot + '">Unequip</button>';
        } else if (owned) {
          action = '<button type="button" class="btn btn--small btn--secondary shop-card__btn" data-gear-equip="' + item.id + '">Wear it</button>';
        } else if (canAfford) {
          action = '<button type="button" class="btn btn--small btn--gold shop-card__btn" data-gear-buy="' + item.id + '">' + art.icon('coin') + ' Buy · ' + item.price + '</button>';
        } else {
          action = '<button type="button" class="btn btn--small btn--secondary shop-card__btn" disabled>' + art.icon('lock') + ' ' + item.price + ' coins</button>';
        }
        const status = equipped ? 'Wearing now.' : owned ? 'Bought. Tap to wear.' : canAfford ? 'Tap to buy with coins.' : 'You need ' + (item.price - coins) + ' more coin' + ((item.price - coins) === 1 ? '' : 's') + '.';
        html += '<div class="shop-card' + (equipped ? ' is-equipped' : '') + (owned ? ' is-owned' : '') + '" data-gear-card="' + item.id + '">' +
          '<span class="shop-card__pip" aria-hidden="true">' + art.pip(p.look) + accessoryPreview(item.id) + '</span>' +
          '<strong class="shop-card__name">' + esc(item.name) + '</strong>' +
          '<small class="shop-card__desc">' + esc(item.desc) + '</small>' +
          '<span class="shop-card__status">' + esc(status) + '</span>' +
          action +
        '</div>';
      });
      html += '</div>';
    });

    const nu = nextUnlock(p);
    if (nu) html += '<p class="shop-hint" data-testid="next-unlock">Next unlock: ' + esc(nu.text) + '</p>';
    return html;
  }

  function accessoryPreview(id) {
    const a = ART[id];
    if (!a) return '';
    return '<svg class="gear-preview" viewBox="0 0 220 230" aria-hidden="true">' + a.svg + '</svg>';
  }

  function handleShopClick(e, p, host) {
    const buyBtn = e.target.closest('[data-gear-buy]');
    const equipBtn = e.target.closest('[data-gear-equip]');
    const unequipBtn = e.target.closest('[data-gear-unequip]');
    if (!buyBtn && !equipBtn && !unequipBtn) return false;
    if (buyBtn && !buyBtn.disabled) {
      const res = buy(p, buyBtn.dataset.gearBuy);
      if (res.ok) {
        NQ.audio.sfx('unlock');
        NQ.ui.toast('You got ' + res.item.name + '!', 'success');
      } else {
        NQ.audio.sfx('wrong');
        NQ.ui.toast('Not enough coins yet. You need ' + res.short + ' more.', 'info');
      }
    } else if (equipBtn && !equipBtn.disabled) {
      NQ.audio.sfx('tap');
      equip(p, equipBtn.dataset.gearEquip);
    } else if (unequipBtn) {
      NQ.audio.sfx('tap');
      unequipSlot(p, unequipBtn.dataset.gearUnequip);
    }
    return true;
  }

  /* ---------- Treasure / rewards sections ---------- */
  function treasureSections(p) {
    const coins = Number(p.coins) || 0;
    // unlockables list
    let html = '<section class="panel gear-panel" data-testid="unlockables-panel">';
    html += '<div class="section-head"><h2>Unlockables</h2><span>' + (Array.isArray(p.unlockables) ? p.unlockables.length : 0) + ' of ' + unlockables.length + ' earned</span></div>';
    html += '<div class="unlockable-grid">';
    unlockables.forEach(function (u) {
      const earned = hasUnlockable(p, u.id);
      html += '<div class="unlockable-card' + (earned ? ' is-earned' : ' is-locked') + '" data-unlockable="' + u.id + '">' +
        '<span class="unlockable-card__ico">' + art.icon(earned ? 'sparkle' : 'lock') + '</span>' +
        '<strong>' + esc(u.name) + '</strong>' +
        '<small>' + esc(u.desc) + '</small>' +
        (earned ? '<span class="badge-card__tag">' + art.icon('check') + ' Earned</span>' : '<span class="badge-card__tag">Not yet</span>') +
      '</div>';
    });
    html += '</div></section>';

    // trophy shelf
    if (hasUnlockable(p, 'trophy-shelf')) {
      html += '<section class="panel gear-panel" data-testid="trophy-shelf">';
      html += '<div class="section-head"><h2>Trophy Shelf</h2><span>Your best prizes</span></div>';
      html += '<div class="trophy-shelf">';
      const badges = Array.isArray(p.badges) ? p.badges : [];
      if (NQ.rewards && Array.isArray(NQ.rewards.badges)) {
        NQ.rewards.badges.forEach(function (b) {
          const earned = badges.indexOf(b.id) !== -1;
          html += '<span class="trophy-shelf__item' + (earned ? ' is-earned' : '') + '" title="' + esc(b.name) + '">' + art.icon(earned ? b.icon : 'lock') + '</span>';
        });
      }
      html += '</div></section>';
    }

    // robot buddy indicator
    if (hasUnlockable(p, 'robot-buddy')) {
      html += '<p class="gear-note" data-testid="robot-buddy-note">' + art.icon('sparkle') + ' Robot Buddy is standing next to Pip!</p>';
    }

    // next unlock hint
    const nu = nextUnlock(p);
    if (nu) html += '<p class="shop-hint" data-testid="next-unlock">Next unlock: ' + esc(nu.text) + '</p>';

    // golden frame / title note
    if (hasUnlockable(p, 'golden-frame')) {
      html += '<p class="gear-note" data-testid="golden-frame-note">' + art.icon('crown') + ' Your profile picture has a golden frame.</p>';
    }
    if (p.title) {
      html += '<p class="gear-note" data-testid="title-note">' + art.icon('star') + ' Title: ' + esc(p.title) + '</p>';
    }

    return html;
  }

  /* ---------- Art override: draw equipped gear on Pip ---------- */
  const ROBOT_SVG = '<g transform="translate(196,150)"><rect x="-12" y="-16" width="24" height="30" rx="6" fill="#9FB3C8" stroke="#6B7F95" stroke-width="2"/><circle cx="-4" cy="-6" r="2.6" fill="#2B2433"/><circle cx="4" cy="-6" r="2.6" fill="#2B2433"/><rect x="-6" y="2" width="12" height="3" rx="1.5" fill="#2B2433"/><path d="M0 -16 L0 -24" stroke="#6B7F95" stroke-width="2"/><circle cx="0" cy="-26" r="3" fill="#FFD34E"/></g>';

  const SHADOW = '<ellipse cx="110" cy="217" rx="64" ry="9" fill="#23304A" opacity=".13"/>';
  const SCARF = '<path d="M72 111c23 16 53 16 76 0l6 17c-28 18-61 18-88 0l6-17z" fill="#22B8A6"/>';

  function applyGear(svg, p) {
    if (!p || !p.gearEquipped) return svg;
    const eq = p.gearEquipped;
    // back: insert after shadow
    const backId = eq.back && owns(p, eq.back) ? eq.back : null;
    if (backId && ART[backId]) {
      svg = svg.replace(SHADOW, SHADOW + ART[backId].svg);
    }
    // body: insert before scarf
    const bodyId = eq.body && owns(p, eq.body) ? eq.body : null;
    if (bodyId && ART[bodyId]) {
      if (svg.indexOf(SCARF) !== -1) svg = svg.replace(SCARF, ART[bodyId].svg + SCARF);
      else svg = svg.replace('</svg>', ART[bodyId].svg + '</svg>');
    }
    // top layers: hat, face, held, feet
    let top = '';
    ['hat', 'face', 'held', 'feet'].forEach(function (slot) {
      const id = eq[slot];
      if (id && owns(p, id) && ART[id]) top += ART[id].svg;
    });
    if (top) svg = svg.replace('</svg>', top + '</svg>');
    // robot buddy
    if (Array.isArray(p.unlockables) && p.unlockables.indexOf('robot-buddy') !== -1) {
      svg = svg.replace('</svg>', ROBOT_SVG + '</svg>');
    }
    return svg;
  }

  // wrap art.pip
  const basePip = art.pip;
  art.pip = function (look, cls) {
    let svg = basePip(look, cls);
    const p = (NQ.profiles && NQ.profiles.getActive) ? NQ.profiles.getActive() : null;
    if (p && p.look === look) svg = applyGear(svg, p);
    return svg;
  };

  // avatar frame helper: add class to body when golden frame unlocked
  const baseAvatar = art.avatar;
  art.avatar = function (kind, cls) {
    const p = (NQ.profiles && NQ.profiles.getActive) ? NQ.profiles.getActive() : null;
    let c = cls || '';
    if (p && Array.isArray(p.unlockables) && p.unlockables.indexOf('golden-frame') !== -1) {
      c = (c + ' avatar--golden-frame').trim();
    }
    return baseAvatar(kind, c);
  };

  /* ---------- Hook profiles.load to restore + silent unlock ---------- */
  const origLoad = NQ.profiles.load;
  NQ.profiles.load = function () {
    const db = origLoad();
    (db.profiles || []).forEach(function (p) {
      if (!Array.isArray(p.gearOwned)) p.gearOwned = [];
      if (!p.gearEquipped || typeof p.gearEquipped !== 'object') p.gearEquipped = {};
      if (!Array.isArray(p.unlockables)) p.unlockables = [];
      // silent evaluate
      unlockables.forEach(function (u) {
        if (p.unlockables.indexOf(u.id) === -1 && u.test(p)) {
          p.unlockables.push(u.id);
          if (u.title) p.title = u.title;
        }
      });
    });
    return db;
  };

  /* ---------- Hook profiles.recordQuest to detect new unlockables ---------- */
  (function hookRecord() {
    function doHook() {
      if (!NQ.profiles || !NQ.profiles.recordQuest) { setTimeout(doHook, 50); return; }
      const orig = NQ.profiles.recordQuest;
      NQ.profiles.recordQuest = function (chapterId, result) {
        const info = orig(chapterId, result);
        if (!info) return info;
        const p = NQ.profiles.getActive();
        const gearInfo = evaluateUnlockables(p);
        info.newUnlockables = gearInfo.newUnlockables;
        // also set title if new
        if (p && p.title && !info.newTitle) info.newTitle = p.title;
        return info;
      };
    }
    doHook();
  })();

  /* ---------- Public API ---------- */
  NQ.gear = {
    accessories: accessories.slice(),
    unlockables: unlockables.slice(),
    slots: SLOTS.slice(),
    accessoryById: accessoryById,
    unlockableById: unlockableById,
    art: ART,
    owns: owns,
    buy: buy,
    equip: equip,
    unequipSlot: unequipSlot,
    equippedInSlot: equippedInSlot,
    hasUnlockable: hasUnlockable,
    checkUnlockables: checkUnlockables,
    evaluateUnlockables: evaluateUnlockables,
    nextUnlock: nextUnlock,
    shopSection: shopSection,
    handleShopClick: handleShopClick,
    treasureSections: treasureSections
  };
})();
