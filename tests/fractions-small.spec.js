// @ts-check
/* Number Quest - fraction chapters on a small phone (320 x 568). */
const {
  test, expect, snapshot, createProfile, passGateAndUnlockAll, openQuest,
  noOverflow, answerChoice
} = require('./helpers');

const FRACTIONS = [
  { id: 'fraction-halves', kind: 'fraction-pick', helper: 'show-parts' },
  { id: 'fraction-parts', kind: 'fraction-name', helper: 'show-parts' },
  { id: 'fraction-compare', kind: 'fraction-compare', helper: 'toggle-helper' }
];

function choicesOf(q) {
  return q.kind === 'fraction-pick' || q.mode === 'equal' || q.mode === 'pickpic' ? q.options : q.choices;
}
function valueOf(c) { return typeof c === 'object' ? c.value : c; }

async function useHelper(page, ch, q) {
  const btn = page.locator(`#game-stage [data-action="${ch.helper}"]`);
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  const box = page.locator('#game-stage .frac-helper-box');
  await expect(box).toBeVisible();
  await expect(box.locator('svg.frac-svg')).not.toHaveCount(0);
  if (q.kind === 'fraction-pick') {
    await page.locator('#game-stage .frac-hit[data-part="0"]').click();
    await expect(page.locator('#game-stage .frac-hit[data-part="0"]')).toHaveClass(/is-picked/);
    await expect(page.locator('#game-stage [data-pick-note]')).toContainText('You picked 1 piece of ' + q.helper.parts + ' equal pieces');
  }
}

test('small phone (320 x 568): the three fraction games, helpers and feedback fit the screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await createProfile(page, 'Mia');
  await passGateAndUnlockAll(page);
  for (const ch of FRACTIONS) {
    await openQuest(page, ch.id, 'teach');
    let guard = 0;
    while ((await snapshot(page)).mode === 'teach') {
      guard++;
      if (guard > 10) throw new Error('teach loop did not finish');
      const s = await snapshot(page);
      const fit = await noOverflow(page, '#screen-lesson');
      expect(fit.ok, ch.id + ' teach slide ' + s.teachIndex + ' ' + JSON.stringify(fit)).toBe(true);
      await page.locator('[data-testid="teach-next"]').click();
      if (s.teachIndex >= s.teachTotal - 1) break;
    }
    await expect.poll(async () => (await snapshot(page)).mode).toBe('play');
    for (let i = 0; i < 5; i++) {
      const q = (await snapshot(page)).question;
      let fit = await noOverflow(page, '#screen-lesson');
      expect(fit.ok, ch.id + ' q' + i + ' before helper ' + JSON.stringify(fit)).toBe(true);
      await useHelper(page, ch, q);
      fit = await noOverflow(page, '#screen-lesson');
      expect(fit.ok, ch.id + ' q' + i + ' helper ' + JSON.stringify(fit)).toBe(true);
      if (i === 0) {
        const wrong = choicesOf(q).map(valueOf).find((v) => String(v) !== String(q.answer));
        await answerChoice(page, wrong);
        await expect(page.locator('[data-testid="feedback-wrong"]')).toBeVisible();
        fit = await noOverflow(page, '#screen-lesson');
        expect(fit.ok, ch.id + ' wrong feedback ' + JSON.stringify(fit)).toBe(true);
        await page.locator('[data-testid="feedback-wrong"] [data-action="retry"]').click();
      }
      await answerChoice(page, q.answer);
      const okFb = page.locator('[data-testid="feedback-correct"]');
      await expect(okFb).toBeVisible();
      fit = await noOverflow(page, '#screen-lesson');
      expect(fit.ok, ch.id + ' q' + i + ' correct feedback ' + JSON.stringify(fit)).toBe(true);
      await okFb.locator('[data-action="next"]').click();
    }
    await expect(page.locator('[data-testid="reward-screen"]')).toBeVisible();
    const rf = await noOverflow(page, '#screen-lesson');
    expect(rf.ok, ch.id + ' reward ' + JSON.stringify(rf)).toBe(true);
    await page.locator('[data-action="reward-map"]').click();
    await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  }
});
