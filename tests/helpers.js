// @ts-check
/* Number Quest - phone-size headless Chromium tests (390 x 844, with a 320 x 568 layout check). */
const base = require('@playwright/test');
const { expect } = base;

const CHAPTERS = ['count-add', 'count-sub', 'number-line', 'make-ten', 'fact-families', 'within-10', 'within-20', 'within-100', 'regrouping', 'multiply-groups', 'multiply-tables', 'multiply-tens', 'divide-sharing', 'divide-facts', 'divide-long'];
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
  'divide-long': 'Divide Steps'
};
const CHOICE_KINDS = ['count-add', 'count-sub', 'number-line', 'make-ten', 'fact-family', 'within-10', 'within-20', 'divide-sharing', 'divide-facts'];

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

async function passGate(page) {
  const gate = page.locator('.modal-backdrop[data-modal="parent-gate"]');
  await expect(gate).toBeVisible();
  await gate.locator('[data-gate-answer="42"]').click();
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
 * Play the current question. Handles helper buttons, an optional wrong try,
 * the correct answer, and checks the explanation feedback.
 */
async function playCurrentQuestion(page, snap, opts = {}) {
  const q = snap.question;
  const kind = q.kind;
  const helpers = opts.helpers !== false;
  const wrongFirst = !!opts.wrongFirst;
  const columnWrong = !!opts.columnWrong;
  const fullHelpers = !!opts.fullHelpers;

  if (CHOICE_KINDS.includes(kind)) {
    if (helpers) {
      if (kind === 'count-add') {
        if (fullHelpers) {
          const helperBtn = page.locator('#game-stage [data-action="count-with-me"]');
          await helperBtn.click();
          await expect(helperBtn).toBeDisabled({ timeout: 8000 });
          await expect(page.locator('#game-stage .count-object.is-counted')).toHaveCount(q.a + q.b);
          await expect(page.locator('#game-stage [data-count-note]')).toContainText('You counted ' + (q.a + q.b));
        } else {
          await page.locator('#game-stage .count-object').first().click();
          await expect(page.locator('#game-stage .count-object.is-counted')).toHaveCount(1);
          await expect(page.locator('#game-stage .count-object.is-counted .count-badge')).toHaveText('1');
        }
      } else if (kind === 'count-sub') {
        const popBtn = page.locator('#game-stage [data-action="pop-bubbles"]');
        await popBtn.click();
        await expect(popBtn).toBeDisabled({ timeout: 8000 });
        await expect(page.locator('#game-stage .pop-object.is-popped')).toHaveCount(q.b);
      } else if (kind === 'number-line') {
        const hopBtn = page.locator('#game-stage [data-action="show-hops"]');
        await hopBtn.click();
        await expect(hopBtn).toBeDisabled({ timeout: 8000 });
        await expect(page.locator('[data-testid="number-line"] .nl-hop')).toHaveCount(Math.abs(q.delta));
        await expect(page.locator('[data-testid="number-line"] .nl-marker text')).toHaveText(String(q.answer));
      } else if (kind === 'make-ten') {
        const fillBtn = page.locator('#game-stage [data-action="fill-frame"]');
        await fillBtn.click();
        await expect(fillBtn).toBeDisabled();
        await expect(page.locator('#game-stage .tf-slot.is-ghost')).toHaveCount(10 - q.a);
      } else if (kind === 'within-20') {
        const helperBtn = page.locator('#game-stage [data-action="toggle-helper"]');
        await helperBtn.click();
        await expect(helperBtn).toHaveAttribute('aria-expanded', 'true');
        await expect(page.locator('#game-stage .bridge-helper')).toBeVisible();
        await expect(page.locator('#game-stage .bridge-helper .tenframe')).toHaveCount(2);
        await expect(page.locator('#game-stage .bridge-helper .tf-slot')).toHaveCount(20);
      } else if (kind === 'divide-sharing') {
        const dealBtn = page.locator('#game-stage [data-action="deal-out"]');
        await dealBtn.click();
        /* Wait for every apple to land in a basket, then for the helper to finish. */
        await expect(page.locator('#game-stage .share-basket .share-apple')).toHaveCount(q.total, { timeout: 15000 });
        await expect(dealBtn).toBeDisabled({ timeout: 15000 });
        await expect(page.locator('#game-stage .share-basket')).toHaveCount(q.groups);
        await expect(page.locator('#game-stage [data-deal-note]')).toContainText(q.mode === 'group' ? 'groups' : 'Each basket has ' + q.perGroup);
      } else if (kind === 'divide-facts') {
        const factBtn = page.locator('#game-stage [data-action="show-times-fact"]');
        await factBtn.click();
        await expect(factBtn).toHaveAttribute('aria-expanded', 'true');
        await expect(page.locator('#game-stage [data-testid="times-fact-helper"]')).toBeVisible();
        await expect(page.locator('#game-stage .link-fact--times')).toContainText(q.a + ' × ' + q.b + ' = ' + q.product);
      }
    }

    if (wrongFirst) {
      const wrong = q.choices.find((c) => String(c) !== String(q.answer));
      await answerChoice(page, wrong);
      const fb = page.locator('[data-testid="feedback-wrong"]');
      await expect(fb).toBeVisible();
      await expect(fb).toHaveClass(/feedback--retry/);
      await expect(fb.locator('.feedback__text')).toHaveText(q.explain);
      await expect(page.locator(`#game-stage [data-action="answer"][data-value="${String(wrong)}"]`).first()).toBeDisabled();
      await fb.locator('[data-action="retry"]').click();
      await expect(page.locator('#feedback-slot .feedback')).toHaveCount(0);
    }

    await answerChoice(page, q.answer);
    return;
  }

  if (kind === 'within-100') {
    const ans = Number(q.answer);
    const tens = Math.floor(ans / 10);
    const ones = ans % 10;
    if (helpers) {
      const splitBtn = page.locator('#game-stage [data-action="toggle-split"]');
      await splitBtn.click();
      await expect(splitBtn).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#game-stage .split-helper')).toBeVisible();
      await expect(page.locator('#game-stage .split-helper')).toContainText(String(ans));
    }
    if (wrongFirst) {
      /* Build "10" (always a wrong answer for this chapter), check it, then clear it. */
      await page.locator('#game-stage [data-action="tens-plus"]').click();
      await expect(page.locator('#game-stage [data-preview]')).toHaveText('10 + 0 = 10');
      await page.locator('#game-stage [data-action="check-build"]').click();
      const fb = page.locator('[data-testid="feedback-wrong"]');
      await expect(fb).toBeVisible();
      await expect(fb.locator('.feedback__text')).toHaveText(q.explain);
      await fb.locator('[data-action="retry"]').click();
      await page.locator('#game-stage [data-action="tens-minus"]').click();
      await expect(page.locator('#game-stage [data-preview]')).toHaveText('0 + 0 = 0');
    }
    for (let i = 0; i < tens; i++) await page.locator('#game-stage [data-action="tens-plus"]').click();
    for (let i = 0; i < ones; i++) await page.locator('#game-stage [data-action="ones-plus"]').click();
    await expect(page.locator('#game-stage [data-tens-val]')).toHaveText(String(tens));
    await expect(page.locator('#game-stage [data-ones-val]')).toHaveText(String(ones));
    await expect(page.locator('#game-stage [data-preview]')).toHaveText(`${tens * 10} + ${ones} = ${ans}`);
    await page.locator('#game-stage [data-action="check-build"]').click();
    return;
  }

  if (kind === 'divide-long') {
    if (helpers) {
      await page.locator('#game-stage [data-action="long-help"]').click();
      await expect(page.locator('#game-stage [data-testid="long-helper"]')).toContainText(q.steps[0].helper);
    }
    for (let i = 0; i < q.steps.length; i++) {
      const step = q.steps[i];
      await expect(page.locator('#game-stage .guide-prompt')).toHaveText(step.prompt);
      if (step.type === 'ask') {
        await page.locator(`.divide-keypad .key-btn[data-digit="${step.digit}"]`).click();
      } else {
        await page.locator('#game-stage [data-action="long-next"]').click();
      }
    }
    await expect(page.locator('#game-stage .longdiv__rem')).toHaveCount(q.remainder > 0 ? 1 : 0);
    return;
  }

  if (kind === 'regroup') {
    const ones = Number(q.answer) % 10;
    const tens = Math.floor(Number(q.answer) / 10);
    if (columnWrong) {
      const bad = (ones + 3) % 10;
      await columnTap(page, bad);
      const fb = page.locator('[data-testid="feedback-wrong"]');
      await expect(fb).toBeVisible();
      await expect(fb).toContainText('step');
      await expect(fb.locator('.feedback__text')).toHaveText(q.steps[0].helper);
      await expect(page.locator('#game-stage .guide-helper')).toContainText(q.steps[0].helper);
      await fb.locator('[data-action="retry"]').click();
      await expect(page.locator('#feedback-slot .feedback')).toHaveCount(0);
    } else if (helpers) {
      await page.locator('#game-stage [data-action="column-help"]').click();
      await expect(page.locator('#game-stage .guide-helper')).toContainText(q.steps[0].helper);
    }
    await expect(page.locator('#game-stage [data-answer-box="ones"]')).toHaveClass(/is-active/);
    await columnTap(page, ones);
    await expect(page.locator('#game-stage [data-answer-box="ones"]')).toHaveText(String(ones));
    await expect(page.locator('#game-stage [data-answer-box="tens"]')).toHaveClass(/is-active/);
    await expect(page.locator('#game-stage .guide-prompt')).toHaveText(q.steps[1].prompt);
    if (q.op === '+') await expect(page.locator('#game-stage .cs-carry')).toHaveCount(1);
    else await expect(page.locator('#game-stage .colsum')).toHaveClass(/has-borrow/);
    await columnTap(page, tens);
    return;
  }

  if (kind === 'multiply-groups' || kind === 'multiply-tables' || kind === 'multiply-tens') {
    if (helpers) {
      const helperBtn = page.locator('#game-stage [data-action="toggle-helper"]');
      await helperBtn.click();
      await expect(helperBtn).toHaveAttribute('aria-expanded', 'true');
      const panel = page.locator('#game-stage [data-mg-helper]');
      await expect(panel).toBeVisible();
      if (kind === 'multiply-groups') {
        await expect(panel.locator(q.skip ? '[data-testid="mg-skip"]' : '[data-testid="mg-groups"]')).toBeVisible();
      } else if (kind === 'multiply-tables') {
        await expect(panel.locator('[data-testid="mg-array"]')).toBeVisible();
        await expect(panel.locator('.mg-dot')).toHaveCount(q.rows * q.cols);
      } else {
        await expect(panel.locator(q.mode === 'split' ? '[data-testid="mg-split"]' : '[data-testid="mg-tens"]')).toBeVisible();
      }
    }
    if (wrongFirst) {
      const wrong = q.choices.find((c) => String(c) !== String(q.answer));
      await answerChoice(page, wrong);
      const fb = page.locator('[data-testid="feedback-wrong"]');
      await expect(fb).toBeVisible();
      await expect(fb.locator('.feedback__text')).toHaveText(q.explain);
      await expect(page.locator(`#game-stage [data-action="answer"][data-value="${String(wrong)}"]`).first()).toBeDisabled();
      await expect(page.locator('#game-stage [data-mg-helper]')).toBeVisible();
      await fb.locator('[data-action="retry"]').click();
      await expect(page.locator('#feedback-slot .feedback')).toHaveCount(0);
    }
    await answerChoice(page, q.answer);
    return;
  }

  throw new Error('Unknown question kind: ' + kind);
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

/* ===================================================================== */
/* 1. First run, profile creation, map locks, automatic save              */
/* ===================================================================== */

module.exports = {
  test, expect, CHAPTERS, TOTAL, TOTAL_STARS, TITLES, CHOICE_KINDS,
  snapshot, createProfile, passGate, passGateAndUnlockAll, openQuest, doTeach,
  noOverflow, answerChoice, columnTap, playCurrentQuestion, playQuest, mapStats
};
