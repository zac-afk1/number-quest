/* Number Quest - player profiles and automatic browser saves (localStorage only). */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const STORAGE_KEY = 'number-quest-v1';
  const MAX_PROFILES = 4;
  const AVATAR_IDS = ['sunny', 'minty', 'rosy', 'sky', 'sprout', 'cocoa'];
  let db = null;

  function emptyDB() {
    return { version: 1, activeId: null, muted: false, profiles: [] };
  }

  function num(v, fallback) {
    v = Number(v);
    return isFinite(v) && v >= 0 ? v : (fallback || 0);
  }

  function normalizeFlashcardOp(o) {
    o = (o && typeof o === 'object') ? o : {};
    return {
      bestTimed: Math.floor(num(o.bestTimed, 0)),
      bestTimedStreak: Math.floor(num(o.bestTimedStreak, 0)),
      timedPlays: Math.floor(num(o.timedPlays, 0)),
      practiceCards: Math.floor(num(o.practiceCards, 0)),
      practiceSessions: Math.floor(num(o.practiceSessions, 0))
    };
  }
  function normalizeFlashcards(f) {
    f = (f && typeof f === 'object') ? f : {};
    return {
      multiplication: normalizeFlashcardOp(f.multiplication),
      division: normalizeFlashcardOp(f.division)
    };
  }

  function normalizeProfile(p) {
    const out = {
      id: String(p.id || NQ.util.uid('p')),
      name: String(p.name || 'Player').trim().slice(0, 12) || 'Player',
      avatar: AVATAR_IDS.indexOf(p.avatar) !== -1 ? p.avatar : 'sunny',
      look: 'explorer',
      coins: num(p.coins, 0),
      progress: {},
      badges: Array.isArray(p.badges) ? p.badges.filter(function (b) { return typeof b === 'string'; }) : [],
      unlockedAll: !!p.unlockedAll,
      parentUnlocked: Array.isArray(p.parentUnlocked) ? p.parentUnlocked.filter(function (x) { return typeof x === 'string'; }) : [],
      shopOwned: Array.isArray(p.shopOwned) ? p.shopOwned.filter(function (x) { return typeof x === 'string'; }) : [],
      mapBackdrop: (typeof p.mapBackdrop === 'string') ? p.mapBackdrop : null,
      gearOwned: Array.isArray(p.gearOwned) ? p.gearOwned.filter(function (x) { return typeof x === 'string'; }) : [],
      gearEquipped: (p.gearEquipped && typeof p.gearEquipped === 'object') ? p.gearEquipped : {},
      unlockables: Array.isArray(p.unlockables) ? p.unlockables.filter(function (x) { return typeof x === 'string'; }) : [],
      flashcards: normalizeFlashcards(p.flashcards),
      title: (typeof p.title === 'string') ? p.title : null,
      createdAt: p.createdAt || Date.now()
    };
    /* Validate look against star looks and shop looks if available. */
    const lookIds = NQ.rewards.looks.map(function (l) { return l.id; });
    if (lookIds.indexOf(p.look) !== -1) out.look = p.look;
    if (NQ.shop && NQ.shop.getLook && NQ.shop.getLook(p.look)) out.look = p.look;
    /* keep gear equipped clean: only owned items */
    if (p.progress && typeof p.progress === 'object') {
      Object.keys(p.progress).forEach(function (id) {
        const r = p.progress[id] || {};
        out.progress[id] = {
          stars: NQ.util.clamp(Math.floor(num(r.stars, 0)), 0, 3),
          plays: Math.floor(num(r.plays, 0)),
          firstTryTotal: Math.floor(num(r.firstTryTotal, 0)),
          questionTotal: Math.floor(num(r.questionTotal, 0)),
          wrongTotal: Math.floor(num(r.wrongTotal, 0)),
          bestFirstTry: NQ.util.clamp(Math.floor(num(r.bestFirstTry, 0)), 0, 5),
          lastPlayed: r.lastPlayed || null
        };
      });
    }
    return out;
  }

  function load() {
    if (db) return db;
    db = emptyDB();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          db.muted = !!parsed.muted;
          db.profiles = Array.isArray(parsed.profiles) ? parsed.profiles.slice(0, MAX_PROFILES).map(normalizeProfile) : [];
          db.activeId = parsed.activeId || null;
          if (!db.profiles.some(function (p) { return p.id === db.activeId; })) db.activeId = null;
        }
      }
    } catch (e) {
      db = emptyDB();
    }
    return db;
  }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      return false;
    }
  }

  function chapters() {
    return NQ.content.listChapters();
  }

  const profiles = (NQ.profiles = { STORAGE_KEY: STORAGE_KEY, MAX_PROFILES: MAX_PROFILES });

  profiles.load = load;

  profiles.all = function () {
    return load().profiles.slice();
  };

  profiles.get = function (id) {
    return load().profiles.find(function (p) { return p.id === id; }) || null;
  };

  profiles.getActive = function () {
    const d = load();
    return d.profiles.find(function (p) { return p.id === d.activeId; }) || null;
  };

  profiles.setActive = function (id) {
    const d = load();
    if (!d.profiles.some(function (p) { return p.id === id; })) return false;
    d.activeId = id;
    persist();
    return true;
  };

  profiles.createProfile = function (name, avatar) {
    const d = load();
    if (d.profiles.length >= MAX_PROFILES) return null;
    const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 12);
    if (!clean) return null;
    const p = normalizeProfile({
      id: NQ.util.uid('p'),
      name: clean,
      avatar: avatar,
      look: 'explorer',
      coins: 0,
      createdAt: Date.now()
    });
    d.profiles.push(p);
    d.activeId = p.id;
    persist();
    return p;
  };

  profiles.isMuted = function () { return !!load().muted; };

  profiles.setMuted = function (value) {
    load().muted = !!value;
    persist();
  };

  profiles.totalStars = function (p) {
    if (!p) return 0;
    return chapters().reduce(function (sum, c) {
      return sum + (((p.progress || {})[c.id] || {}).stars || 0);
    }, 0);
  };

  profiles.completedCount = function (p) {
    if (!p) return 0;
    return chapters().filter(function (c) {
      return (((p.progress || {})[c.id] || {}).stars || 0) >= 1;
    }).length;
  };

  profiles.progressFor = function (p, chapterId) {
    return ((p && p.progress && p.progress[chapterId]) || null);
  };

  profiles.bestStars = function (p, chapterId) {
    return ((p && p.progress && p.progress[chapterId] && p.progress[chapterId].stars) || 0);
  };

  /* An earned chapter is quest 1, or any chapter whose previous quest is finished. */
  profiles.isUnlockedByProgress = function (p, chapterId) {
    if (!p) return false;
    const list = chapters();
    const i = list.findIndex(function (c) { return c.id === chapterId; });
    if (i < 0) return false;
    if (i === 0) return true;
    return profiles.bestStars(p, list[i - 1].id) >= 1;
  };

  profiles.isParentOpen = function (p, chapterId) {
    if (!p) return false;
    return !!p.unlockedAll || (p.parentUnlocked || []).indexOf(chapterId) !== -1;
  };

  profiles.isUnlocked = function (p, chapterId) {
    return profiles.isUnlockedByProgress(p, chapterId) || profiles.isParentOpen(p, chapterId);
  };

  profiles.recordQuest = function (chapterId, result) {
    const p = profiles.getActive();
    const chapter = NQ.content.getChapter(chapterId);
    if (!p || !chapter) return null;
    const beforeStars = profiles.totalStars(p);
    const prev = (p.progress && p.progress[chapterId]) || {
      stars: 0, plays: 0, firstTryTotal: 0, questionTotal: 0, wrongTotal: 0, bestFirstTry: 0, lastPlayed: null
    };
    const firstClear = (prev.stars || 0) < 1;
    const stars = NQ.util.clamp(Number(result.stars) || 1, 1, 3);
    const firstTry = NQ.util.clamp(Number(result.firstTry) || 0, 0, result.total);
    const wrong = Math.max(0, Number(result.wrong) || 0);
    const coinsEarned = firstTry * 2 + (result.total - firstTry) + (firstClear ? 10 : 0);
    p.progress[chapterId] = {
      stars: Math.max(prev.stars || 0, stars),
      plays: (prev.plays || 0) + 1,
      firstTryTotal: (prev.firstTryTotal || 0) + firstTry,
      questionTotal: (prev.questionTotal || 0) + result.total,
      wrongTotal: (prev.wrongTotal || 0) + wrong,
      bestFirstTry: Math.max(prev.bestFirstTry || 0, firstTry),
      lastPlayed: Date.now()
    };
    p.coins = (p.coins || 0) + coinsEarned;
    const evalResult = NQ.rewards.evaluate(p, {
      chapterId: chapterId,
      beforeStars: beforeStars,
      firstClear: firstClear,
      stars: stars,
      firstTry: firstTry,
      total: result.total
    });
    persist();
    return {
      coinsEarned: coinsEarned,
      firstClear: firstClear,
      previousStars: prev.stars || 0,
      bestStars: p.progress[chapterId].stars,
      newBadges: evalResult.newBadges,
      newLooks: evalResult.newLooks,
      totalStars: profiles.totalStars(p),
      completedCount: profiles.completedCount(p),
      totalChapters: chapters().length
    };
  };

  profiles.setLook = function (lookId) {
    const p = profiles.getActive();
    if (!p) return false;
    if (!NQ.rewards.lookUnlocked(lookId, profiles.totalStars(p))) return false;
    p.look = lookId;
    persist();
    return true;
  };

  profiles.setUnlockedAll = function (p, on) {
    if (!p) return;
    p.unlockedAll = !!on;
    persist();
  };

  profiles.setParentUnlock = function (p, chapterId, on) {
    if (!p) return;
    const list = Array.isArray(p.parentUnlocked) ? p.parentUnlocked : [];
    const i = list.indexOf(chapterId);
    if (on && i === -1) list.push(chapterId);
    if (!on && i !== -1) list.splice(i, 1);
    p.parentUnlocked = list;
    persist();
  };

  profiles.resetProgress = function (p) {
    if (!p) return;
    p.progress = {};
    p.coins = 0;
    p.badges = [];
    p.unlockedAll = false;
    p.parentUnlocked = [];
    p.look = 'explorer';
    p.shopOwned = [];
    p.mapBackdrop = null;
    p.gearOwned = [];
    p.gearEquipped = {};
    p.unlockables = [];
    p.title = null;
    p.flashcards = normalizeFlashcards({});
    persist();
  };

  profiles.flashcardData = function (p, opKey) {
    if (!p) return null;
    if (!p.flashcards) p.flashcards = normalizeFlashcards({});
    const key = opKey === 'division' ? 'division' : 'multiplication';
    if (!p.flashcards[key]) p.flashcards[key] = normalizeFlashcardOp({});
    return p.flashcards[key];
  };

  profiles.recordFlashcardTimed = function (opKey, score, streak) {
    const p = profiles.getActive();
    if (!p) return null;
    const d = profiles.flashcardData(p, opKey);
    const prevBest = d.bestTimed || 0;
    const isNewBest = score > prevBest;
    if (isNewBest) { d.bestTimed = score; d.bestTimedStreak = streak; }
    d.timedPlays = (d.timedPlays || 0) + 1;
    persist();
    return { best: d.bestTimed, isNewBest: isNewBest, previousBest: prevBest };
  };

  profiles.recordFlashcardPractice = function (opKey, cards, correct) {
    const p = profiles.getActive();
    if (!p) return null;
    const d = profiles.flashcardData(p, opKey);
    d.practiceSessions = (d.practiceSessions || 0) + 1;
    d.practiceCards = (d.practiceCards || 0) + (cards || 0);
    persist();
    return d;
  };

  profiles.avatarIds = function () { return AVATAR_IDS.slice(); };
  profiles.persist = persist;
})();
