import { expect, test } from '@playwright/test';

test('visits alone cannot finish the course and Continue skips a passed checkpoint', async ({ page }) => {
  await page.goto('/');
  const topics = await page.locator('.lesson-row').evaluateAll(rows => rows.map(row => row.hash.slice(1)));
  await page.evaluate(ids => {
    localStorage.setItem('vroom:visited', JSON.stringify(ids));
    localStorage.setItem('vroom:lastLesson', 'engine');
  }, topics);
  await page.reload();
  const progress = page.getByRole('progressbar', { name: 'Lessons completed' });
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await expect(progress.locator('span')).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)');
  await page.locator('.hero-actions button').click();
  await expect(page).toHaveURL(/#engine$/);
  await page.locator('.checkpoint-options button').last().click();
  await page.locator('.brand').click();
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
  await page.setViewportSize({ width: 360, height: 740 });
  await expect(page.locator('.dock-primary')).toHaveAttribute('aria-label', 'Continue: Turbocharger');
  await page.locator('.dock-primary').click();
  await expect(page).toHaveURL(/#turbo$/);
});

test('quiz resumes answers and results, requires four correct and clears with course progress', async ({ page }) => {
  await page.goto('/#quiz');
  const choices = page.locator('.quiz-options button');
  const next = page.getByRole('button', { name: /Next question/ });
  await choices.first().click();
  await next.click();
  await page.reload();
  await expect(page.getByText('Question 2 of 5')).toBeVisible();
  await page.getByRole('button', { name: 'Question 1, answered' }).click();
  await expect(choices.first()).toBeDisabled();
  await next.click();
  async function finish(answers) {
    for (const [index, choice] of answers.entries()) {
      await choices.nth(choice).click();
      if (index < answers.length - 1) await next.click();
    }
    await page.getByRole('button', { name: 'See my score' }).click();
  }
  await finish([0, 1, 0, 0]);
  await expect(page.getByText(/You need 4 correct/)).toBeVisible();
  await page.locator('.brand').click();
  await expect(page.locator('.hero-progress-meter')).toContainText('0 completed');
  await page.goto('/#quiz');
  await expect(page.locator('.simulation-content')).toContainText('You scored 0 out of 5');
  await page.getByRole('button', { name: 'Try again' }).click();
  await finish([1, 2, 0, 1, 0]);
  await page.reload();
  await expect(page.getByText('Passed · Lesson complete')).toBeVisible();
  await page.locator('.brand').click();
  await expect(page.locator('.hero-progress-meter')).toContainText('1 completed');
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.goto('/#quiz');
  await expect(choices.first()).toBeEnabled();
  await expect(page.getByText('Question 1 of 5')).toBeVisible();
});

test('engine and sound share RPM; glossary aliases use the site language for controls', async ({ page }) => {
  await page.goto('/#engine');
  const engine = page.getByRole('slider', { name: 'Engine speed', exact: true });
  const audio = page.getByRole('slider', { name: 'Audio engine speed' });
  await engine.fill('600');
  await expect(audio).toHaveValue('600');
  await audio.fill('3700');
  await expect(engine).toHaveValue('3700');
  await page.locator('.lesson-lede .inline-term').filter({ hasText: /connecting rod/i }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('dt')).toContainText('连杆');
  for (const [query, term] of [['transmission', 'Gearbox'], ['变速器', 'Gearbox'], ['刹车片', 'Brake pad'], ['brake pads', 'Brake pad'], ['liangan', 'Connecting rod']]) {
    await dialog.getByRole('searchbox').fill(query);
    await expect(dialog.locator('dt')).toContainText(term);
  }
  await dialog.getByRole('button', { name: '中文', exact: true }).click();
  await expect(dialog.getByRole('status')).toHaveText('1 term');
  await page.keyboard.press('Escape');
  await expect(page.locator('.term-trigger')).toHaveAttribute('aria-label', 'Terminology / 汽车术语');
});

test('exercise progress follows model controls and survives translation on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#turbo');
  const guide = page.locator('.guide');
  await expect(guide).toContainText('1 / 3');
  await page.getByRole('slider').fill('4100');
  await expect(guide).toContainText('2 / 3');
  await page.locator('.language-switch').click();
  await expect(guide).toContainText('动手试试 · 2 / 3');
  await page.getByRole('switch', { name: '中冷器' }).click();
  await expect(guide).toContainText('3 / 3');
  await page.getByRole('switch', { name: '中冷器' }).click();
  await expect(guide).toContainText('练习完成');
  await guide.getByRole('button').click();
  await expect(guide).toContainText('2 / 3');
});

test('each guided experiment can be finished with its actual controls', async ({ page }) => {
  test.setTimeout(90000);
  const button = name => () => page.locator('.simulation-content').getByRole('button', { name, exact: true }).click();
  const toggle = name => () => page.getByRole('switch', { name }).click();
  const slide = (name, value) => () => page.getByRole('slider', { name }).fill(value);
  const experiments = {
    transmission: [button('Gear 5'), button('Gear 1')],
    differential: [button('Turn left'), button('Turn right')],
    brakes: [slide('Brake pedal pressure', '90'), toggle('ABS'), toggle('ABS')],
    steering: [slide('Steering angle', '-25'), button('Centre steering')],
    suspension: [button('Speed bump'), slide('Damper rebound', '15'), slide('Damper rebound', '60')],
    grip: [slide('Cornering force', '90'), slide('Braking or accelerating', '-90'), button('Ice')],
    cooling: [toggle('Thermostat open'), toggle('Thermostat open')],
    aero: [slide('Road speed', '60'), slide('Road speed', '120')],
    electronics: [button('Misfire'), button('No fault')],
    ev: [button('Turning force'), button('Energy use')],
    addons: [button('Rear wing'), button('Roof box'), button('Rear diffuser'), button('Tow hitch')],
  };
  for (const [id, actions] of Object.entries(experiments)) {
    await page.goto('/#' + id);
    for (const [index, act] of actions.entries()) {
      await expect(page.locator('.guide'), id).toContainText(`${index + 1} / ${actions.length}`);
      await act();
    }
    await expect(page.locator('.guide'), id).toContainText('Exercise complete');
  }
});

test('exploded chassis moves the label and the power path includes the wheels', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#chassis');
  const label = page.locator('.part-callout.is-visible');
  await expect(label).toContainText('Under the bonnet', { timeout: 30000 });
  await page.getByRole('button', { name: 'Body', exact: true }).click();
  const labelY = () => label.evaluate(el => parseFloat(el.style.translate.split(' ')[1]));
  const y = await labelY();
  await page.getByRole('button', { name: 'Exploded view' }).click();
  await expect.poll(labelY, { timeout: 15000 }).toBeLessThan(y - 20);
  for (const step of ['Engine', 'Transmission', 'Driveshaft', 'Differential', 'Wheels']) {
    await expect(page.locator('.power-path')).toContainText(step);
    await page.locator('.power-path button').click();
  }
  await expect(page.locator('.power-path')).toContainText('Power reaches both rear wheels.');
  await expect(label).toContainText('The rear wheels receive power');
  await page.locator('.part-picker').getByRole('button', { name: 'Structure' }).click();
  await expect(label).toContainText('Along both sides of the floor');
});

test('uses one type scale and icon-only action controls on desktop and phone', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.hero-car-ready')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.eyebrow')).toHaveCount(0);
  await expect(page.getByText(/interactive lessons|Beginner friendly/)).toHaveCount(0);
  const homeSizes = await page.evaluate(() => Object.fromEntries(Object.entries({
    lede: '.hero-lede', button: '.button-primary', brand: '.brand',
  }).map(([key, selector]) => [key, getComputedStyle(document.querySelector(selector)).fontSize])));
  expect(homeSizes).toEqual({ lede: '18px', button: '14px', brand: '16px' });
  const checkIcons = async (selector, size) => {
    const controls = page.locator(selector).filter({ visible: true });
    expect(await controls.count()).toBeGreaterThan(0);
    for (const control of await controls.all()) {
      expect((await control.innerText()).trim()).toBe('');
      expect(await control.getAttribute('aria-label')).toBeTruthy();
      const box = await control.boundingBox();
      expect(box.width).toBe(size);
      expect(box.height).toBe(size);
      expect(await control.locator('svg').first().evaluate(el => el.getBoundingClientRect().width)).toBe(18);
    }
  };
  await checkIcons('.icon-button, .hero-toolbar button', 40);

  await page.goto('/#engine');
  await expect(page.locator('.simulation-content [data-slot="card-title"]').first()).toBeVisible();
  await checkIcons('.simulation-content [data-slot="button"]:has(> svg:only-child)', 40);
  const lessonSizes = await page.evaluate(() => Object.fromEntries(Object.entries({
    lede: '.lesson-lede', title: '[data-slot="card-title"]', copy: '[data-slot="card-description"]', checkpoint: '.checkpoint-question', answer: '.checkpoint-options button',
  }).map(([key, selector]) => [key, getComputedStyle(document.querySelector(selector)).fontSize])));
  expect(lessonSizes).toEqual({ lede: '18px', title: '20px', copy: '16px', checkpoint: '18px', answer: '16px' });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.mobile-dock')).toBeVisible();
  await checkIcons('.app-header .icon-button', 44);
  expect(await page.locator('.mobile-dock button').evaluateAll(nodes => nodes.every(button => {
    const icon = button.querySelector('svg');
    return !button.innerText.trim() && button.getAttribute('aria-label') && icon && Math.round(icon.getBoundingClientRect().width) === 18;
  }))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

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
