// @ts-check
/* Number Quest - shared test step: play the current question for every game kind. */
module.exports = function (H) {
  const { expect, answerChoice, columnTap, CHOICE_KINDS } = H;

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
        } else if (kind === 'fraction-pick') {
          const partsBtn = page.locator('#game-stage [data-action="show-parts"]');
          await partsBtn.click();
          await expect(partsBtn).toHaveAttribute('aria-expanded', 'true');
          await expect(page.locator('#game-stage [data-helper-panel] .frac-hit')).toHaveCount(q.helper.parts);
          await page.locator('#game-stage [data-helper-panel] .frac-hit').first().click();
          await expect(page.locator('#game-stage [data-pick-note]')).toContainText('You picked 1 piece of ' + q.helper.parts);
        } else if (kind === 'fraction-name') {
          const partsBtn = page.locator('#game-stage [data-action="show-parts"]');
          await partsBtn.click();
          await expect(partsBtn).toHaveAttribute('aria-expanded', 'true');
          await expect(page.locator('#game-stage .frac-helper-box')).toBeVisible();
        } else if (kind === 'fraction-compare') {
          const stripBtn = page.locator('#game-stage [data-action="toggle-helper"]');
          await stripBtn.click();
          await expect(stripBtn).toHaveAttribute('aria-expanded', 'true');
          await expect(page.locator('#game-stage .frac-helper-box')).toBeVisible();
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

  return playCurrentQuestion;
};
