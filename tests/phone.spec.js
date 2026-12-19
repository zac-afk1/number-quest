// @ts-check
/* Number Quest - phone-size headless Chromium tests. Helpers live in tests/helpers.js. */
const { test, expect, CHAPTERS, TITLES, CHOICE_KINDS, snapshot, createProfile, passGate, passGateAndUnlockAll, openQuest, doTeach, noOverflow, answerChoice, columnTap, playCurrentQuestion, playQuest, mapStats } = require('./helpers');

test('first run: create a player, see locked quests, and resume after reload', async ({ page, errors }) => {
  await page.goto('/');
  await expect(page.locator('#screen-profiles')).toHaveClass(/is-active/);
  await expect(page.locator('[data-testid="start-screen"]')).toContainText('Number Quest');
  await expect(page.locator('#screen-profiles')).toContainText('Start your quest');

  /* Empty name is caught with a friendly message. */
  await page.locator('[data-action="start-new"]').click();
  await expect(page.locator('.modal-backdrop[data-modal="create-profile"]')).toBeVisible();
  await page.locator('#player-form button[type="submit"]').click();
  await expect(page.locator('#name-error')).toBeVisible();
  await expect(page.locator('#name-error')).toContainText('Please type a name first');
  await expect(page.locator('.modal-backdrop[data-modal="create-profile"]')).toBeVisible();

  await page.locator('#profile-name').fill('Mia');
  await page.locator('[data-action="pick-avatar"][data-avatar="rosy"]').click();
  await page.locator('#player-form button[type="submit"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('.modal-backdrop')).toHaveCount(0);

  await expect(page.locator('#screen-map .quest-card')).toHaveCount(CHAPTERS.length);
  await expect(page.locator('#screen-map .quest-card[aria-disabled="true"]')).toHaveCount(CHAPTERS.length - 1);
  await expect(page.locator('#screen-map .quest-card[data-chapter="count-add"]')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('[data-testid="story-card"]')).toContainText('Light the Number Star');
  await expect(page.locator('.story-progress')).toContainText('0 / ' + CHAPTERS.length + ' lit');
  await expect(page.locator('#screen-map .player-chip')).toContainText('Mia');
  await expect(page.locator('#screen-map .player-chip')).toContainText('Explorer Pip');

  /* A locked quest explains how to open it instead of opening. */
  await page.locator('#screen-map .quest-card[data-chapter="make-ten"]').scrollIntoViewIfNeeded();
  /* aria-disabled lets assistive tech know it is locked; a real tap still lands and shows the tip. */
  await page.locator('#screen-map .quest-card[data-chapter="make-ten"]').dispatchEvent('click');
  await expect(page.locator('.toast')).toContainText('Finish the quest before this one');
  await expect(page.locator('.modal-backdrop[data-modal="quest-sheet"]')).toHaveCount(0);
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);

  /* The trail contains every skill, in order. */
  const order = await page.locator('#screen-map .quest-card').evaluateAll((els) => els.map((e) => e.dataset.chapter));
  expect(order).toEqual(CHAPTERS);

  /* Horizontal layout check on the map. */
  const fit = await noOverflow(page, '#screen-map');
  expect(fit.ok, JSON.stringify(fit)).toBe(true);

  /* Automatic save: reload resumes Mia on the map with the same locks. */
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('number-quest-v1')));
  expect(stored.profiles).toHaveLength(1);
  expect(stored.profiles[0].name).toBe('Mia');
  expect(stored.activeId).toBe(stored.profiles[0].id);

  await page.reload();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .player-chip')).toContainText('Mia');
  await expect(page.locator('#screen-map .quest-card[aria-disabled="true"]')).toHaveCount(CHAPTERS.length - 1);
  expect(errors).toEqual([]);
});

/* ===================================================================== */
/* 2. Grown-up gate and practice unlocks                                  */
/* ===================================================================== */
test('grown-up view: gate, unlock one chapter, unlock all, and require the gate again', async ({ page }) => {
  await createProfile(page, 'Mia');

  await page.locator('#screen-map [data-nav="parent"]').click();
  const gate = page.locator('.modal-backdrop[data-modal="parent-gate"]');
  await expect(gate).toBeVisible();

  /* A wrong gate answer stays put and shows a fresh question. */
  const firstQ = await gate.locator('[data-testid="gate-question"]').textContent();
  await gate.locator('.key-btn[data-digit="9"]').click();
  await gate.locator('.key-btn[data-digit="9"]').click();
  await gate.locator('.key-btn[data-digit="9"]').click();
  await gate.locator('[data-action="gate-enter"]').click();
  await expect(gate.locator('[data-gate-error]')).toBeVisible();
  await expect(gate.locator('[data-gate-error]')).toContainText('Not quite');
  await expect(gate).toBeVisible();
  const secondQ = await gate.locator('[data-testid="gate-question"]').textContent();
  expect(secondQ).not.toBe(firstQ);
  await passGate(page);

  await expect(page.locator('[data-testid="parent-view"]')).toBeVisible();
  const summary = page.locator('.summary-grid');
  await expect(summary).toContainText('Quests done');
  await expect(summary.locator('.summary-card').nth(0)).toContainText('0/' + CHAPTERS.length);
  await expect(summary.locator('.summary-card').nth(1)).toContainText('0/' + CHAPTERS.length * 3);
  await expect(summary.locator('.summary-card').nth(3)).toContainText('—');
  await expect(page.locator('[data-testid^="skill-"]')).toHaveCount(CHAPTERS.length);
  await expect(page.locator('[data-testid="skill-count-add"]')).toContainText('Not started yet');

  /* Unlock one chapter for practice. */
  const row = page.locator('#screen-parent [data-access-row="make-ten"]');
  await row.scrollIntoViewIfNeeded();
  await expect(row).toContainText('Locked');
  await row.locator('[data-action="parent-unlock"]').click();
  await expect(row).toContainText('Open for practice');
  await expect(row.locator('[data-action="parent-lock"]')).toBeVisible();

  /* Unlock all chapters. */
  const toggle = page.locator('#screen-parent [data-action="toggle-all"]');
  await toggle.scrollIntoViewIfNeeded();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#screen-parent [data-access-row="regrouping"]')).toContainText('Open · all chapters');
  await expect(page.locator('#screen-parent .access-note')).toHaveCount(CHAPTERS.length - 1);

  /* The map now has no locked quests. */
  await page.locator('#screen-parent [data-nav="map"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .quest-card[aria-disabled="true"]')).toHaveCount(0);
  const fit = await noOverflow(page, '#screen-map');
  expect(fit.ok, JSON.stringify(fit)).toBe(true);

  /* Leaving the grown-up area locks it again. */
  await page.locator('#screen-map [data-nav="parent"]').click();
  await expect(gate).toBeVisible();
  await passGate(page);

  /* Turning "all chapters" off keeps the single chapter open for practice. */
  await page.locator('#screen-parent [data-action="toggle-all"]').click();
  await expect(page.locator('#screen-parent [data-action="toggle-all"]')).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('#screen-parent [data-access-row="make-ten"]')).toContainText('Open for practice');
  await expect(page.locator('#screen-parent [data-access-row="regrouping"]')).toContainText('Locked');

  await page.locator('#screen-parent [data-nav="map"]').click();
  await expect(page.locator('#screen-map .quest-card[aria-disabled="true"]')).toHaveCount(CHAPTERS.length - 2);
  const practiceCard = page.locator('#screen-map .quest-card[data-chapter="make-ten"]');
  await expect(practiceCard).not.toHaveAttribute('aria-disabled', 'true');
  await expect(practiceCard.locator('.quest-state')).toHaveText('Practice');
  await practiceCard.scrollIntoViewIfNeeded();
  await practiceCard.click();
  const sheet = page.locator('.modal-backdrop[data-modal="quest-sheet"]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-action="start-teach"]')).toBeVisible();
  /* A grown-up-opened chapter also offers quick practice before the first lesson. */
  await expect(sheet.locator('[data-action="start-practice"]')).toBeVisible();
  await sheet.locator('[data-action="start-teach"]').focus();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);

  /* Stored on the profile, not only in memory. */
  const saved = await page.evaluate(() => {
    const p = NQ.profiles.getActive();
    return { parentUnlocked: p.parentUnlocked, unlockedAll: p.unlockedAll };
  });
  expect(saved.parentUnlocked).toEqual(['make-ten']);
  expect(saved.unlockedAll).toBe(false);
});

/* ===================================================================== */
/* 3. Teach slides, helpers, friendly mistakes, stars, replay             */
/* ===================================================================== */
test('first quest: teaches first, helps, explains mistakes, awards stars and saves, then upgrade stars on replay', async ({ page, errors }) => {
  await createProfile(page, 'Mia');

  await openQuest(page, 'count-add', 'teach');
  let snap = await snapshot(page);
  expect(snap.mode).toBe('teach');
  expect(snap.teachTotal).toBe(3);
  await expect(page.locator('[data-testid="teach-slide"]')).toContainText('Adding means putting together');
  await expect(page.locator('[data-testid="teach-count-add"] .object-tile')).toHaveCount(5);
  const fitTeach = await noOverflow(page, '#screen-lesson');
  expect(fitTeach.ok, JSON.stringify(fitTeach)).toBe(true);

  /* Next, back, next again: navigation works on the lesson steps. */
  await page.locator('[data-testid="teach-next"]').click();
  await expect.poll(async () => (await snapshot(page)).teachIndex).toBe(1);
  await expect(page.locator('[data-testid="teach-slide"]')).toContainText('Count on from the first group');
  await page.locator('#screen-lesson [data-action="teach-back"]').last().click();
  await expect.poll(async () => (await snapshot(page)).teachIndex).toBe(0);
  await page.locator('[data-testid="teach-next"]').click();
  await expect.poll(async () => (await snapshot(page)).teachIndex).toBe(1);
  await page.locator('[data-testid="teach-next"]').click();
  await expect.poll(async () => (await snapshot(page)).teachIndex).toBe(2);
  await expect(page.locator('[data-testid="teach-next"]')).toContainText('Let’s play!');
  await page.locator('[data-testid="teach-next"]').click();
  await expect.poll(async () => (await snapshot(page)).mode).toBe('play');

  /* Question 1: use "Count with me", make a wrong choice, read the explanation, then succeed. */
  snap = await snapshot(page);
  expect(snap.qIndex).toBe(0);
  expect(snap.question.kind).toBe('count-add');
  const q0 = snap.question;
  const countBtn = page.locator('#game-stage [data-action="count-with-me"]');
  await countBtn.click();
  await expect(countBtn).toBeDisabled({ timeout: 8000 });
  await expect(page.locator('#game-stage .count-object.is-counted')).toHaveCount(q0.a + q0.b);
  const wrong0 = q0.choices.find((c) => c !== q0.answer);
  await answerChoice(page, wrong0);
  const wrongFb = page.locator('[data-testid="feedback-wrong"]');
  await expect(wrongFb).toBeVisible();
  await expect(wrongFb.locator('.feedback__title')).toHaveText('Let’s try that again');
  await expect(wrongFb.locator('.feedback__text')).toHaveText(q0.explain);
  await expect(page.locator(`#game-stage .choice-btn[data-value="${wrong0}"]`)).toBeDisabled();
  await expect(page.locator('#feedback-slot [data-action="retry"]')).toBeVisible();
  await wrongFb.locator('[data-action="retry"]').click();
  await expect(page.locator('#feedback-slot .feedback')).toHaveCount(0);
  await answerChoice(page, q0.answer);
  await expect(page.locator('#game-stage .count-total')).toHaveText(String(q0.answer));
  const okFb = page.locator('[data-testid="feedback-correct"]');
  await expect(okFb).toBeVisible();
  await expect(okFb.locator('.feedback__text')).toHaveText(q0.explain);
  await okFb.locator('[data-action="next"]').click();
  await expect(page.locator('[data-testid="question-count"]')).toHaveText('2 of 5');

  /* Questions 2-5 with helpers, all right on the first try. */
  for (let i = 1; i < 5; i++) {
    snap = await snapshot(page);
    expect(snap.qIndex).toBe(i);
    await playCurrentQuestion(page, snap, { helpers: true });
    const fb = page.locator('[data-testid="feedback-correct"]');
    await expect(fb).toBeVisible();
    await expect(fb.locator('.feedback__text')).toHaveText(snap.question.explain);
    await fb.locator('[data-action="next"]').click();
  }

  await expect(page.locator('[data-testid="reward-screen"]')).toBeVisible();
  const reward = (await snapshot(page)).reward;
  expect(reward.stars).toBe(2);
  expect(reward.firstTry).toBe(4);
  expect(reward.total).toBe(5);
  expect(reward.firstClear).toBe(true);
  expect(reward.bestStars).toBe(2);
  expect(reward.coinsEarned).toBe(19);
  expect(reward.newBadges).toContain('first-step');
  expect(reward.newLooks).toEqual([]);
  await expect(page.locator('[data-testid="reward-stars"] .reward-star.is-on')).toHaveCount(2);
  await expect(page.locator('[data-testid="reward-coins"]')).toContainText('+19 coins');
  await expect(page.locator('[data-testid="unlock-badges"]')).toContainText('First Step');
  await expect(page.locator('[data-testid="reward-screen"]')).toContainText('A new trail lamp is glowing on the map!');

  await page.locator('[data-action="reward-map"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .stat-pill--star')).toContainText('2');
  await expect(page.locator('#screen-map .stat-pill--coin')).toContainText('19');
  await expect(page.locator('#screen-map .quest-card[data-chapter="count-add"] .qs.is-on')).toHaveCount(2);
  await expect(page.locator('#screen-map .quest-card[data-chapter="count-sub"]')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#screen-map .quest-row.is-current .quest-title')).toHaveText('Bubble Bay');
  let stats = await mapStats(page);
  expect(stats.stars).toBe(2);
  expect(stats.coins).toBe(19);
  expect(stats.badges).toContain('first-step');

  /* Reload: stars, coins and badges survive. */
  await page.reload();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .quest-card[data-chapter="count-add"] .qs.is-on')).toHaveCount(2);
  stats = await mapStats(page);
  expect(stats.stars).toBe(2);
  expect(stats.coins).toBe(19);

  /* Replay with quick practice (skip lesson): earn 3 stars and new badges. */
  await openQuest(page, 'count-add', 'practice');
  snap = await snapshot(page);
  expect(snap.mode).toBe('play');
  expect(snap.qIndex).toBe(0);
  const replay = await playQuestFromPlay(page);
  expect(replay.stars).toBe(3);
  expect(replay.firstTry).toBe(5);
  expect(replay.firstClear).toBe(false);
  expect(replay.previousStars).toBe(2);
  expect(replay.bestStars).toBe(3);
  expect(replay.coinsEarned).toBe(10);
  expect(replay.newBadges).toEqual(expect.arrayContaining(['three-star', 'perfect-quest']));
  await expect(page.locator('[data-testid="reward-stars"] .reward-star.is-on')).toHaveCount(3);
  await expect(page.locator('[data-testid="reward-screen"]')).toContainText('Perfect quest!');

  /* "Play again" starts the game without repeating the lesson. */
  await page.locator('[data-action="reward-replay"]').click();
  await expect(page.locator('[data-testid="game-stage"]')).toBeVisible();
  snap = await snapshot(page);
  expect(snap.mode).toBe('play');
  expect(snap.qIndex).toBe(0);

  /* Leaving mid-quest asks first and saves nothing extra. */
  await page.locator('#screen-lesson [data-action="play-back"]').click();
  let leave = page.locator('.modal-backdrop[data-modal="leave-quest"]');
  await expect(leave).toBeVisible();
  await leave.locator('[data-action="keep-playing"]').click();
  await expect(leave).toHaveCount(0);
  await expect(page.locator('#screen-lesson')).toHaveClass(/is-active/);
  await page.locator('#screen-lesson [data-action="play-back"]').click();
  leave = page.locator('.modal-backdrop[data-modal="leave-quest"]');
  await leave.locator('[data-action="leave-quest"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  stats = await mapStats(page);
  expect(stats.stars).toBe(3);
  expect(stats.coins).toBe(29);
  expect(errors).toEqual([]);
});

/* Used after openQuest(..., 'practice'): plays all five and returns the reward. */
async function playQuestFromPlay(page) {
  let snap = await snapshot(page);
  for (let i = 0; i < snap.total; i++) {
    await expect(page.locator('[data-testid="question-count"]')).toHaveText(`${i + 1} of 5`);
    snap = await snapshot(page);
    expect(snap.qIndex).toBe(i);
    await playCurrentQuestion(page, snap, { helpers: false });
    const fb = page.locator('[data-testid="feedback-correct"]');
    await expect(fb).toBeVisible();
    await fb.locator('[data-action="next"]').click();
  }
  await expect(page.locator('[data-testid="reward-screen"]')).toBeVisible();
  return (await snapshot(page)).reward;
}

/* ===================================================================== */
/* 4. Every quest, star milestones, looks, badges                         */
/* ===================================================================== */
test('full journey: every quest unlocks in order, every game works, looks and all stars are earned', async ({ page, errors }) => {
  test.setTimeout(300000);
  await createProfile(page, 'Mia');
  let expectedStars = 0;
  let expectedCoins = 0;

  for (let i = 0; i < CHAPTERS.length; i++) {
    const id = CHAPTERS[i];
    const card = page.locator(`#screen-map .quest-card[data-chapter="${id}"]`);
    await card.scrollIntoViewIfNeeded();
    await expect(card, `quest ${id} should be unlocked from progression`).not.toHaveAttribute('aria-disabled', 'true');

    const notPerfect = id === 'count-add' || id === 'regrouping';
    const reward = await playQuest(page, id, {
      mode: 'teach',
      wrongFirstOn: id === 'count-add' ? 'first' : null,
      columnWrongOn: id === 'regrouping' ? 'first' : null,
      helpers: true
    });
    const stars = notPerfect ? 2 : 3;
    const coins = (notPerfect ? (4 * 2 + 1) : 10) + 10;
    expectedStars += stars;
    expectedCoins += coins;
    expect(reward.stars, id + ' stars').toBe(stars);
    expect(reward.firstTry, id + ' first tries').toBe(notPerfect ? 4 : 5);
    expect(reward.firstClear, id + ' first clear').toBe(true);
    expect(reward.bestStars, id + ' best stars').toBe(stars);
    expect(reward.coinsEarned, id + ' coins').toBe(coins);
    expect(reward.totalStars, id + ' total stars').toBe(expectedStars);
    expect(reward.completedCount, id + ' completed count').toBe(i + 1);

    await expect(page.locator('[data-testid="reward-stars"] .reward-star.is-on')).toHaveCount(stars);
    await expect(page.locator('[data-testid="reward-coins"]')).toContainText('+' + coins + ' coins');
    await expect(page.locator('[data-testid="reward-screen"]')).toContainText(TITLES[id]);

    /* Looks unlock when the star total crosses 6, 15 or 27. */
    const starsBefore = expectedStars - stars;
    const newLooks = [['sunhat', 6], ['wizard', 15], ['star', 27]]
      .filter((pair) => pair[1] > starsBefore && pair[1] <= expectedStars)
      .map((pair) => pair[0]);
    expect(reward.newLooks, id + ' looks').toEqual(newLooks);
    if (newLooks.length) {
      await expect(page.locator('[data-testid="unlock-look"]')).toContainText('New look unlocked!');
    } else {
      await expect(page.locator('[data-testid="unlock-look"]')).toHaveCount(0);
    }

    /* Badge timing. */
    if (i === 0) {
      expect(reward.newBadges).toContain('first-step');
      await expect(page.locator('[data-testid="unlock-badges"]')).toContainText('First Step');
    }
    if (i === 3) expect(reward.newBadges).toContain('ten-friend');
    if (i === 4) expect(reward.newBadges).toContain('family-house');
    if (id === 'regrouping') expect(reward.newBadges).toContain('canyon-carry');
    if (i === CHAPTERS.length - 1) {
      expect(reward.newBadges).toContain('number-champion');
      await expect(page.locator('[data-testid="unlock-badges"]')).toContainText('Number Champion');
    }

    await page.locator('[data-action="reward-map"]').click();
    await expect(page.locator('#screen-map')).toHaveClass(/is-active/);

    const stats = await mapStats(page);
    expect(stats.stars, 'map stars after ' + id).toBe(expectedStars);
    expect(stats.coins, 'map coins after ' + id).toBe(expectedCoins);
    expect(stats.completed, 'map completed after ' + id).toBe(i + 1);

    if (i < CHAPTERS.length - 1) {
      const next = page.locator(`#screen-map .quest-card[data-chapter="${CHAPTERS[i + 1]}"]`);
      await next.scrollIntoViewIfNeeded();
      await expect(next, 'next quest should open after finishing ' + id).not.toHaveAttribute('aria-disabled', 'true');
    }
  }

  /* Every quest is complete: the story goal is met. */
  await page.locator('#screen-map [data-testid="story-card"]').scrollIntoViewIfNeeded();
  await expect(page.locator('#screen-map [data-testid="story-card"]')).toHaveClass(/is-complete/);
  await expect(page.locator('#screen-map [data-testid="story-card"]')).toContainText('The Number Star shines!');
  await expect(page.locator('.story-progress')).toContainText(CHAPTERS.length + ' / ' + CHAPTERS.length + ' lit');

  /* Replay the two non-perfect quests with quick practice to reach every star. */
  let replay = await playQuest(page, 'count-add', { mode: 'practice', helpers: false });
  expect(replay.stars).toBe(3);
  expect(replay.previousStars).toBe(2);
  expect(replay.bestStars).toBe(3);
  expect(replay.totalStars).toBe(expectedStars + 1);
  expect(replay.newLooks).toEqual([]);
  await expect(page.locator('[data-testid="reward-screen"]')).toContainText('The Number Star is shining again.');
  await page.locator('[data-action="reward-map"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);

  replay = await playQuest(page, 'regrouping', { mode: 'practice', helpers: false });
  expect(replay.stars).toBe(3);
  expect(replay.firstTry).toBe(5);
  expect(replay.totalStars).toBe(CHAPTERS.length * 3);
  expect(replay.newLooks).toEqual([]);
  expect(replay.newBadges).toEqual([]);
  await expect(page.locator('[data-testid="reward-stars"] .reward-star.is-on')).toHaveCount(3);

  await page.locator('[data-action="reward-map"]').click();
  await expect(page.locator('#screen-map .quest-card .qs.is-on')).toHaveCount(CHAPTERS.length * 3);

  /* Treasure: four looks unlocked, ten badges earned, equip the star look. */
  await page.locator('#screen-map [data-nav="treasure"]').click();
  await expect(page.locator('#screen-treasure')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-treasure .look-card')).toHaveCount(4);
  await expect(page.locator('#screen-treasure .look-card:not(.is-locked)')).toHaveCount(4);
  await expect(page.locator('#screen-treasure .badge-card.is-earned')).toHaveCount(10);
  await expect(page.locator('#screen-treasure .treasure-pill')).toContainText(CHAPTERS.length * 3 + ' of ' + CHAPTERS.length * 3 + ' stars');
  const fitTreasure = await noOverflow(page, '#screen-treasure');
  expect(fitTreasure.ok, JSON.stringify(fitTreasure)).toBe(true);

  await page.locator('#screen-treasure .look-card[data-look="star"]').scrollIntoViewIfNeeded();
  await page.locator('#screen-treasure .look-card[data-look="star"]').click();
  await expect(page.locator('#screen-treasure .look-card.is-wearing')).toHaveAttribute('data-look', 'star');
  await expect(page.locator('#screen-treasure .treasure-copy')).toContainText('Star Pip');
  expect((await mapStats(page)).look).toBe('star');

  await page.locator('#screen-treasure .look-card[data-look="wizard"]').scrollIntoViewIfNeeded();
  await page.locator('#screen-treasure .look-card[data-look="wizard"]').click();
  await expect(page.locator('#screen-treasure .look-card.is-wearing')).toHaveAttribute('data-look', 'wizard');
  await expect(page.locator('#screen-treasure .treasure-copy')).toContainText('Wizard Pip');
  await expect(page.locator('.toast')).toContainText('Wizard Pip');

  /* Reload: the chosen look and all progress are saved. */
  await page.reload();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .player-chip')).toContainText('Wizard Pip');
  const finalStats = await mapStats(page);
  expect(finalStats.stars).toBe(CHAPTERS.length * 3);
  expect(finalStats.coins).toBe(expectedCoins + 20);
  expect(finalStats.look).toBe('wizard');
  expect(finalStats.badges).toHaveLength(10);

  /* Grown-up view: the two replayed quests show 9 of 10 and 2 plays; the rest 5 of 5. */
  const firstTries = CHAPTERS.length * 5 - 2 + 10;
  const questionTotal = CHAPTERS.length * 5 + 10;
  const accuracy = Math.round((firstTries / questionTotal) * 100) + '%';
  await page.locator('#screen-map [data-nav="parent"]').click();
  await passGate(page);
  await expect(page.locator('.summary-grid .summary-card').nth(0)).toContainText(CHAPTERS.length + '/' + CHAPTERS.length);
  await expect(page.locator('.summary-grid .summary-card').nth(1)).toContainText(CHAPTERS.length * 3 + '/' + CHAPTERS.length * 3);
  await expect(page.locator('.summary-grid .summary-card').nth(3)).toContainText(accuracy);
  await expect(page.locator('[data-testid^="skill-"]')).toHaveCount(CHAPTERS.length);
  for (const id of CHAPTERS) {
    const card = page.locator(`[data-testid="skill-${id}"]`);
    await card.scrollIntoViewIfNeeded();
    if (id === 'count-add' || id === 'regrouping') {
      await expect(card).toContainText('90%');
      await expect(card).toContainText('9 of 10 first tries');
      await expect(card).toContainText('2 plays');
    } else {
      await expect(card).toContainText('100%');
      await expect(card).toContainText('5 of 5 first tries');
      await expect(card).toContainText('1 play');
    }
  }
  const fitParent = await noOverflow(page, '#screen-parent');
  expect(fitParent.ok, JSON.stringify(fitParent)).toBe(true);
  expect(errors).toEqual([]);
});

/* ===================================================================== */
/* 5. Two profiles, parent stats per child, reset progress                */
/* ===================================================================== */
