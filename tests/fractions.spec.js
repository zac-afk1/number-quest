// @ts-check
/* Number Quest - fraction chapters: Pizza Piazza (16), Choco Creek (17), Fraction Ferry (18). */
const {
  test, expect, snapshot, createProfile, passGateAndUnlockAll, openQuest, doTeach,
  noOverflow, answerChoice, mapStats
} = require('./helpers');

const FRACTIONS = [
  { id: 'fraction-halves', title: 'Pizza Piazza', kind: 'fraction-pick', slides: 4, helper: 'show-parts' },
  { id: 'fraction-parts', title: 'Choco Creek', kind: 'fraction-name', slides: 5, helper: 'show-parts' },
  { id: 'fraction-compare', title: 'Fraction Ferry', kind: 'fraction-compare', slides: 4, helper: 'toggle-helper' }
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
  await expect(box).toContainText(q.kind === 'fraction-pick' ? 'equal parts' : (q.kind === 'fraction-name' ? 'equal parts' : 'Line up'));
  await expect(box.locator('svg.frac-svg')).not.toHaveCount(0);
  if (q.kind === 'fraction-pick') {
    await page.locator('#game-stage .frac-hit[data-part="0"]').click();
    await expect(page.locator('#game-stage .frac-hit[data-part="0"]')).toHaveClass(/is-picked/);
    await expect(page.locator('#game-stage [data-pick-note]')).toContainText('You picked 1 piece of ' + q.helper.parts + ' equal pieces');
  }
}

async function playFractionQuest(page, ch, wrongFirstOn) {
  await openQuest(page, ch.id, 'teach');
  let snap = await snapshot(page);
  expect(snap.mode).toBe('teach');
  expect(snap.teachTotal).toBe(ch.slides);
  const fit = await noOverflow(page, '#screen-lesson');
  expect(fit.ok, ch.id + ' teach ' + JSON.stringify(fit)).toBe(true);
  await doTeach(page, { checkBack: true });
  snap = await snapshot(page);
  expect(snap.mode).toBe('play');
  expect(snap.total).toBe(5);

  for (let i = 0; i < 5; i++) {
    await expect(page.locator('[data-testid="question-count"]')).toHaveText(`${i + 1} of 5`);
    snap = await snapshot(page);
    const q = snap.question;
    expect(snap.qIndex).toBe(i);
    expect(q.kind).toBe(ch.kind);
    await useHelper(page, ch, q);
    if (wrongFirstOn === i) {
      const wrong = choicesOf(q).map(valueOf).find((v) => String(v) !== String(q.answer));
      await answerChoice(page, wrong);
      const fb = page.locator('[data-testid="feedback-wrong"]');
      await expect(fb).toBeVisible();
      await expect(fb.locator('.feedback__text')).toHaveText(q.explain);
      await expect(page.locator(`#game-stage [data-action="answer"][data-value="${String(wrong)}"]`).first()).toBeDisabled();
      await expect(page.locator('#game-stage .frac-helper-box')).toBeVisible();
      await fb.locator('[data-action="retry"]').click();
      await expect(page.locator('#feedback-slot .feedback')).toHaveCount(0);
    }
    await answerChoice(page, q.answer);
    const okFb = page.locator('[data-testid="feedback-correct"]');
    await expect(okFb).toBeVisible();
    await expect(okFb.locator('.feedback__text')).toHaveText(q.explain);
    expect((await snapshot(page)).phase).toBe('correct');
    await okFb.locator('[data-action="next"]').click();
  }
  await expect(page.locator('[data-testid="reward-screen"]')).toBeVisible();
  return (await snapshot(page)).reward;
}

test('fraction chapters: on the map after Carry Canyon line, lessons open, helpers work, wrong answers explain, stars and coins save', async ({ page }) => {
  await createProfile(page, 'Mia');
  await passGateAndUnlockAll(page);

  /* Map: all three fraction chapters show up at the end of the trail. */
  const order = await page.evaluate(() => NQ.content.listChapters().map((c) => c.id));
  for (const ch of FRACTIONS) {
    expect(order).toContain(ch.id);
  }
  for (const ch of FRACTIONS) {
    const card = page.locator(`#screen-map [data-action="open-quest"][data-chapter="${ch.id}"]`);
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();
    await expect(card).toContainText(ch.title);
  }
  let fit = await noOverflow(page, '#screen-map');
  expect(fit.ok, JSON.stringify(fit)).toBe(true);

  let stars = 0, coins = 0;
  for (const ch of FRACTIONS) {
    const reward = await playFractionQuest(page, ch, 0);
    expect(reward.stars).toBe(2);
    expect(reward.firstTry).toBe(4);
    expect(reward.bestStars).toBe(2);
    expect(reward.coinsEarned).toBe(19);
    await expect(page.locator('[data-testid="reward-stars"] .reward-star.is-on')).toHaveCount(2);
    await expect(page.locator('[data-testid="reward-coins"]')).toContainText('+19 coins');
    stars += 2;
    coins += 19;

    await page.locator('[data-action="reward-map"]').click();
    await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
    const stats = await mapStats(page);
    expect(stats.stars).toBe(stars);
    expect(stats.coins).toBe(coins);
    await expect(page.locator(`#screen-map .quest-card[data-chapter="${ch.id}"] .qs.is-on`)).toHaveCount(2);

    /* Reload keeps progress. */
    await page.reload();
    await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
    const after = await mapStats(page);
    expect(after.stars).toBe(stars);
    expect(after.coins).toBe(coins);
  }
});
