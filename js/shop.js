/* Number Quest - Pip's coin shop: extra Pip looks and quest map backgrounds.
 * Everything here is extra to the free star looks (0, 6, 15, 27 stars).
 * Bought items are saved on the child's profile in localStorage. Nothing is sent anywhere.
 */
(function () {
  'use strict';
  const NQ = window.NQ;
  const art = NQ.art;
  const esc = NQ.util.escapeHTML;
  const STORAGE_KEY = NQ.profiles.STORAGE_KEY;

  /* ---------- Shop art (drawn in code, viewBox 220 x 230, same as Pip) ---------- */
  const SHADOW = '<ellipse cx="110" cy="217" rx="64" ry="9" fill="#23304A" opacity=".13"/>';

  const PIP_ART = {
    pirate: {
      hat: '<path d="M42 50 C60 42 80 20 110 4 C140 20 160 42 178 50 C148 58 72 58 42 50z" fill="#2F3B58"/>' +
        '<path d="M50 48 C70 42 88 26 110 14 C132 26 150 42 170 48 C140 53 80 53 50 48z" fill="#3F5178"/>' +
        '<path d="M42 50 C72 58 148 58 178 50 C148 54 72 54 42 50z" fill="#FFD34E"/>' +
        '<path d="M110 22l3.4 7 7.7 1.1-5.6 5.4 1.3 7.7L110 39.6l-6.8 3.6 1.3-7.7-5.6-5.4 7.7-1.1 3.4-7z" fill="#FFE27A"/>' +
        '<path d="M90 80 C104 72 128 70 144 78" fill="none" stroke="#2F3B58" stroke-width="3.6" stroke-linecap="round"/>' +
        '<ellipse cx="89" cy="88" rx="9.4" ry="10.4" fill="#2B2433"/>' +
        '<path d="M83 82 C86 79 92 79 95 82" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>'
    },
    chef: {
      hat: '<path d="M80 42 C62 42 54 30 62 20 C58 8 76 2 90 8 C98 2 122 4 128 12 C144 8 160 18 154 30 C164 38 156 46 140 42z" fill="#FFFFFF" stroke="#DCE4F0" stroke-width="3.4" stroke-linejoin="round"/>' +
        '<path d="M80 40 C74 34 78 26 86 26M140 40 C146 34 142 26 134 26" fill="none" stroke="#E8EDF5" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="80" y="38" width="60" height="14" rx="5" fill="#FFF3DC" stroke="#DCE4F0" stroke-width="3"/>' +
        '<circle cx="110" cy="45" r="3" fill="#FFD34E"/>'
    },
    cape: {
      cape: '<path d="M62 118 C36 146 30 188 38 222 C80 224 140 224 182 222 C190 188 184 146 158 118 Z" fill="#E0475B"/>' +
        '<path d="M62 118 C50 150 46 186 50 220 L72 221 C66 186 68 150 78 124 Z" fill="#C23449"/>' +
        '<path d="M158 118 C170 150 174 186 170 220 L148 221 C154 186 152 150 142 124 Z" fill="#C23449"/>' +
        '<circle cx="86" cy="122" r="6.5" fill="#FFD34E"/><circle cx="134" cy="122" r="6.5" fill="#FFD34E"/>',
      hat: '<path d="M110 156l4.2 8.4 9.2 1.3-6.7 6.5 1.6 9.2-8.3-4.3-8.3 4.3 1.6-9.2-6.7-6.5 9.2-1.3 4.2-8.4z" fill="#FFD34E" opacity=".95"/>'
    }
  };

  /* ---------- Shop items ---------- */
  const looks = [
    { id: 'pirate', kind: 'look', name: 'Pirate Pip', desc: 'A bold hat and an eye patch for big adventures.', price: 25 },
    { id: 'chef', kind: 'look', name: 'Chef Pip', desc: 'A tall chef hat for a number-loving cook.', price: 30 },
    { id: 'cape', kind: 'look', name: 'Cape Pip', desc: 'A red cape and a golden star for a math hero.', price: 40 }
  ];
  const backdrops = [
    { id: 'sunset', kind: 'backdrop', name: 'Sunset Map', desc: 'A warm orange sky behind the quest trail.', price: 20 },
    { id: 'night', kind: 'backdrop', name: 'Starry Map', desc: 'A deep blue night sky with twinkling stars.', price: 30 }
  ];
  const items = looks.concat(backdrops);
  const lookById = {};
  looks.forEach(function (l) { lookById[l.id] = l; });
  const backdropById = {};
  backdrops.forEach(function (b) { backdropById[b.id] = b; });

  function findItem(id) {
    return items.find(function (it) { return it.id === id; }) || null;
  }

  /* ---------- Keep shop art working everywhere art.pip / art.lookName are used ---------- */
  const origPip = art.pip;
  art.pip = function (look, cls) {
    const l = look || 'explorer';
    const extra = PIP_ART[l];
    if (!extra) return origPip(look, cls);
    let svg = origPip('explorer', cls);
    if (extra.cape) svg = svg.replace(SHADOW, SHADOW + extra.cape);
    if (extra.hat) svg = svg.replace('</svg>', extra.hat + '</svg>');
    return svg;
  };

  const origLookName = art.lookName;
  art.lookName = function (id) {
    const l = lookById[id];
    return l ? l.name : origLookName(id);
  };

  /* ---------- Save shape: keep shop fields safe on the profile ----------
   * profiles.js only keeps the four star looks and its own fields when it loads.
   * We wrap load() once and put the shop fields back from the saved JSON.
   * Extra fields on the profile object are written back by the normal save. */
  let restoredDb = null;

  function restoreShop(db) {
    if (!db || restoredDb === db) return db;
    restoredDb = db;
    let rawProfiles = [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      rawProfiles = (parsed && Array.isArray(parsed.profiles)) ? parsed.profiles : [];
    } catch (e) {
      rawProfiles = [];
    }
    (db.profiles || []).forEach(function (p) {
      const raw = rawProfiles.find(function (r) { return r && r.id === p.id; }) || {};
      const owned = Array.isArray(raw.shopOwned) ? raw.shopOwned.filter(function (id) { return !!findItem(id); }) : [];
      p.shopOwned = owned.filter(function (id, i) { return owned.indexOf(id) === i; });
      if (lookById[raw.look] && p.shopOwned.indexOf(raw.look) !== -1) p.look = raw.look;
      p.mapBackdrop = backdropById[raw.mapBackdrop] ? raw.mapBackdrop : null;
    });
    return db;
  }

  const origLoad = NQ.profiles.load;
  NQ.profiles.load = function () {
    return restoreShop(origLoad());
  };

  /* ---------- Helpers ---------- */
  function owns(p, id) {
    return !!(p && Array.isArray(p.shopOwned) && p.shopOwned.indexOf(id) !== -1);
  }

  function activeBackdrop(p) {
    return p && backdropById[p.mapBackdrop] ? p.mapBackdrop : null;
  }

  /* Save the whole profile with the normal save path. setLook() writes the db. */
  function saveProfile(p) {
    if (!p) return false;
    if (lookById[p.look] && p.shopOwned && p.shopOwned.indexOf(p.look) === -1) p.look = 'explorer';
    if (p.mapBackdrop && !backdropById[p.mapBackdrop]) p.mapBackdrop = null;
    if (NQ.profiles.getActive() === p) return NQ.profiles.setLook(p.look);
    return false;
  }

  function buy(p, id) {
    const item = findItem(id);
    if (!p || !item) return { ok: false, reason: 'missing' };
    if (!Array.isArray(p.shopOwned)) p.shopOwned = [];
    if (p.shopOwned.indexOf(id) !== -1) return { ok: true, already: true };
    const coins = Number(p.coins) || 0;
    if (coins < item.price) return { ok: false, reason: 'coins', short: item.price - coins };
    p.coins = coins - item.price;
    p.shopOwned.push(id);
    if (item.kind === 'look') p.look = id;
    else p.mapBackdrop = id;
    saveProfile(p);
    return { ok: true, item: item };
  }

  function equip(p, id) {
    const item = findItem(id);
    if (!p || !item || !owns(p, id)) return false;
    if (item.kind === 'look') {
      if (p.look === id) return true;
      const ok = NQ.profiles.setLook(id);
      if (ok) p.look = id;
      return ok;
    }
    p.mapBackdrop = (p.mapBackdrop === id) ? null : id;
    saveProfile(p);
    return true;
  }

  function stopBackdrop(p) {
    if (!p) return;
    p.mapBackdrop = null;
    saveProfile(p);
  }

  /* ---------- Shop sheet markup ---------- */
  function cardHTML(p, item) {
    const owned = owns(p, item.id);
    const equipped = item.kind === 'look' ? p.look === item.id : p.mapBackdrop === item.id;
    const coins = Number(p.coins) || 0;
    const canAfford = coins >= item.price;
    let artHTML;
    if (item.kind === 'look') {
      artHTML = '<span class="shop-card__pip" aria-hidden="true">' + art.pip(item.id) + '</span>';
    } else {
      artHTML = '<span class="shop-swatch shop-swatch--' + item.id + '" aria-hidden="true"><i></i></span>';
    }
    let action;
    if (equipped) {
      action = '<button type="button" class="btn btn--small btn--secondary shop-card__btn" disabled>' + art.icon('check') + ' ' + (item.kind === 'look' ? 'Wearing' : 'In use') + '</button>';
    } else if (owned) {
      action = '<button type="button" class="btn btn--small btn--secondary shop-card__btn" data-shop-equip="' + item.id + '">' + (item.kind === 'look' ? 'Wear it' : 'Use it') + '</button>';
    } else if (canAfford) {
      action = '<button type="button" class="btn btn--small btn--gold shop-card__btn" data-shop-buy="' + item.id + '">' + art.icon('coin') + ' Buy · ' + item.price + '</button>';
    } else {
      action = '<button type="button" class="btn btn--small btn--secondary shop-card__btn" disabled>' + art.icon('lock') + ' ' + item.price + ' coins</button>';
    }
    const status = equipped
      ? (item.kind === 'look' ? 'Pip is wearing this now.' : 'Your quest map uses this now.')
      : owned
        ? 'Bought. Tap to use it.'
        : canAfford
          ? 'Tap to buy with coins.'
          : 'You need ' + (item.price - coins) + ' more coin' + ((item.price - coins) === 1 ? '' : 's') + '.';
    return '<div class="shop-card' + (equipped ? ' is-equipped' : '') + (owned ? ' is-owned' : '') + '" data-shop-card="' + item.id + '">' +
      artHTML +
      '<strong class="shop-card__name">' + esc(item.name) + '</strong>' +
      '<small class="shop-card__desc">' + esc(item.desc) + '</small>' +
      '<span class="shop-card__status">' + esc(status) + '</span>' +
      action +
    '</div>';
  }

  function shopHTML(p) {
    const coins = Number(p.coins) || 0;
    const mapOwned = p.mapBackdrop ? owns(p, p.mapBackdrop) : false;
    return '<div class="shop">' +
      '<div class="shop-wallet">' +
        '<span class="shop-wallet__coins" aria-label="' + coins + ' coins">' + art.icon('coin') + ' <b>' + coins + '</b> <small>coin' + (coins === 1 ? '' : 's') + '</small></span>' +
        '<small class="shop-wallet__tip">Earn coins by finishing quests.</small>' +
      '</div>' +
      '<h3 class="shop-group">Pip’s new looks</h3>' +
      '<p class="shop-hint">Free looks from stars are still in Treasure. These are extra looks you buy with coins.</p>' +
      '<div class="shop-grid">' + looks.map(function (it) { return cardHTML(p, it); }).join('') + '</div>' +
      '<h3 class="shop-group">Quest map backgrounds</h3>' +
      '<p class="shop-hint">Pick a new sky for the quest trail.</p>' +
      '<div class="shop-backdrops">' +
        '<button type="button" class="shop-backdrop-opt' + (mapOwned ? '' : ' is-selected') + '" data-shop-backdrop="none" aria-pressed="' + (mapOwned ? 'false' : 'true') + '"><span class="shop-swatch shop-swatch--classic" aria-hidden="true"><i></i></span><span>Classic sky</span>' + (mapOwned ? '' : art.icon('check')) + '</button>' +
      '</div>' +
      '<div class="shop-grid">' + backdrops.map(function (it) { return cardHTML(p, it); }).join('') + '</div>' +
      (NQ.gear && NQ.gear.shopSection ? NQ.gear.shopSection(p) : '') +
      '<p class="shop-safe">' + art.icon('heart') + ' Coins and items stay on this phone.</p>' +
    '</div>';
  }

  function refreshBackground() {
    if (NQ.app && NQ.app.current && NQ.app.current() === 'map' && NQ.map && NQ.map.render) NQ.map.render();
  }

  function onClick(e) {
    const buyBtn = e.target.closest('[data-shop-buy]');
    const equipBtn = e.target.closest('[data-shop-equip]');
    const backdropBtn = e.target.closest('[data-shop-backdrop]');
    if (!buyBtn && !equipBtn && !backdropBtn) return;
    const p = NQ.profiles.getActive();
    if (!p) return;
    const host = e.target.closest('[data-shop-root]');
    if (!host) return;

    if (NQ.gear && NQ.gear.handleShopClick && NQ.gear.handleShopClick(e, p, host)) {
      host.innerHTML = shopHTML(p);
      refreshBackground();
      return;
    }
    if (buyBtn && !buyBtn.disabled) {
      const res = buy(p, buyBtn.dataset.shopBuy);
      if (res.ok) {
        NQ.audio.sfx('unlock');
        NQ.ui.toast(res.item.kind === 'look' ? 'You got ' + res.item.name + '! Pip is wearing it.' : 'You got ' + res.item.name + '! Your map uses it now.', 'success');
      } else {
        NQ.audio.sfx('wrong');
        NQ.ui.toast('Not enough coins yet. You need ' + res.short + ' more.', 'info');
      }
    } else if (equipBtn && !equipBtn.disabled) {
      NQ.audio.sfx('tap');
      equip(p, equipBtn.dataset.shopEquip);
    } else if (backdropBtn) {
      NQ.audio.sfx('tap');
      if (backdropBtn.dataset.shopBackdrop === 'none') stopBackdrop(p);
      else equip(p, backdropBtn.dataset.shopBackdrop);
    }
    host.innerHTML = shopHTML(p);
    refreshBackground();
  }

  function open() {
    const p = NQ.profiles.getActive();
    if (!p) return null;
    const wrap = NQ.ui.openModal({
      title: 'Pip’s Coin Shop',
      html: '<div data-shop-root data-testid="coin-shop">' + shopHTML(p) + '</div>',
      name: 'coin-shop',
      className: 'modal--shop',
      onMount: function (w) {
        const root = w.querySelector('[data-shop-root]');
        if (root) root.addEventListener('click', onClick);
      }
    });
    return wrap;
  }

  NQ.shop = {
    looks: looks.slice(),
    backdrops: backdrops.slice(),
    items: items.slice(),
    getLook: function (id) { return lookById[id] || null; },
    owns: owns,
    buy: buy,
    equip: equip,
    activeBackdrop: activeBackdrop,
    open: open
  };
})();
