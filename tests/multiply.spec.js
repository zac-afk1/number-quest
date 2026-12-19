// @ts-check
/* Number Quest - multiplication chapters: map place, lessons, helpers, friendly feedback,
   stars and coins, saves, and small-phone layout. */
const { test, expect, TOTAL, TITLES, snapshot, createProfile, passGateAndUnlockAll, openQuest, doTeach, noOverflow, playQuest, mapStats } = require('./helpers');

const MULT = ['multiply-groups', 'multiply-tables', 'multiply-tens'];

test('multiplication chapters: on the map after Carry Canyon, lessons open, helpers work, wrong answers explain, stars and coins save', async ({ page, errors }) => {
  test.setTimeout(180000);
  await createProfile(page, 'Mia');
  await passGateAndUnlockAll(page);

  /* The three new chapters come right after Carry Canyon, in order. */
  const order = await page.locator('#screen-map .quest-card').evaluateAll((els) => els.map((e) => e.dataset.chapter));
  expect(order.length).toBe(TOTAL);
  const afterCanyon = order.indexOf('regrouping');
  expect(afterCanyon).toBeGreaterThan(-1);
  expect(order.slice(afterCanyon + 1, afterCanyon + 4)).toEqual(MULT);
  for (const id of MULT) {
    const card = page.locator(`#screen-map .quest-card[data-chapter="${id}"]`);
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('.quest-title')).toHaveText(TITLES[id]);
    await expect(card).not.toHaveAttribute('aria-disabled', 'true');
  }
  const fitMap = await noOverflow(page, '#screen-map');
  expect(fitMap.ok, JSON.stringify(fitMap)).toBe(true);

  /* Teach slides carry a real picture for each new chapter. */
  const seen = { groups: false, skip: false, array: false, tens: false, split: false };
  for (const id of MULT) {
    await openQuest(page, id, 'teach');
    let guard = 0;
    while ((await snapshot(page)).mode === 'teach') {
      if (guard++ > 12) throw new Error('teach loop did not finish for ' + id);
      const slide = await snapshot(page);
      await expect(page.locator('[data-testid="teach-slide"]')).toBeVisible();
      const visual = page.locator('[data-testid="teach-visual"]');
      const html = await visual.innerHTML();
      expect(html.length, id + ' slide ' + slide.teachIndex + ' visual').toBeGreaterThan(60);
      if (html.includes('data-testid="mg-groups"')) {
        seen.groups = true;
        const dots = await visual.locator('.mg-dot').count();
        const groups = await visual.locator('.mg-group').count();
        expect(dots % groups, 'each group has the same number of dots').toBe(0);
        expect(groups, 'more than one group').toBeGreaterThan(1);
      }
      if (html.includes('data-testid="mg-skip"')) seen.skip = true;
      if (html.includes('data-testid="mg-array"')) {
        seen.array = true;
        expect(await visual.locator('.mg-array__row').count(), 'array rows').toBeGreaterThan(1);
      }
      if (html.includes('data-testid="mg-tens"')) {
        seen.tens = true;
        expect(await visual.locator('.mg-tenchip .mg-dot').count(), 'ten-frames hold ten dots each').toBeGreaterThan(9);
      }
      if (html.includes('data-testid="mg-split"')) seen.split = true;
      const fit = await noOverflow(page, '#screen-lesson');
      expect(fit.ok, id + ' teach slide ' + slide.teachIndex + ' ' + JSON.stringify(fit)).toBe(true);
      await page.locator('[data-testid="teach-next"]').click();
      if (slide.teachIndex >= slide.teachTotal - 1) break;
      await expect.poll(async () => (await snapshot(page)).teachIndex).toBe(slide.teachIndex + 1);
    }
    await expect.poll(async () => (await snapshot(page)).mode).toBe('play');
    await page.locator('#screen-lesson [data-action="play-back"]').click();
    const leave = page.locator('.modal-backdrop[data-modal="leave-quest"]');
    await leave.locator('[data-action="leave-quest"]').click();
    await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  }
  expect(seen).toEqual({ groups: true, skip: true, array: true, tens: true, split: true });

  /* Play each chapter: helper opens, first answer wrong shows the explanation, then finish. */
  let expectedStars = 0;
  let expectedCoins = 0;
  for (const id of MULT) {
    const reward = await playQuest(page, id, { mode: 'teach', wrongFirstOn: 'first', helpers: true, checkBack: true });
    expectedStars += 2;
    expectedCoins += 19;
    expect(reward.stars, id + ' stars').toBe(2);
    expect(reward.firstTry, id + ' first tries').toBe(4);
    expect(reward.total).toBe(5);
    expect(reward.coinsEarned, id + ' coins').toBe(19);
    expect(reward.firstClear).toBe(true);
    expect(reward.totalStars, id + ' total stars').toBe(expectedStars);
    await expect(page.locator('[data-testid="reward-stars"] .reward-star.is-on')).toHaveCount(2);
    await expect(page.locator('[data-testid="reward-coins"]')).toContainText('+19 coins');
    await expect(page.locator('[data-testid="reward-screen"]')).toContainText(TITLES[id]);
    const fitReward = await noOverflow(page, '#screen-lesson');
    expect(fitReward.ok, id + ' reward ' + JSON.stringify(fitReward)).toBe(true);
    await page.locator('[data-action="reward-map"]').click();
    await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  }

  const stats = await mapStats(page);
  expect(stats.stars).toBe(expectedStars);
  expect(stats.coins).toBe(expectedCoins);
  for (const id of MULT) {
    await expect(page.locator(`#screen-map .quest-card[data-chapter="${id}"] .qs.is-on`)).toHaveCount(2);
  }

  /* Reload: stars and coins stay saved. */
  await page.reload();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  const afterReload = await mapStats(page);
  expect(afterReload.stars).toBe(expectedStars);
  expect(afterReload.coins).toBe(expectedCoins);
  for (const id of MULT) {
    await expect(page.locator(`#screen-map .quest-card[data-chapter="${id}"] .qs.is-on`)).toHaveCount(2);
  }

  /* Quick practice replay with no mistakes earns 3 stars and 10 more coins. */
  const replay = await playQuest(page, 'multiply-tables', { mode: 'practice', helpers: true });
  expect(replay.stars).toBe(3);
  expect(replay.firstTry).toBe(5);
  expect(replay.coinsEarned).toBe(10);
  expect(replay.previousStars).toBe(2);
  expect(replay.bestStars).toBe(3);
  expect(replay.totalStars).toBe(expectedStars + 1);
  expect(errors).toEqual([]);
});

test('small phone (320 x 568): the three multiplication games, helpers and feedback fit the screen', async ({ page, errors }) => {
  test.setTimeout(180000);
  await createProfile(page, 'Mia');
  await page.setViewportSize({ width: 320, height: 568 });
  await page.waitForTimeout(150);
  await passGateAndUnlockAll(page);

  for (const id of MULT) {
    await openQuest(page, id, 'practice');
    let fit = await noOverflow(page, '#screen-lesson');
    expect(fit.ok, id + ' start ' + JSON.stringify(fit)).toBe(true);
    for (let i = 0; i < 5; i++) {
      const snap = await snapshot(page);
      const q = snap.question;
      /* Every answer button stays on screen. */
      const out = await page.evaluate(() => {
        const vw = window.innerWidth;
        return Array.from(document.querySelectorAll('#game-stage .mg-choice'))
          .filter((el) => { const r = el.getBoundingClientRect(); return r.left < -1 || r.right > vw + 1; }).length;
      });
      expect(out, id + ' q' + i + ' answer buttons off screen').toBe(0);
      const helperBtn = page.locator('#game-stage [data-action="toggle-helper"]');
      await helperBtn.click();
      await expect(page.locator('#game-stage [data-mg-helper]')).toBeVisible();
      fit = await noOverflow(page, '#screen-lesson');
      expect(fit.ok, id + ' q' + i + ' helper opened ' + JSON.stringify(fit)).toBe(true);
      const panelOut = await page.evaluate(() => {
        const vw = window.innerWidth;
        const panel = document.querySelector('#game-stage [data-mg-helper]');
        if (!panel) return 1;
        return Array.from(panel.querySelectorAll('*'))
          .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > vw + 1); }).length;
      });
      expect(panelOut, id + ' q' + i + ' helper picture off screen').toBe(0);
      /* Wrong answer shows the explanation and keeps the picture open. */
      if (i === 0) {
        const wrong = q.choices.find((c) => String(c) !== String(q.answer));
        await page.locator(`#game-stage [data-action="answer"][data-value="${String(wrong)}"]`).first().click();
        const fb = page.locator('[data-testid="feedback-wrong"]');
        await expect(fb).toBeVisible();
        await expect(fb.locator('.feedback__text')).toHaveText(q.explain);
        await expect(page.locator('#game-stage [data-mg-helper]')).toBeVisible();
        fit = await noOverflow(page, '#screen-lesson');
        expect(fit.ok, id + ' feedback ' + JSON.stringify(fit)).toBe(true);
        await fb.locator('[data-action="retry"]').click();
      }
      await page.locator(`#game-stage [data-action="answer"][data-value="${String(q.answer)}"]`).first().click();
      await expect(page.locator('[data-testid="feedback-correct"] .feedback__text')).toHaveText(q.explain);
      await page.locator('[data-testid="feedback-correct"] [data-action="next"]').click();
    }
    await expect(page.locator('[data-testid="reward-screen"]')).toBeVisible();
    fit = await noOverflow(page, '#screen-lesson');
    expect(fit.ok, id + ' reward ' + JSON.stringify(fit)).toBe(true);
    await page.locator('[data-action="reward-map"]').click();
    await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  }
  expect(errors).toEqual([]);
});
