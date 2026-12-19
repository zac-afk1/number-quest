// @ts-check
const { test, expect, createProfile, passGate } = require('./helpers');

test('gate: correct answer opens the grown-up view', async ({ page }) => {
  await createProfile(page, 'Mia');
  await page.locator('#screen-map [data-nav="parent"]').click();
  await passGate(page);
  await expect(page.locator('[data-testid="parent-view"]')).toBeVisible();
});

test('gate: wrong answer shows a new question', async ({ page }) => {
  await createProfile(page, 'Mia');
  await page.locator('#screen-map [data-nav="parent"]').click();
  const gate = page.locator('.modal-backdrop[data-modal="parent-gate"]');
  await expect(gate).toBeVisible();
  const firstQ = await gate.locator('[data-testid="gate-question"]').textContent();
  await gate.locator('.key-btn[data-digit="9"]').click();
  await gate.locator('.key-btn[data-digit="9"]').click();
  await gate.locator('[data-action="gate-enter"]').click();
  await expect(gate.locator('[data-gate-error]')).toContainText('Not quite');
  const secondQ = await gate.locator('[data-testid="gate-question"]').textContent();
  expect(secondQ).not.toBe(firstQ);
  await passGate(page);
});

test('gate bank: each difficulty generates a question with a valid answer', async ({ page }) => {
  await page.goto('/');
  for (const level of ['easy', 'standard', 'hard']) {
    for (let i = 0; i < 30; i++) {
      const q = await page.evaluate((l) => window.NQ.gate.generate(l), level);
      expect(typeof q.prompt).toBe('string');
      expect(q.prompt.length).toBeGreaterThan(0);
      expect(typeof q.answer).toBe('number');
      expect(Number.isFinite(q.answer)).toBe(true);
      const scaled = Math.abs(q.answer) * 10000;
      expect(Math.abs(scaled - Math.round(scaled))).toBeLessThan(1e-9);
    }
  }
});

test('gate difficulty: saves on the device and applies after reload', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.NQ.gate.setLevel('hard'));
  expect(await page.evaluate(() => window.NQ.gate.getLevel())).toBe('hard');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('number-quest.gate.v1')));
  expect(stored.level).toBe('hard');
  await page.reload();
  expect(await page.evaluate(() => window.NQ.gate.getLevel())).toBe('hard');
  // reset to default for other tests
  await page.evaluate(() => window.NQ.gate.setLevel('standard'));
});

test('gate difficulty: control changes the level used', async ({ page }) => {
  await createProfile(page, 'Mia');
  await page.locator('#screen-map [data-nav="parent"]').click();
  await passGate(page);
  await page.locator('[data-action="gate-difficulty"][data-level="hard"]').click();
  await expect(page.locator('[data-action="gate-difficulty"][data-level="hard"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.NQ.gate.getLevel())).toBe('hard');
  await page.locator('#screen-parent [data-nav="map"]').click();
  await page.locator('#screen-map [data-nav="parent"]').click();
  const gate = page.locator('.modal-backdrop[data-modal="parent-gate"]');
  await expect(gate).toBeVisible();
  // level is hard
  expect(await page.evaluate(() => window.NQ.gate.getLevel())).toBe('hard');
  await passGate(page);
  // cleanup
  await page.locator('[data-action="gate-difficulty"][data-level="standard"]').click();
});
