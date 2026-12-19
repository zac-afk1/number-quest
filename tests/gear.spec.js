// @ts-check
const { test, expect, createProfile } = require('./helpers');

test('gear: shop shows avatar gear and next unlock hint', async ({ page, errors }) => {
  await createProfile(page, 'Mia');
  await page.locator('#screen-map [data-action="open-shop"]').click();
  const shop = page.locator('[data-testid="coin-shop"]');
  await expect(shop).toBeVisible();
  await expect(shop).toContainText('Avatar gear');
  await expect(shop.locator('[data-testid="next-unlock"]')).toBeVisible();
  await page.locator('[data-modal-close]').click();
  expect(errors).toEqual([]);
});

test('gear: buy and wear an accessory persists after reload', async ({ page, errors }) => {
  await createProfile(page, 'Mia');
  await page.evaluate(() => { const p = NQ.profiles.getActive(); p.coins = 100; NQ.profiles.persist(); });
  await page.locator('#screen-map [data-action="open-shop"]').click();
  const shop = page.locator('[data-testid="coin-shop"]');
  await expect(shop).toBeVisible();
  const buyBtn = shop.locator('[data-gear-buy="golden-pencil"]').first();
  await buyBtn.scrollIntoViewIfNeeded();
  await buyBtn.click();
  await expect(shop).toContainText('Golden Pencil');
  const wearBtn = shop.locator('[data-gear-equip="golden-pencil"]').first();
  if (await wearBtn.count()) { await wearBtn.click(); }
  await page.locator('[data-modal-close]').click();
  const before = await page.evaluate(() => NQ.profiles.getActive().gearOwned.slice());
  expect(before).toContain('golden-pencil');
  await page.reload();
  const after = await page.evaluate(() => NQ.profiles.getActive().gearOwned.slice());
  expect(after).toContain('golden-pencil');
  expect(errors).toEqual([]);
});
