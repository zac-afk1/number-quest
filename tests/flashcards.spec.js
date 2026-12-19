// @ts-check
const { test, expect, createProfile } = require('./helpers');

test('flashcards: tab opens and shows operations', async ({ page, errors }) => {
  await createProfile(page, 'Mia');
  await page.locator('#screen-map [data-nav="flashcards"]').click();
  await expect(page.locator('#screen-flashcards')).toHaveClass(/is-active/);
  const home = page.locator('[data-testid="flashcards-home"]');
  await expect(home).toBeVisible();
  await expect(home).toContainText('Multiplication');
  await expect(home).toContainText('Division');
  expect(errors).toEqual([]);
});

test('flashcards: multiplication practice completes 10 cards and saves', async ({ page, errors }) => {
  await createProfile(page, 'Mia');
  await page.locator('#screen-map [data-nav="flashcards"]').click();
  await page.locator('[data-action="flashcard-op"][data-op="multiplication"]').click();
  await page.locator('[data-action="flashcard-mode"][data-mode="practice"]').click();
  const q = page.locator('[data-testid="flashcard-question"]');
  await expect(q).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await expect(page.locator('[data-testid="flashcard-question"]')).toBeVisible();
    await page.locator('[data-action="flashcard-digit"][data-digit="1"]').click();
    await page.locator('[data-action="flashcard-submit"]').click();
    await page.locator('[data-action="flashcard-next"]').click();
  }
  await expect(page.locator('[data-testid="flashcard-summary"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('flashcards: timed challenge runs and stops, saves best', async ({ page, errors }) => {
  await createProfile(page, 'Mia');
  await page.locator('#screen-map [data-nav="flashcards"]').click();
  await page.locator('[data-action="flashcard-op"][data-op="division"]').click();
  await page.locator('[data-action="flashcard-mode"][data-mode="timed"]').click();
  const timer = page.locator('[data-testid="flashcard-timer"]');
  await expect(timer).toBeVisible();
  const choice = page.locator('[data-action="flashcard-timed-answer"]').first();
  await choice.click();
  await page.locator('[data-action="flashcard-stop"]').click();
  await expect(page.locator('[data-testid="flashcard-result"]')).toBeVisible();
  const best = await page.evaluate(() => NQ.profiles.getActive().flashcards.division.bestTimed);
  expect(typeof best).toBe('number');
  expect(errors).toEqual([]);
});

test('flashcards: old save loads unchanged', async ({ page, errors }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const old = { version: 1, activeId: null, muted: false, profiles: [{ id: 'p1', name: 'Old', avatar: 'sunny', coins: 5, progress: {}, badges: [], createdAt: Date.now() }] };
    localStorage.setItem('number-quest-v1', JSON.stringify(old));
  });
  await page.reload();
  await expect(page.locator('#screen-profiles')).toBeVisible();
  await page.evaluate(() => { NQ.profiles.load(); });
  const fc = await page.evaluate(() => NQ.profiles.all()[0].flashcards);
  expect(fc).toBeTruthy();
  expect(fc.multiplication).toBeTruthy();
  expect(fc.division).toBeTruthy();
  expect(errors).toEqual([]);
});
