/* Number Quest - voice picker tests with a mocked speech API. */
const { test, expect } = require('@playwright/test');

async function mockSpeech(page) {
  await page.addInitScript(() => {
    const voices = [
      { name: 'Alpha Voice', lang: 'en-US', localService: true },
      { name: 'Beta Voice', lang: 'en-GB', localService: false },
      { name: 'French Voice', lang: 'fr-FR', localService: true }
    ];
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices: function () { return voices; },
      speak: function (u) {
        synth.speaking = true;
        window.__lastUtterance = u;
        window.__spokenTexts = (window.__spokenTexts || []);
        window.__spokenTexts.push(u.text);
        window.__spokenVoices = (window.__spokenVoices || []);
        window.__spokenVoices.push(u.voice ? u.voice.name : null);
        setTimeout(function () {
          synth.speaking = false;
          if (typeof u.onend === 'function') u.onend();
        }, 10);
      },
      cancel: function () { synth.speaking = false; },
      pause: function () {},
      resume: function () {},
      addEventListener: function () {},
      removeEventListener: function () {},
      onvoiceschanged: null
    };
    try { delete window.speechSynthesis; } catch (e) { /* no-op */ }
    Object.defineProperty(window, 'speechSynthesis', { value: synth, writable: true, configurable: true });
    try { delete window.SpeechSynthesisUtterance; } catch (e) { /* no-op */ }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: function (text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.pitch = 1;
      this.volume = 1;
      this.voice = null;
      this.onend = null;
      this.onerror = null;
    }, writable: true, configurable: true });
  });
}

test('voice picker: lists English voices, Hear it speaks, choice persists, Default sets no voice', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push('page error: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console error: ' + m.text()); });
  await mockSpeech(page);
  await page.goto('/');
  // create profile
  await page.locator('#screen-profiles [data-action="start-new"]').click();
  await page.locator('#profile-name').fill('Mia');
  await page.locator('[data-action="pick-avatar"][data-avatar="rosy"]').click();
  await page.locator('#player-form button[type="submit"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);

  // pass grown-up gate
  await page.locator('#screen-map [data-nav="parent"]').click();
  await page.locator('.modal-backdrop[data-modal="parent-gate"] [data-gate-answer="42"]').click();
  await expect(page.locator('[data-testid="parent-view"]')).toBeVisible();

  // picker visible with Default first
  await expect(page.locator('[data-testid="voice-picker"]')).toBeVisible();
  const rows = page.locator('[data-testid="voice-row"]');
  await expect(rows).toHaveCount(3); // Default + 2 English
  await expect(rows.nth(0)).toContainText('Default (phone voice)');
  const allRowsText = await page.locator('[data-testid="voice-row"]').allTextContents();
  expect(allRowsText.join(' ')).not.toContain('French Voice');

  // Hear it on Beta Voice
  const betaRow = page.locator('[data-testid="voice-row"]', { hasText: 'Beta Voice' });
  await betaRow.locator('button', { hasText: 'Hear it' }).click();
  await page.waitForTimeout(50);
  const lastVoice = await page.evaluate(() => window.__spokenVoices.slice(-1)[0]);
  const lastText = await page.evaluate(() => window.__spokenTexts.slice(-1)[0]);
  expect(lastVoice).toBe('Beta Voice');
  expect(lastText).toBe("Hi, I am Pip. Let's learn some math!");

  // choose Beta Voice
  await betaRow.locator('button', { hasText: 'Choose' }).click();
  await page.waitForTimeout(50);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('number-quest.voice.v1')));
  expect(stored.voice).toBe('Beta Voice');

  // reload and check selected persists
  await page.reload();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/, { timeout: 10000 });
  // profile auto-loaded? map should show
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await page.locator('#screen-map [data-nav="parent"]').click();
  await page.locator('.modal-backdrop[data-modal="parent-gate"] [data-gate-answer="42"]').click();
  await expect(page.locator('[data-testid="voice-picker"]')).toBeVisible();
  const betaRow2 = page.locator('[data-testid="voice-row"]', { hasText: 'Beta Voice' });
  await expect(betaRow2).toHaveClass(/is-selected/);

  // Default sets no voice on utterance: choose Default then lesson read
  const defaultRow = page.locator('[data-testid="voice-row"]').first();
  await defaultRow.locator('button', { hasText: 'Choose' }).click();
  // go to lesson
  await page.locator('#screen-parent [data-nav="map"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  // open first quest teach
  const card = page.locator('#screen-map [data-action="open-quest"][data-chapter="count-add"]');
  await card.scrollIntoViewIfNeeded();
  await card.click();
  await page.locator('.modal-backdrop[data-modal="quest-sheet"] [data-action="start-teach"]').click();
  await expect(page.locator('#screen-lesson')).toHaveClass(/is-active/);
  // next to ensure slide; click read-aloud
  await page.locator('[data-testid="read-aloud"]').click();
  await page.waitForTimeout(50);
  const u = await page.evaluate(() => window.__lastUtterance);
  expect(u.voice).toBeNull();
  expect(u.lang).toBe('en-US');
  expect(u.rate).toBe(0.85);

  // lesson button reads slide text
  const slideText = await page.locator('[data-testid="teach-slide"]').textContent();
  const spoken = await page.evaluate(() => window.__spokenTexts.slice(-1)[0]);
  expect(spoken).toContain('Adding means putting together');

  expect(errors).toEqual([]);
});
