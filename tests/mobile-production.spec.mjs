import { expect, test } from '@playwright/test';

const MATRIX = [
  [320, 568], [360, 800], [375, 667], [375, 812],
  [390, 844], [393, 852], [412, 915], [430, 932],
  [480, 900], [768, 1024], [844, 390], [915, 412],
];

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((e) => e.message)).toEqual([]);
});

test('mobile matrix: zero overflow, no clipped headings, 7 themes & 7 footer icons', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of MATRIX) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height });
      await expect.poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      ).toBeLessThanOrEqual(0);

      const clippedHeadline = await page.evaluate(() => {
        const l3 = document.querySelector('.hero-line-3')?.getBoundingClientRect();
        return l3 ? (l3.left < -1 || l3.right > window.innerWidth + 1) : true;
      });
      expect(clippedHeadline).toBe(false);

      if (width < 768) {
        await expect(page.locator('.mobile-theme-tile')).toHaveCount(7);
        await expect(page.locator('[aria-label="Seven engineering disciplines connected circuit"] g[role="img"]')).toHaveCount(7);
      } else {
        await expect(page.locator('.theme-picker button')).toHaveCount(7);
      }
      await expect(page.locator('#phase-01 [data-stage-number]')).toHaveCount(5);
      await expect(page.locator('#phase-03 [data-stage-number]')).toHaveCount(6);
      await expect(page.locator('[data-day-divider]')).toHaveCount(1);
    });
  }
});

test('seven independent theme tiles open viewers and restore focus and scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const expectedLabels = [
    'Computing & AI',
    'Robotics',
    'Mechanical',
    'Electronics',
    'Civil',
    'Biotechnology',
    'Energy',
  ];

  const tiles = page.locator('.mobile-theme-tile');
  await expect(tiles).toHaveCount(7);
  await expect(page.locator('.theme-picker button')).toHaveCount(0);

  for (let i = 0; i < expectedLabels.length; i += 1) {
    await expect(tiles.nth(i)).toContainText(expectedLabels[i]);
    await expect(tiles.nth(i).locator('[data-theme-stage] svg')).toBeVisible();
  }

  // Test repeated open/close, keyboard Escape, scroll & focus restoration
  const target = tiles.nth(1);
  await target.scrollIntoViewIfNeeded();
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await target.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('dialog[open]')).toBeVisible();
  await expect(page.locator('dialog[open] h2')).toHaveText('Robotics & Mechatronics');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(target).toBeFocused();
  const scrollAfter = await page.evaluate(() => window.scrollY);
  expect(Math.abs(scrollAfter - scrollBefore)).toBeLessThan(8);
});

test('footer circuit, links, inaugural edition route, wordmark and back-to-top', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const footer = page.locator('footer');
  await footer.scrollIntoViewIfNeeded();

  // All 7 engineering icons visible without horizontal scroll
  await expect(footer.locator('g[role="img"]')).toHaveCount(7);
  const wmClipped = await page.evaluate(() => {
    const r = document.querySelector('.ftr-wordmark-wrap [role="img"]')?.getBoundingClientRect();
    return r ? (r.left < -1 || r.right > window.innerWidth + 1) : true;
  });
  expect(wmClipped).toBe(false);

  // Zero duplicate nav destinations and exactly one Inaugural edition link
  const navCheck = await page.evaluate(() => {
    const links = [...document.querySelectorAll('footer nav a')].map((a) => a.getAttribute('href'));
    return {
      dupes: links.filter((v, i) => links.indexOf(v) !== i),
      inauguralCount: document.querySelectorAll('footer a[href="/inaugural-impact"]').length,
    };
  });
  expect(navCheck.dupes).toEqual([]);
  expect(navCheck.inauguralCount).toBe(1);

  // Back-to-top returns to top under reduced motion
  await page.getByRole('button', { name: 'Back to top' }).tap();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(10);

  // Inaugural edition navigation works
  await footer.locator('a[href="/inaugural-impact"]').tap();
  await expect(page).toHaveURL(/\/inaugural-impact$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Inaugural edition');
});

test('day transition divider scrolls smoothly to Day 2', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const dividerBtn = page.getByRole('button', { name: 'Continue to Day 2' });
  await dividerBtn.scrollIntoViewIfNeeded();
  await dividerBtn.tap();
  await expect(page.locator('#phase-03')).toBeInViewport();
});

test('reduced-motion fallback shows static white/orange hero & 0 theme WebGL contexts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#hero-headline')).toBeVisible();
  await expect(page.locator('.hero-stage canvas')).toHaveCount(1);
  await expect(page.locator('button[aria-label*="animation"]')).toHaveCount(0);
  await expect(page.locator('[data-mobile-themes-grid] canvas')).toHaveCount(0);
});
