import { expect, test } from '@playwright/test';

test('switch languages, open an inline term, search pinyin and finish a checkpoint', async ({ page }) => {
  await page.goto('/#engine');
  await page.getByRole('button', { name: '切换到中文' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
  await page.locator('.lesson-lede .inline-term').filter({ hasText: '活塞' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('dt')).toContainText('Piston');
  await dialog.getByRole('searchbox').fill('niuju');
  await expect(dialog.locator('dt')).toContainText('Torque');
  await page.keyboard.press('Escape');
  await expect(page.locator('.lesson-lede .inline-term').first()).toBeFocused();
  const answers = page.locator('.checkpoint-options button');
  await answers.first().click();
  await expect(page.locator('.checkpoint-feedback')).not.toBeEmpty();
  await expect(page.locator('.checkpoint-retry')).toHaveCount(0);
  await answers.last().click();
  await expect(page.locator('.checkpoint-retry')).toBeVisible();
  await page.reload();
  await expect(page.locator('.checkpoint-retry')).toHaveText('重新自测');
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await page.getByRole('link', { name: 'Vroom home' }).click();
  await expect(page.locator('.hero-progress-meter')).toContainText('1 completed');
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.goto('/#engine');
  await expect(page.locator('.checkpoint-options')).toBeVisible();
  await expect(page.locator('.checkpoint-retry')).toHaveCount(0);
});

test('Chinese lessons render on a narrow phone with a throttled CPU', async ({ page }) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 740 });
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('/#engine');
  await page.getByRole('button', { name: '切换到中文' }).click();
  for (const id of ['engine', 'turbo', 'transmission', 'differential', 'brakes', 'steering', 'suspension', 'grip', 'cooling', 'aero', 'electronics', 'ev', 'quiz', 'chassis', 'addons']) {
    await page.goto('/#' + id);
    await expect(page.locator('article')).toHaveCount(1);
    await expect(page.locator('.simulation-content > :not([role="status"])').first(), id).toBeVisible({ timeout: 20000 });
    await expect(page.locator('h1'), id).toContainText(/\p{Script=Han}/u);
    await expect(page.locator('.simulation-content'), id).toContainText(/\p{Script=Han}/u);
    if (id !== 'quiz') await expect(page.locator('.checkpoint-top')).toContainText('本课自测');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('a garage build survives reload, appears on the homepage and resets to stock', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/#addons');
  const wing = page.getByRole('button', { name: 'Rear wing', exact: true });
  await wing.click();
  await expect(wing).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(wing).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Vroom home' }).click();
  await expect(page.locator('.hero-car-ready')).toContainText('My build', { timeout: 30000 });
  await page.goto('/#aero');
  await expect(page.locator('.garage-comparison')).toContainText('Cd 0.292');
  await page.goto('/#addons');
  await page.getByRole('button', { name: 'Back to stock' }).click();
  await expect(wing).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(wing).toHaveAttribute('aria-pressed', 'false');
});
