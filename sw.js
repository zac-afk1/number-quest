/* Number Quest - small offline cache. The game works after the first full load. */
const CACHE = 'number-quest-v7';
const ASSETS = [
  './',
  './index.html',
  './favicon.svg',
  './manifest.webmanifest',
  './css/base.css',
  './css/world.css',
  './css/lesson.css',
  './css/games.css',
  './css/division.css',
  './js/core/utils.js',
  './js/core/art.js',
  './js/audio.js',
  './js/content/registry.js',
  './js/content/topics.js',
  './js/content/counting-add.js',
  './js/content/counting-sub.js',
  './js/content/number-line.js',
  './js/content/make-ten.js',
  './js/content/fact-families.js',
  './js/content/within-10.js',
  './js/content/within-20.js',
  './js/content/within-100.js',
  './js/content/regrouping.js',
  './js/content/divide-sharing.js',
  './js/content/divide-facts.js',
  './js/content/divide-long.js',
  './js/visuals.js',
  './js/division-visuals.js',
  './js/games/registry.js',
  './js/games/count.js',
  './js/games/takeaway.js',
  './js/games/numberline.js',
  './js/games/maketen.js',
  './js/games/factfamily.js',
  './js/games/balloon.js',
  './js/games/bridge.js',
  './js/games/tens-town.js',
  './js/games/column.js',
  './js/games/divide-sharing.js',
  './js/games/divide-facts.js',
  './js/games/divide-long.js',
  './js/rewards.js',
  './js/profiles.js',
  './js/ui.js',
  './js/quest-map.js',
  './js/treasure.js',
  './js/gate.js',
  './js/parent.js',
  './js/lesson.js',
  './js/start.js',
  './js/shop.js',
  './js/report.js',
  './js/gear.js',
  './js/flashcards.js',
  './js/app.js',
  './css/shop.css',
  './css/report.css',
  './css/gear.css',
  './css/flashcards.css',
  './css/multiply.css',
  './js/content/multiply-groups.js',
  './js/content/multiply-tables.js',
  './js/content/multiply-tens.js',
  './js/games/multiply-choice.js',
  './js/games/multiply-groups.js',
  './js/games/multiply-tables.js',
  './js/games/multiply-tens.js',
  './css/fractions.css',
  './js/content/fraction-visuals.js',
  './js/content/fraction-teach.js',
  './js/content/fraction-line.js',
  './js/content/fraction-slides.js',
  './js/content/fraction-halves.js',
  './js/content/fraction-parts.js',
  './js/content/fraction-compare.js',
  './js/games/fraction-pick.js',
  './js/games/fraction-name.js',
  './js/games/fraction-compare.js',
  './css/readaloud.css',
  './js/readaloud.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* Pages: try the network, fall back to the cached app shell when offline. */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  /* Static files: cache first, then network. */
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
