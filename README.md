# Number Quest

A phone-first math adventure for ages 6 to 10. Kids help Pip the Fox light the Number Star by finishing short addition and subtraction quests. Each quest teaches a skill with picture helpers first, then plays a five-question mini-game with friendly feedback, stars, coins and badges.

**Play now:** https://zac-afk1.github.io/number-quest/

No ads. No accounts. No internet needed while playing. Progress stays on the phone.

## What is inside

- **Nine quests in one trail**, from counting to add up to carrying and borrowing with two-digit column sums.
- **One skill per quest.** Each chapter teaches with picture slides before it tests, and a helper button is always there during play.
- **Friendly mistakes.** A wrong tap shows the right answer and why, then lets the child try again. There is no timer and no game over.
- **Stars and coins.** 3 stars for 5 of 5 first-try answers, 2 stars for 3–4, and 1 star for finishing. Every quest can be replayed to improve the star score.
- **Badges and Pip looks.** Ten badges and four unlockable Pip looks (Explorer, Sunny, Wizard, Star).
- **Up to four kid profiles** on one phone, each with its own progress, coins, badges and look.
- **Grown-up view** behind a simple gate (6 × 7 = ?). It shows per-skill progress and first-try accuracy, lets a parent open one chapter or all chapters for practice, and can reset a child's progress.
- **Sound made in code.** Music and sound effects are generated with the Web Audio API. A mute button is on every screen.
- **Works offline.** A service worker (`sw.js`) caches the app after the first visit on HTTPS or localhost. On GitHub Pages it is installed as a standalone web app.
- **All art is drawn in code** using inline SVG and CSS. There are no image files, audio files, fonts, libraries or build tools.

## Quests

| # | Chapter | Skill | Mini-game |
|---|---------|-------|-----------|
| 1 | Apple Grove | Counting to add | Count & Combine |
| 2 | Bubble Bay | Counting to subtract | Pop & Count |
| 3 | Number Line Trail | Using a number line | Hop Along |
| 4 | Ten Tree | Making ten | Make Ten Pairs |
| 5 | Fact Family Farm | Fact families | Family Houses |
| 6 | Balloon Hill | Adding and subtracting within 10 | Balloon Pop |
| 7 | Cloud Castle | Making ten to add and subtract within 20 | Bridge Through 10 |
| 8 | Tens Town | Tens and ones within 100, no regrouping | Build the Number |
| 9 | Carry Canyon | Carrying and borrowing in column sums | Column Quest |

## Run it locally

The app is plain HTML, CSS and JavaScript. Any static web server works:

```bash
python3 -m http.server 3000 --bind 0.0.0.0
```

Then open http://localhost:3000/.

There is no build step. Open `index.html` directly if you like, but the service worker and offline mode need `http://localhost` or HTTPS.

## Phone tests

Playwright checks the app at phone size (390 × 844 and 320 × 568). The tests cover the first run, profile saves, the grown-up gate and unlocks, the full nine-quest journey, two children on one phone, sound, offline reloading, no external requests, and every question generator.

```bash
npm install
npx playwright install chromium
npm run start          # in one terminal
npm run test:phone     # in another terminal
```

The tests open the app at the root of `NQ_BASE_URL`, so the default local server (`http://127.0.0.1:3000`) is the simplest way to run them. The published site lives under `/number-quest/`; to smoke-test it, point a same-origin check at `https://zac-afk1.github.io/number-quest/` in a phone-size browser.

`node_modules` is only needed for the tests. The game itself has no dependencies.

## Project layout

```
index.html              single page and script order
css/                    base, world/map, lesson and mini-game styles
js/core/                small helpers and the inline-SVG art library
js/audio.js             code-generated music and sound effects
js/content/             one file per skill chapter, plus the course registry
js/visuals.js           shared picture helpers (number line, ten frame, fact house, column sum)
js/games/               one file per mini-game, plus the game registry
js/rewards.js           badges and Pip looks
js/profiles.js          kid profiles and localStorage saves
js/ui.js                bottom sheet, toast, confetti, bottom nav
js/quest-map.js         quest trail and start sheet
js/lesson.js            teach-then-play engine, feedback and reward screen
js/treasure.js          Pip's looks and badges screen
js/parent.js            grown-up gate, progress and practice unlocks
js/start.js             welcome screen and profile picker/creator
js/app.js               screen routing and global buttons
sw.js                   offline cache
manifest.webmanifest    standalone app metadata
tests/helpers.js        shared test helpers and browser-error check
tests/phone.spec.js     phone tests: first run, grown-up view, first quest, full journey
tests/phone-more.spec.js  more phone tests: two children, sound, offline, small phone, generators
```

All scripts share one global `NQ` namespace and load as classic scripts, so the app also works in simple WebViews and HTML readers.

## Adding new math later

Addition and subtraction live in the `add-sub` topic. Multiplication, division, fractions and long division can be added as new topics and chapters without changing the map or lesson engine:

1. Add a chapter file under `js/content/` that calls `NQ.content.registerChapter({...})` with a `teach` slide list and a `generate()` function that returns five questions. Copy an existing file as a template.
2. Add a mini-game file under `js/games/` that calls `NQ.games.register(id, { mount(stage, ctx) })`, and point the chapter's `game` field at it.
3. Add the new script tags to `index.html` in the same order and add the files to the `sw.js` cache list.
4. Add a topic if the chapter belongs to a new area of math.

The map, star rules, badges, profiles, parent view and offline cache pick up new chapters automatically.

## Privacy

Number Quest does not send any data anywhere. Profiles, progress, coins, badges and settings are stored only in the browser's `localStorage` on the device. There are no analytics, ads, trackers or accounts. The only network request is the first load of the app itself.
