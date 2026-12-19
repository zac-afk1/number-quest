// @ts-check
/* Number Quest - phone-size headless Chromium tests (390 x 844, with a 320 x 568 layout check). */
const base = require('@playwright/test');
const { expect } = base;

const CHAPTERS = ['count-add', 'count-sub', 'number-line', 'make-ten', 'fact-families', 'within-10', 'within-20', 'within-100', 'regrouping', 'multiply-groups', 'multiply-tables', 'multiply-tens', 'divide-sharing', 'divide-facts', 'divide-long', 'fraction-halves', 'fraction-parts', 'fraction-compare'];
const TOTAL = CHAPTERS.length;
const TOTAL_STARS = TOTAL * 3;
const TITLES = {
  'count-add': 'Apple Grove',
  'count-sub': 'Bubble Bay',
  'number-line': 'Number Line Trail',
  'make-ten': 'Ten Tree',
  'fact-families': 'Fact Family Farm',
  'within-10': 'Balloon Hill',
  'within-20': 'Cloud Castle',
  'within-100': 'Tens Town',
  'regrouping': 'Carry Canyon',
  'multiply-groups': 'Skip Stone Shore',
  'multiply-tables': 'Times Table Tower',
  'multiply-tens': 'Tens Times Peak',
  'divide-sharing': 'Sharing Grove',
  'divide-facts': 'Fact Bridge',
  'divide-long': 'Divide Steps',
  'fraction-halves': 'Pizza Piazza',
  'fraction-parts': 'Choco Creek',
  'fraction-compare': 'Fraction Ferry'
};
const CHOICE_KINDS = ['count-add', 'count-sub', 'number-line', 'make-ten', 'fact-family', 'within-10', 'within-20', 'divide-sharing', 'divide-facts', 'fraction-pick', 'fraction-name', 'fraction-compare'];

const test = base.test.extend({
  errors: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push('page error: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console error: ' + m.text()); });
    await use(errors);
    expect(errors, 'browser errors during the test').toEqual([]);
  }
});

/* ---------- helpers ---------- */
async function snapshot(page) {
  return page.evaluate(() => window.NQ.lesson.getSnapshot());
}

async function createProfile(page, name = 'Mia', avatar = 'rosy') {
  await page.goto('/');
  await expect(page.locator('#screen-profiles')).toHaveClass(/is-active/);
  await page.locator('#screen-profiles [data-action="start-new"]').click();
  const modal = page.locator('.modal-backdrop[data-modal="create-profile"]');
  await expect(modal).toBeVisible();
  await page.locator('#profile-name').fill(name);
  await page.locator(`[data-action="pick-avatar"][data-avatar="${avatar}"]`).click();
  await expect(page.locator(`[data-action="pick-avatar"][data-avatar="${avatar}"]`)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#player-form button[type="submit"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
  await expect(page.locator('#screen-map .player-chip')).toContainText(name);
}

async function typeGateAnswer(page, gate, answer) {
  const str = String(answer);
  for (const ch of str) {
    let sel;
    if (ch === '-') sel = '.key-btn[data-digit="-"]';
    else if (ch === '.') sel = '.key-btn[data-digit="."]';
    else sel = '.key-btn[data-digit="' + ch + '"]';
    await gate.locator(sel).click();
  }
  await gate.locator('[data-action="gate-enter"]').click();
}

async function passGate(page) {
  const gate = page.locator('.modal-backdrop[data-modal="parent-gate"]');
  await expect(gate).toBeVisible();
  const answer = await page.evaluate(() => (window.NQ.gate.currentQuestion ? window.NQ.gate.currentQuestion.answer : null));
  await typeGateAnswer(page, gate, answer);
  await expect(page.locator('#screen-parent')).toHaveClass(/is-active/);
}

async function passGateAndUnlockAll(page) {
  await page.locator('#screen-map [data-nav="parent"]').click();
  await passGate(page);
  const toggle = page.locator('#screen-parent [data-action="toggle-all"]');
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await page.locator('#screen-parent [data-nav="map"]').click();
  await expect(page.locator('#screen-map')).toHaveClass(/is-active/);
}

async function openQuest(page, id, mode = 'teach') {
  const card = page.locator(`#screen-map [data-action="open-quest"][data-chapter="${id}"]`);
  await card.scrollIntoViewIfNeeded();
  await card.click();
  const sheet = page.locator('.modal-backdrop[data-modal="quest-sheet"]');
  await expect(sheet).toBeVisible();
  const action = mode === 'practice' ? 'start-practice' : 'start-teach';
  await sheet.locator(`[data-action="${action}"]`).click();
  await expect(page.locator('#screen-lesson')).toHaveClass(/is-active/);
}

async function doTeach(page, opts = {}) {
  let guard = 0;
  let checkedBack = false;
  while ((await snapshot(page)).mode === 'teach') {
    guard++;
    if (guard > 12) throw new Error('teach loop did not finish');
    const s = await snapshot(page);
    await expect(page.locator('[data-testid="teach-slide"]')).toBeVisible();
    const visual = page.locator('[data-testid="teach-visual"]');
    await expect(visual).toBeVisible();
    const visualHTML = await visual.innerHTML();
    expect(visualHTML.length, 'teach visual should not be empty').toBeGreaterThan(40);
    if (!visualHTML.includes('<svg') && !visualHTML.includes('split-card') && !visualHTML.includes('teach-cards') && !visualHTML.includes('tenframe') && !visualHTML.includes('fact-family') && !visualHTML.includes('colsum') && !visualHTML.includes('mg-') && !visualHTML.includes('longdiv')) {
      throw new Error('teach visual has no drawing on slide ' + s.teachIndex);
    }
    if (opts.checkBack && s.teachIndex === 0 && s.teachTotal > 1 && !checkedBack) {
      checkedBack = true;
      await page.locator('[data-testid="teach-next"]').click();
      await expect.poll(async () => (await snapshot(page)).teachIndex).toBe(1);
      await page.locator('#screen-lesson [data-action="teach-back"]').last().click();
      await expect.poll(async () => (await snapshot(page)).teachIndex).toBe(0);
    }
    await page.locator('[data-testid="teach-next"]').click();
    if (s.teachIndex >= s.teachTotal - 1) break;
    await expect.poll(async () => (await snapshot(page)).teachIndex).toBe(s.teachIndex + 1);
  }
  await expect.poll(async () => (await snapshot(page)).mode).toBe('play');
  return guard;
}

async function noOverflow(page, selector) {
  return page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return { ok: false, reason: 'missing ' + sel };
    const scroller = root.matches('.screen__scroll') ? root : root.querySelector('.screen__scroll, .lesson-scroll, .start-scroll');
    const docOverflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    return {
      ok: !docOverflow && (!scroller || scroller.scrollWidth <= scroller.clientWidth + 1),
      docOverflow,
      scrollWidth: scroller ? scroller.scrollWidth : root.scrollWidth,
      clientWidth: scroller ? scroller.clientWidth : root.clientWidth,
      viewport: window.innerWidth
    };
  }, selector);
}

async function answerChoice(page, value) {
  const target = page.locator(`#game-stage [data-action="answer"][data-value="${String(value)}"]`).first();
  await target.scrollIntoViewIfNeeded();
  await target.click();
}

async function columnTap(page, digit) {
  await page.locator(`.column-keypad .key-btn[data-digit="${digit}"]`).click();
}

/**
 * Play one full quest (teach + 5 questions) and return the reward summary.
 */
async function playQuest(page, chapterId, opts = {}) {
  const mode = opts.mode || 'teach';
  const wrongFirstOn = opts.wrongFirstOn == null ? null : opts.wrongFirstOn;
  const columnWrongOn = opts.columnWrongOn == null ? null : opts.columnWrongOn;
  const helpers = opts.helpers !== false;

  await openQuest(page, chapterId, mode);
  if (mode === 'teach') await doTeach(page, { checkBack: !!opts.checkBack });

  let snap = await snapshot(page);
  expect(snap.mode).toBe('play');
  expect(snap.total).toBe(5);
  expect(snap.chapterId).toBe(chapterId);

  for (let i = 0; i < snap.total; i++) {
    await expect(page.locator('[data-testid="question-count"]')).toHaveText(`${i + 1} of 5`);
    snap = await snapshot(page);
    expect(snap.qIndex).toBe(i);
    expect(snap.phase).toBe('answering');
    expect(snap.feedback).toBeNull();
    const wrongFirst = wrongFirstOn === 'first' ? i === 0 : wrongFirstOn === i;
    const columnWrong = columnWrongOn === 'first' ? i === 0 : columnWrongOn === i;
    await playCurrentQuestion(page, snap, {
      helpers,
      fullHelpers: !!opts.fullHelpers && i === 0,
      wrongFirst,
      columnWrong
    });

    const fb = page.locator('[data-testid="feedback-correct"]');
    await expect(fb).toBeVisible();
    await expect(fb.locator('.feedback__text')).toHaveText(snap.question.explain);
    expect((await snapshot(page)).phase).toBe('correct');
    await fb.locator('[data-action="next"]').click();

    if (i < snap.total - 1) {
      await expect(page.locator('[data-testid="feedback-correct"]')).toHaveCount(0);
      await expect(page.locator('[data-testid="question-count"]')).toHaveText(`${i + 2} of 5`);
    }
  }

  await expect(page.locator('[data-testid="reward-screen"]')).toBeVisible();
  const reward = (await snapshot(page)).reward;
  expect(reward, 'reward snapshot').toBeTruthy();
  return reward;
}

async function mapStats(page) {
  return page.evaluate(() => {
    const p = NQ.profiles.getActive();
    return {
      stars: NQ.profiles.totalStars(p),
      completed: NQ.profiles.completedCount(p),
      coins: p.coins,
      badges: (p.badges || []).slice(),
      look: p.look
    };
  });
}

/* playCurrentQuestion lives in helpers-play.js. */
const playCurrentQuestion = require('./helpers-play')({ expect, answerChoice, columnTap, CHOICE_KINDS });

module.exports = {
  test, expect, CHAPTERS, TOTAL, TOTAL_STARS, TITLES, CHOICE_KINDS,
  snapshot, createProfile, passGate, passGateAndUnlockAll, openQuest, doTeach,
  noOverflow, answerChoice, columnTap, playCurrentQuestion, playQuest, mapStats
};
