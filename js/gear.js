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
    'glasses': { slot: 'face', svg: '<circle cx="92" cy="90" r="13" fill="none" stroke="#2B2433" stroke-width="3.2"/><circle cx="128" cy="90" r="13" fill="none" stroke="#2B2433" stroke-width="3.2"/><path d="M105 90 L115 90" stroke="#2B2433" stroke-widtÖX§zÍ¶ã½œ…ªìrëS…ëh¢V¥­æÊ¶§NŠÞiÛazjÞiÛh¢Z.¶›­‰ØÄÃ4x/	(~'¥vË]¢ëh}û·®yØ(€€¼¼…Ù…Ñ…È™É…µ”¡•±Á•Èè…‘±…ÍÌÑ¼‰½‘äÝ¡•¸½±‘•¸™É…µ”Õ¹±½­•(€½¹ÍÐ‰…Í•Ù…Ñ…È€ô…ÉÐ¹…Ù…Ñ…Èì(€…ÉÐ¹Á…Ù…Ñ…È€ô™Õ¹Ñ¥½¸€¡­¥¹°±Ì¤ì(€€€½¹ÍÐÀ€ô€¡±½…±M•ÍÍ¥½¹MÑ½É…”€ü9D¹ÁÉ½™¥±•Ì¹•ÑÑ¥Ù” ¤€è9D¹ÁÉ½™¥±•Ì¹•ÑÑ¥Ù” ¤¤ì(€€€±•ÐŒ€ô±Ìñð€œœì(€€€¥˜€¡À€˜˜ÉÉ…ä¹¥ÍÉÉ…ä¡À¹Õ¹±½­…‰±•Ì¤€˜˜À¹Õ¹±½­…‰±•Ì¹¥¹‘•á=˜ ½±‘•¸µ™É…µ”œ¤€„ôô€´Ä¤ì(€€€€€Œ€ô€¡Œ€¬€œ…Ù…Ñ…È´µ½±‘•¸µ™É…µ”œ¤¹ÑÉ¥´ ¤ì(€€€ô(€€€É•ÑÕÉ¸‰…Í•Ù…Ñ…È¡­¥¹°Œ¤ì(€ôì((€€¼¨€´´´´´´´´´´!½½¬ÁÉ½™¥±•Ì¹±½…Ñ¼É•ÍÑ½É”€¬Í¥±•¹ÐÕ¹±½¬€´´´´´´´´´´€¨¼(€½¹ÍÐ½É¥1½…€ô9D¹ÁÉ½™¥±•Ì¹±½…ì(€9D¹ÁÉ½™¥±•Ì¹±½…€ô™Õ¹Ñ¥½¸€ ¤ì(€€€½¹ÍÐ‘ˆ€ô½É¥1½… ¤ì(€€€€¡‘ˆ¹ÁÉ½™¥±•Ìñðmt¤¹™½É… ¡™Õ¹Ñ¥½¸€¡À¤ì(€€€€€¥˜€ …ÉÉ…ä¹¥ÍÉÉ…ä¡À¹•…É=Ý¹•¤¤À¹•…É=Ý¹•€ômtì(€€€€€¥˜€ …À¹•…ÉÅÕ¥ÁÁ•ñðÑåÁ•½˜À¹•…ÉÅÕ¥ÁÁ•€„ôô€½‰©•Ðœ¤À¹•…ÉÅÕ¥ÁÁ•€ôíôì(€€€€€¥˜€ …ÉÉ…ä¹¥ÍÉÉ…ä¡À¹Õ¹±½­…‰±•Ì¤¤À¹Õ¹±½­…‰±•Ì€ômtì(€€€€€€¼¼Í¥±•¹Ð•Ù…±Õ…Ñ”(€€€€€Õ¹±½­…‰±•Ì¹™½É… ¡™Õ¹Ñ¥½¸€¡Ô¤ì(€€€€€€€¥˜€¡À¹Õ¹±½­…‰±•Ì¹¥¹‘•á=˜¡Ô¹¥¤€ôôô€´Ä€˜˜Ô¹Ñ•ÍÐ¡À¤¤ì(€€€€€€€€€À¹Õ¹±½­…‰±•Ì¹ÁÕÍ ¡Ô¹¥¤ì(€€€€€€€€€¥˜€¡Ô¹Ñ¥Ñ±”¤À¹Ñ¥Ñ±”€ôÔ¹Ñ¥Ñ±”ì(€€€€€€€ô(€€€€€ô¤ì(€€€ô¤ì(€€€É•ÑÕÉ¸‘ˆì(€ôì((€€¼¨€´´´´´´´´´´!½½¬ÁÉ½™¥±•Ì¹É•½É‘EÕ•ÍÐÑ¼‘•Ñ•Ð¹•ÜÕ¹±½­…‰±•Ì€´´´´´´´´´´€¨¼(€€¡™Õ¹Ñ¥½¸¡½½­I•½É ¤ì(€€€™Õ¹Ñ¥½¸‘½!½½¬ ¤ì(€€€€€¥˜€ …9D¹ÁÉ½™¥±•Ìñð€…9D¹ÁÉ½™¥±•Ì¹É•½É‘EÕ•ÍÐ¤ìÍ•ÑQ¥µ•½ÕÐ¡‘½!½½¬°€ÔÀ¤ìÉ•ÑÕÉ¸ìô(€€€€€½¹ÍÐ½É¥œ€ô9D¹ÁÉ½™¥±•Ì¹É•½É‘EÕ•ÍÐì(€€€€€9D¹ÁÉ½™¥±•Ì¹É•½É‘EÕ•ÍÐ€ô™Õ¹Ñ¥½¸€¡¡…ÁÑ•É%°É•ÍÕ±Ð¤ì(€€€€€€€½¹ÍÐ¥¹™¼€ô½É¥œ¡¡…ÁÑ•É%°É•ÍÕ±Ð¤ì(€€€€€€€¥˜€ …¥¹™¼¤É•ÑÕÉ¸¥¹™¼ì(€€€€€€€½¹ÍÐÀ€ô9D¹ÁÉ½™¥±•Ì¹•ÑÑ¥Ù” ¤ì(€€€€€€€½¹ÍÐ•…É%¹™¼€ô•Ù…±Õ…Ñ•U¹±½­…‰±•Ì¡À¤ì(€€€€€€€¥¹™¼¹¹•ÝU¹±½­…‰±•Ì€ô•…É%¹™¼¹¹•ÝU¹±½­…‰±•Ìì(€€€€€€€€¼¼…±Í¼Í•ÐÑ¥Ñ±”¥˜¹•Ü(€€€€€€€¥˜€¡À€˜˜À¹Ñ¥Ñ±”€˜˜€…¥¹™¼¹¹•ÝQ¥Ñ±”¤¥¹™¼¹¹•ÝQ¥Ñ±”€ôÀ¹Ñ¥Ñ±”ì(€€€€€€€É•ÑÕÉ¸¥¹™¼ì(€€€€€ôì(€€€ô(€€€‘½!½½¬ ¤ì(€ô¤ ¤ì((€€¼¨€´´´´´´´´´´AÕ‰±¥ŒA$€´´´´´´´´´´€¨¼(€9D¹•…È€ôì(€€€…•ÍÍ½É¥•Ìè…•ÍÍ½É¥•Ì¹Í±¥” ¤°(€€€Õ¹±½­…‰±•ÌèÕ¹±½­…‰±•Ì¹Í±¥” ¤°(€€€Í±½ÑÌèM1=QL¹Í±¥” ¤°(€€€…•ÍÍ½Éå	å%è…•ÍÍ½Éå	å%°(€€€Õ¹±½­…‰±•	å%èÕ¹±½­…‰±•	å%°(€€€…ÉÐèIP°(€€€½Ý¹Ìè½Ý¹Ì°(€€€‰Õäè‰Õä°(€€€•ÅÕ¥Àè•ÅÕ¥À°(€€€Õ¹•ÅÕ¥ÁM±½ÐèÕ¹•ÅÕ¥ÁM±½Ð°(€€€•ÅÕ¥ÁÁ•‘%¹M±½Ðè•ÅÕ¥ÁÁ•‘%¹M±½Ð°(€€€¡…ÍU¹±½­…‰±”è¡…ÍU¹±½­…‰±”°(€€€¡•­U¹±½­…‰±•Ìè¡•­U¹±½­…‰±•Ì°(€€€•Ù…±Õ…Ñ•U¹±½­…‰±•Ìè•Ù…±Õ…Ñ•U¹±½­…‰±•Ì°(€€€¹•áÑU¹±½¬è¹•áÑU¹±½¬°(€€€Í¡½ÁM•Ñ¥½¸èÍ¡½ÁM•Ñ¥½¸°(€€€¡…¹‘±•M¡½Á±¥¬è¡…¹‘±•M¡½Á±¥¬°(€€€ÑÉ•…ÍÕÉ•M•Ñ¥½¹ÌèÑÉ•…ÍÕÉ•M•Ñ¥½¹Ì(€ôì)ô¤ ¤ì(