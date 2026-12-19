// @ts-check
/* Number Quest - phone-size headless Chromium tests. Helpers live in tests/helpers.js. */
const { test, expect, CHAPTERS, TITLES, CHOICE_KINDS, snapshot, createProfile, passGate, passGateAndUnlockAll, openQuest, doTeach, noOverflow, answerChoice, columnTap, playCurrentQuestion, playQuest, mapStats } = require('./helpers');

test('two children share one phone: separate saves, switching, per-skill stats and reset', async ({ page, errors }) => {
  await createProfile(page, 'Mia', 'rosy');
  await passGateAndUnlockAll(page);

  /* Mia earns 3 stars on Apple Grove with a quick practice run. */
  let reward = await playQuest(page, 'count-add', { mode: 'practice', helpers: false });
  expect(reward.stars).toBe(3);
  expect(reward.coinsEarned).toBe(20);
  await page.locator('[data-action="reward-map"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);

  /* Add a second player from the player chip. */
  await page.locator('#screen-map [data-action="open-players"]').click();
  const players = page.locator('.modal-backdrop[data-modal="players"]');
  await expect(players).toBeVisible();
  await expect(players.locator('.player-row')).toHaveCount(1);
  await expect(players.locator('.player-row.is-current')).toContainText('Mia');
  await expect(players.locator('.player-row.is-current')).toContainText('3 stars');
  await players.locator('[data-action="add-player"]').click();
  await expect(page.locator('.modal-backdrop[data-modal="create-profile"]')).toBeVisible();
  await page.locator('#profile-name').fill('Leo');
  await page.locator('[data-action="pick-avatar"][data-avatar="sky"]').click();
  await page.locator('#player-form button[type="submit"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .player-chip')).toContainText('Leo');
  await expect(page.locator('#screen-map .quest-card[aria-disabled="true"]')).toHaveCount(CHAPTERS.length - 1);
  const leo = await mapStats(page);
  expect(leo.stars).toBe(0);
  expect(leo.coins).toBe(0);
  expect(leo.completed).toBe(0);

  /* Switch back to Mia: her stars and unlocked chapter are still there. */
  await page.locator('#screen-map [data-action="open-players"]').click();
  await expect(players.locator('.player-row')).toHaveCount(2);
  await expect(players).toContainText('Leo');
  await players.locator('[data-action="switch-player"]', { hasText: 'Mia' }).click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .player-chip')).toContainText('Mia');
  /* Mia's own all-chapter switch from earlier is still on, so every quest is open for her. */
  await expect(page.locator('#screen-map .quest-card[aria-disabled="true"]')).toHaveCount(0);
  await expect(page.locator('#screen-map .quest-card[data-chapter="count-sub"]')).not.toHaveAttribute('aria-disabled', 'true');
  const mia = await mapStats(page);
  expect(mia.stars).toBe(3);
  expect(mia.coins).toBe(20);

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('number-quest-v1')));
  expect(saved.profiles.map((p) => p.name)).toEqual(['Mia', 'Leo']);
  expect(saved.activeId).toBe(saved.profiles[0].id);

  /* Grown-up view: Mia has skill stats, Leo does not. */
  await page.locator('#screen-map [data-nav="parent"]').click();
  await passGate(page);
  await expect(page.locator('#screen-parent .child-tab')).toHaveCount(2);
  const miaTab = page.locator('#screen-parent .child-tab', { hasText: 'Mia' });
  const leoTab = page.locator('#screen-parent .child-tab', { hasText: 'Leo' });
  await expect(miaTab).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.summary-grid .summary-card').nth(0)).toContainText('1/' + CHAPTERS.length);
  await expect(page.locator('.summary-grid .summary-card').nth(1)).toContainText('3/' + CHAPTERS.length * 3);
  await expect(page.locator('.summary-grid .summary-card').nth(2)).toContainText('20');
  await expect(page.locator('.summary-grid .summary-card').nth(3)).toContainText('100%');
  const miaSkill = page.locator('[data-testid="skill-count-add"]');
  await miaSkill.scrollIntoViewIfNeeded();
  await expect(miaSkill).toContainText('100%');
  await expect(miaSkill).toContainText('5 of 5 first tries');
  await expect(miaSkill).toContainText('1 play');
  await expect(page.locator('[data-testid="skill-count-sub"]')).toContainText('Not started yet');

  /* Select Leo in the parent view and unlock a chapter for him only. */
  await leoTab.click();
  await expect(leoTab).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.summary-grid .summary-card').nth(0)).toContainText('0/' + CHAPTERS.length);
  await expect(page.locator('[data-testid="skill-count-add"]')).toContainText('Not started yet');
  const leoRow = page.locator('#screen-parent [data-access-row="within-20"]');
  await leoRow.scrollIntoViewIfNeeded();
  await leoRow.locator('[data-action="parent-unlock"]').click();
  await expect(leoRow).toContainText('Open for practice');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('number-quest-v1')));
  const leoStored = stored.profiles.find((p) => p.name === 'Leo');
  const miaStored = stored.profiles.find((p) => p.name === 'Mia');
  expect(leoStored.parentUnlocked).toEqual(['within-20']);
  expect(miaStored.parentUnlocked).toEqual([]);
  expect(leoStored.progress).toEqual({});
  expect(miaStored.progress['count-add'].stars).toBe(3);

  /* Reset Mia's progress: Cancel keeps it, Confirm clears only Mia. */
  await miaTab.click();
  const resetBtn = page.locator('#screen-parent [data-action="parent-reset"]');
  await resetBtn.scrollIntoViewIfNeeded();
  await resetBtn.click();
  let confirm = page.locator('.modal-backdrop[data-modal="reset-confirm"]');
  await expect(confirm).toBeVisible();
  await confirm.locator('[data-modal-close]').last().click();
  await expect(confirm).toHaveCount(0);
  await expect(page.locator('.summary-grid .summary-card').nth(0)).toContainText('1/' + CHAPTERS.length);

  await resetBtn.click();
  confirm = page.locator('.modal-backdrop[data-modal="reset-confirm"]');
  await confirm.locator('[data-action="confirm-reset"]').click();
  await expect(confirm).toHaveCount(0);
  await expect(page.locator('.summary-grid .summary-card').nth(0)).toContainText('0/' + CHAPTERS.length);
  await expect(page.locator('.summary-grid .summary-card').nth(1)).toContainText('0/' + CHAPTERS.length * 3);
  await expect(page.locator('.summary-grid .summary-card').nth(2)).toContainText('0');
  await expect(page.locator('.summary-grid .summary-card').nth(3)).toContainText('\u2014');
  await expect(page.locator('[data-testid="skill-count-add"]')).toContainText('Not started yet');

  /* Map for Mia is back to one open quest; Leo's practice unlock is untouched. */
  await page.locator('#screen-parent [data-nav="map"]').click();
  await expect(page.locator('#screen-map .player-chip')).toContainText('Mia');
  await expect(page.locator('#screen-map .quest-card[aria-disabled="true"]')).toHaveCount(CHAPTERS.length - 1);
  const fitParent = await noOverflow(page, '#screen-parent');
  expect(fitParent.ok, JSON.stringify(fitParent)).toBe(true);

  await page.locator('#screen-map [data-action="open-players"]').click();
  await page.locator('.modal-backdrop[data-modal="players"] [data-action="switch-player"]', { hasText: 'Leo' }).click();
  await expect(page.locator('#screen-map .player-chip')).toContainText('Leo');
  await expect(page.locator('#screen-map .quest-card[aria-disabled="true"]')).toHaveCount(CHAPTERS.length - 2);
  await expect(page.locator('#screen-map .quest-card[data-chapter="within-20"]')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#screen-map .quest-card[data-chapter="within-20"] .quest-state')).toHaveText('Practice');
  expect(errors).toEqual([]);
});

/* ===================================================================== */
/* 6. Sound toggle, offline, no external requests, small phone layout      */
/* ===================================================================== */
test('sound toggle works, the app makes no external requests, and it reloads offline', async ({ page, context, errors }) => {
  test.setTimeout(120000);
  const origin = new URL(process.env.NQ_BASE_URL || 'http://127.0.0.1:3000').origin;
  const external = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.protocol.startsWith('http') && u.origin !== origin) external.push(r.url());
  });

  await createProfile(page, 'Mia');

  /* Mute / unmute. */
  const mute = page.locator('#screen-map [data-mute-toggle]').first();
  await expect(mute).toHaveAttribute('aria-label', 'Mute sound');
  await expect(mute).toHaveAttribute('aria-pressed', 'false');
  await mute.click();
  await expect(mute).toHaveAttribute('aria-label', 'Turn sound on');
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.toast')).toContainText('Sound is off');
  await mute.click();
  await expect(mute).toHaveAttribute('aria-label', 'Mute sound');
  await expect(mute).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.toast')).toContainText('Sound is on!');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('number-quest-v1')).muted)).toBe(false);

  /* Mute again and reload: the setting is saved. */
  await mute.click();
  await page.reload();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map [data-mute-toggle]').first()).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#screen-map [data-mute-toggle]').first().click();

  /* Offline: the service worker caches the app after the first load. */
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  const controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
  expect(controlled, 'service worker should control the page after reload').toBe(true);
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .player-chip')).toContainText('Mia');
  await expect(page.locator('#screen-map .quest-card')).toHaveCount(CHAPTERS.length);
  /* Start a lesson offline: cached scripts still work. */
  await openQuest(page, 'count-add', 'teach');
  await expect(page.locator('[data-testid="teach-slide"]')).toContainText('Adding means putting together');
  await context.setOffline(false);

  expect(external, 'only same-origin requests are allowed').toEqual([]);
  expect(errors).toEqual([]);
});

test('small phone (320 x 568): map, quest sheet, teach slides and the column game fit the screen', async ({ page, errors }) => {
  test.setTimeout(120000);
  await createProfile(page, 'Mia');
  await page.setViewportSize({ width: 320, height: 568 });
  await page.waitForTimeout(150);
  let fit = await noOverflow(page, '#screen-map');
  expect(fit.ok, 'map ' + JSON.stringify(fit)).toBe(true);

  /* All controls in the header stay on screen. */
  const headerOffscreen = await page.evaluate(() => {
    const vw = window.innerWidth;
    return Array.from(document.querySelectorAll('#screen-map .world-header button, #screen-map .world-header .stat-pill'))
      .filter((el) => { const r = el.getBoundingClientRect(); return r.left < -1 || r.right > vw + 1; })
      .map((el) => el.className + ':' + Math.round(el.getBoundingClientRect().right));
  });
  expect(headerOffscreen).toEqual([]);

  /* Unlock all chapters and open Carry Canyon straight into practice. */
  await page.locator('#screen-map [data-nav="parent"]').click();
  await passGate(page);
  await page.locator('#screen-parent [data-action="toggle-all"]').click();
  fit = await noOverflow(page, '#screen-parent');
  expect(fit.ok, 'parent ' + JSON.stringify(fit)).toBe(true);
  await page.locator('#screen-parent [data-nav="map"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);

  await openQuest(page, 'regrouping', 'practice');
  fit = await noOverflow(page, '#screen-lesson');
  expect(fit.ok, 'column game ' + JSON.stringify(fit)).toBe(true);
  const keypadFit = await page.evaluate(() => {
    const vw = window.innerWidth;
    const keys = Array.from(document.querySelectorAll('.column-keypad .key-btn'));
    const col = document.querySelector('.colsum').getBoundingClientRect();
    const guide = document.querySelector('.column-guide').getBoundingClientRect();
    return {
      count: keys.length,
      keyOut: keys.filter((k) => { const r = k.getBoundingClientRect(); return r.left < -1 || r.right > vw + 1; }).length,
      col: { left: Math.round(col.left), right: Math.round(col.right) },
      guide: { left: Math.round(guide.left), right: Math.round(guide.right) },
      vw
    };
  });
  expect(keypadFit.count).toBe(10);
  expect(keypadFit.keyOut).toBe(0);
  expect(keypadFit.col.left).toBeGreaterThanOrEqual(0);
  expect(keypadFit.col.right).toBeLessThanOrEqual(keypadFit.vw);
  expect(keypadFit.guide.left).toBeGreaterThanOrEqual(0);
  expect(keypadFit.guide.right).toBeLessThanOrEqual(keypadFit.vw);

  /* The first column question is usable at this size. */
  const snap = await snapshot(page);
  await columnTap(page, snap.answer % 10);
  await columnTap(page, Math.floor(snap.answer / 10));
  await expect(page.locator('[data-testid="feedback-correct"]')).toBeVisible();
  fit = await noOverflow(page, '#screen-lesson');
  expect(fit.ok, 'column feedback ' + JSON.stringify(fit)).toBe(true);
  await page.locator('[data-testid="feedback-correct"] [data-action="next"]').click();

  /* Reward screen fits too. */
  for (let i = 1; i < snap.total; i++) {
    const s = await snapshot(page);
    await playCurrentQuestion(page, s, { helpers: false });
    await page.locator('[data-testid="feedback-correct"] [data-action="next"]').click();
  }
  await expect(page.locator('[data-testid="reward-screen"]')).toBeVisible();
  fit = await noOverflow(page, '#screen-lesson');
  expect(fit.ok, 'reward ' + JSON.stringify(fit)).toBe(true);
  await page.locator('[data-action="reward-map"]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-action="reward-map"]')).toBeInViewport();
  expect(errors).toEqual([]);
});

/* ===================================================================== */
/* 7. Question generators: many rounds, all chapters                      */
/* ===================================================================== */
test('question generators produce valid, in-scope questions on every run', async ({ page }) => {
  await page.goto('/');
  const problems = await page.evaluate(() => {
    const out = [];
    function check(cond, msg) { if (!cond) out.push(msg); }
    function evalFact(fact) {
      const m = String(fact).match(/^(\d+) ([+\u2212]) (\d+) = (\d+)$/);
      if (!m) return null;
      return Number(m[4]) === (m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]));
    }
    const chapters = NQ.content.listChapters();
    check(chapters.length >= 18, 'expected at least 18 chapters, got ' + chapters.length);
    /* The three fraction chapters are the last three, in journey order, with their real titles. */
    const lastThree = chapters.slice(-3);
    check(lastThree.map((c) => c.id).join(',') === 'fraction-halves,fraction-parts,fraction-compare',
      'unexpected trailing chapters: ' + lastThree.map((c) => c.id).join(','));
    check(lastThree.map((c) => c.title).join(',') === 'Pizza Piazza,Choco Creek,Fraction Ferry',
      'unexpected trailing titles: ' + lastThree.map((c) => c.title).join(','));
    chapters.forEach((ch) => {
      check(Array.isArray(ch.teach) && ch.teach.length >= 3, ch.id + ': needs at least 3 teach slides');
      check(!!NQ.games.get(ch.game), ch.id + ': game is not registered: ' + ch.game);
      ch.teach.forEach((slide, si) => {
        check(!!slide.title && !!slide.text && !!slide.visual, ch.id + ': teach slide ' + si + ' is incomplete');
      });
      for (let round = 0; round < 150; round++) {
        let qs;
        try { qs = ch.generate(); } catch (e) { out.push(ch.id + ': generate threw ' + e.message); break; }
        check(Array.isArray(qs) && qs.length === 5, ch.id + ': expected 5 questions, got ' + (qs && qs.length));
        if (!Array.isArray(qs)) break;
        const seen = new Set();
        qs.forEach((q, qi) => {
          const tag = ch.id + '#' + round + '.' + qi + ' [' + q.prompt + ']';
          check(!!q.kind && !!q.prompt && !!q.explain && !!q.hint, tag + ': missing text fields');
          /* Fact-family questions share one prompt by design; each shows a different house. */
          if (ch.id !== 'fact-families') check(!seen.has(q.prompt), tag + ': duplicate prompt in one quest');
          seen.add(q.prompt);
          const a = q.a, b = q.b, op = q.op;
          if (ch.id === 'count-add') {
            check(q.answer === a + b && a >= 2 && b >= 2 && q.answer <= 10, tag + ': bad count-add');
          } else if (ch.id === 'count-sub') {
            check(q.answer === a - b && q.answer >= 1 && a <= 10 && b >= 2, tag + ': bad count-sub');
          } else if (ch.id === 'number-line') {
            check(q.answer === (op === '+' ? a + b : a - b), tag + ': bad arithmetic');
            check(q.answer >= 0 && q.answer <= 20, tag + ': out of 0..20 range');
            check(q.start === a && q.delta === (op === '+' ? b : -b), tag + ': bad start or delta');
          } else if (ch.id === 'make-ten') {
            check(a >= 1 && a <= 9 && q.answer === 10 - a, tag + ': bad make-ten');
          } else if (ch.id === 'fact-families') {
            check(q.p1 !== q.p2 && q.whole === q.p1 + q.p2 && q.whole <= 10, tag + ': bad family numbers');
            check(new Set(q.facts).size === 4, tag + ': family facts should be 4 different facts');
            check(q.shown.length === 3 && !q.shown.includes(q.answer), tag + ': hidden fact is shown or wrong');
            check(q.facts.includes(q.answer), tag + ': answer not in the family');
            check(evalFact(q.answer) === true, tag + ': correct fact is false');
            check(q.choices.length === 4 && q.choices.includes(q.answer), tag + ': choices must include the answer');
            q.choices.filter((c) => c !== q.answer).forEach((c) => check(evalFact(c) === false, tag + ': wrong choice is true: ' + c));
            check(q.choices.every((c) => q.facts.includes(c) || evalFact(c) === false), tag + ': odd choice');
          } else if (ch.id === 'within-10') {
            check(q.answer === (op === '+' ? a + b : a - b), tag + ': bad arithmetic');
            check(op === '+' ? q.answer <= 10 : q.answer >= 0, tag + ': out of 0..10');
            check(q.prompt.includes(op), tag + ': prompt operator mismatch');
          } else if (ch.id === 'within-20') {
            check(q.answer === (op === '+' ? a + b : a - b), tag + ': bad arithmetic');
            check(q.answer > 0 && q.answer <= 20, tag + ': out of 0..20');
            if (op === '+') {
              check(q.answer > 10 && q.a < 10 && q.b < 10, tag + ': addition should cross ten');
              check(q.need === 10 - a && q.left === b - q.need && q.left > 0, tag + ': bad make-ten split');
            } else {
              check(q.a > 10 && q.b < 10 && q.ones === a - 10, tag + ': subtraction should cross ten');
              check(q.extra === b - q.ones && q.extra > 0 && q.rem === 10 - q.extra && q.rem === q.answer, tag + ': bad bridge-back split');
            }
          } else if (ch.id === 'within-100') {
            check(q.answer === (op === '+' ? a + b : a - b), tag + ': bad arithmetic');
            check(a >= 10 && b >= 1 && q.answer >= 0 && q.answer < 100, tag + ': out of range');
            const ta = Math.floor(a / 10), oa = a % 10, tb = Math.floor(b / 10), ob = b % 10;
            if (op === '+') {
              check(oa + ob <= 9 && ta + tb <= 9, tag + ': addition needs regrouping: ' + a + '+' + b);
              check(q.split.tRes === (ta + tb) * 10 && q.split.oRes === oa + ob, tag + ': split results wrong');
            } else {
              check(oa >= ob && ta >= tb, tag + ': subtraction needs borrowing: ' + a + '-' + b);
              check(q.split.tRes === (ta - tb) * 10 && q.split.oRes === oa - ob, tag + ': split results wrong');
            }
            check(q.split.tRes + q.split.oRes === q.answer, tag + ': split does not add to answer');
          } else if (ch.id === 'multiply-groups') {
            check(q.groups >= 2 && q.groups <= 6, tag + ': bad group count');
            check(q.answer === q.groups * q.per, tag + ': bad arithmetic');
            if (q.skip) {
              check([2, 5, 10].includes(q.per), tag + ': skip step should be 2, 5 or 10');
              check(q.prompt.indexOf('Skip count by ' + q.per + ':') === 0 && q.prompt.endsWith(', ?'), tag + ': bad skip prompt');
            } else {
              check(q.per >= 2 && q.per <= 5 && q.answer <= 25, tag + ': group total too big');
            }
          } else if (ch.id === 'multiply-tables') {
            check(a >= 2 && a <= 10 && b >= 2 && b <= 10, tag + ': factors out of range');
            check(q.answer === a * b && a * b <= 100, tag + ': bad arithmetic');
            check(q.rows === a && q.cols === b, tag + ': array shape mismatch');
          } else if (ch.id === 'multiply-tens') {
            if (q.mode === 'tens') {
              check(a >= 20 && a <= 90 && a % 10 === 0 && q.tens === a / 10, tag + ': tens number wrong');
              check(b >= 2 && b <= 6 && q.answer === a * b && q.answer <= 400, tag + ': bad tens product');
            } else if (q.mode === 'split') {
              check(a >= 21 && a <= 49 && a % 10 !== 0, tag + ': split number wrong');
              check(b >= 2 && b <= 4 && q.answer === a * b && q.answer <= 200, tag + ': bad split product');
              check(q.tensPart === Math.floor(a / 10) * 10 && q.onesPart === a % 10, tag + ': bad split parts');
              check(q.partTens === q.tensPart * b && q.partOnes === q.onesPart * b && q.partTens + q.partOnes === q.answer, tag + ': bad split work');
            } else {
              out.push(tag + ': unknown multiply-tens mode');
            }
          } else if (ch.id === 'divide-sharing') {
            check(q.total === q.groups * q.perGroup, tag + ': total should be groups times size');
            check(q.groups >= 2 && q.groups <= 5 && q.perGroup >= 2 && q.perGroup <= 5, tag + ': out of sharing range');
            check((q.mode === 'group' ? q.groups : q.perGroup) === q.answer, tag + ': wrong sharing answer');
            check(q.mode === 'share' || q.mode === 'group', tag + ': bad mode');
          } else if (ch.id === 'divide-facts') {
            check(q.product === q.a * q.b, tag + ': product should be the times fact');
            check(q.answer === q.a && q.b >= 2 && q.b <= 5 && q.a >= 2 && q.a <= 6, tag + ': bad division fact');
            check(q.product % q.b === 0, tag + ': division fact is not exact');
          } else if (ch.id === 'divide-long') {
            check(q.b >= 2 && q.b <= 5, tag + ': divisor out of range');
            check(q.a === q.b * q.answer + q.remainder, tag + ': dividend should match the answer');
            check(q.remainder >= 0 && q.remainder < q.b, tag + ': bad remainder');
            check(q.a >= 10 && q.a <= 99, tag + ': dividend should be 2-digit');
            check(Array.isArray(q.steps) && q.steps.length >= 3, tag + ': bad steps');
            check(q.steps.filter((s) => s.type === 'ask').length === String(q.answer).length, tag + ': one digit per quotient place');
            check(q.steps.every((s) => s.prompt && s.helper), tag + ': step text missing');
            check(q.work.length >= 2 && q.steps[q.steps.length - 1].rows === q.work.length, tag + ': work rows do not match');
          } else if (ch.id === 'regrouping') {
            check(a >= 10 && a < 100 && b >= 10 && b < 100, tag + ': not 2-digit');
            check(q.answer === (op === '+' ? a + b : a - b), tag + ': bad arithmetic');
            check(q.steps.length === 2 && q.steps[0].place === 'ones' && q.steps[1].place === 'tens', tag + ': bad steps');
            check(q.steps[0].answerDigit === q.answer % 10, tag + ': ones digit wrong');
            check(q.steps[1].answerDigit === Math.floor(q.answer / 10), tag + ': tens digit wrong');
            check(q.steps.every((s) => s.prompt && s.helper), tag + ': step text missing');
            if (op === '+') {
              check(q.carry === true && q.borrow === false, tag + ': add must carry');
              check((a % 10) + (b % 10) >= 10, tag + ': ones do not carry');
              check(Math.floor(q.answer / 10) <= 9, tag + ': answer is 3 digits');
            } else {
              check(q.op === '\u2212' && q.borrow === true && q.carry === false, tag + ': subtract must borrow');
              check((a % 10) < (b % 10), tag + ': ones do not need a borrow');
              check(q.answer >= 10, tag + ': difference should stay 2-digit');
            }
          } else {
            /* A newer chapter added by another piece: only check the shared fields. */
            check(q.answer !== undefined && q.answer !== null, tag + ': missing answer');
          }

          if (q.choices) {
            check(q.choices.length === 4, tag + ': expected 4 choices');
            check(new Set(q.choices.map(String)).size === 4, tag + ': choices are not unique');
            check(q.choices.map(String).includes(String(q.answer)), tag + ': choices do not include the answer');
            q.choices.forEach((c) => check(c !== null && c !== undefined && c !== '', tag + ': empty choice'));
          }
        });
      }
    });
    return out.slice(0, 25);
  });
  expect(problems).toEqual([]);
});
