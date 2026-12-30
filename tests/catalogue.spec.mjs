import { expect, test } from '@playwright/test';

const button = (page, name) => page.getByRole('button', { name, exact: true });
const viewports = [
  [320, 568], [360, 800], [375, 812], [390, 844], [412, 915], [430, 932],
  [640, 800], [768, 1024], [844, 390], [1024, 768], [1366, 768], [1920, 1080],
];

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map(error => error.message)).toEqual([]);
});

test('the complete catalogue fits phones, landscape, tablets and desktops', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#gallery')).toBeAttached();
  await expect(page.locator('[data-entrance-controller]')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of viewports) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height });
      if (width < 768) {
        await expect(page.locator('.mobile-theme-tile:visible')).toHaveCount(7);
      } else {
        await expect(page.locator('.theme-picker button:visible')).toHaveCount(7);
      }
      await expect(page.locator('[data-stage-number]:visible')).toHaveCount(11);
      await expect(page.locator('#gallery .photo-grid img:visible')).toHaveCount(6);
      await expect.poll(() => page.evaluate(() => {
        const problems = [];
        if (document.documentElement.scrollWidth > innerWidth) problems.push('page width');
        const selectors = ['.theme-picker', '.mobile-themes-grid', 'main h1', 'main h2', 'main h3', 'main h4',
          'main button', 'main a', '[data-impact-tile] div', '.photo-grid'];
        for (const el of document.querySelectorAll(selectors.join(','))) {
          const bounds = el.getBoundingClientRect();
          if (!bounds.width || !bounds.height || el.closest('.sr-only')) continue;
          if (bounds.left < -1 || bounds.right > innerWidth + 1 ||
              (el.clientWidth && el.scrollWidth > el.clientWidth + 2)) {
            problems.push(el.outerHTML.slice(0, 100));
          }
          if (el.matches('.theme-picker button') && bounds.height < 44) problems.push('touch height');
        }
        return problems;
      })).toEqual([]);
    });
  }
});

test('menu, theme switching, preview and programme links work on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const openMenu = button(page, 'Open navigation menu');
  await openMenu.tap();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.site-menu')).toHaveCount(0);
  await openMenu.tap();
  await page.locator('.site-menu').getByText('Themes', { exact: true }).tap();
  await expect(page).toHaveURL(/#exhibition$/);
  const tiles = page.locator('.mobile-theme-tile');
  await expect(tiles).toHaveCount(7);
  await tiles.nth(1).tap();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await expect(page.locator('dialog[open] h2')).toHaveText('Robotics & Mechatronics');
  await button(page, 'Close interactive viewer').tap();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.goto('/visit');
  await page.getByRole('link', { name: 'Day 2 programme' }).tap();
  await expect(page.locator('#phase-03')).toBeInViewport();
  const offset = await page.evaluate(() =>
    document.querySelector('#phase-03').getBoundingClientRect().top -
    document.querySelector('.site-header').getBoundingClientRect().bottom);
  expect(Math.abs(offset)).toBeLessThan(3);
});

test('gallery displays photos without text and retains filters across the lightbox', async ({ page }) => {
  await page.goto('/gallery');
  const photos = page.locator('.photo-grid button');
  await expect(photos).toHaveCount(6);
  for (const photo of await photos.all()) {
    await expect(photo).toHaveText('');
    await expect(photo).toHaveAccessibleName(/.+/);
    await photo.scrollIntoViewIfNeeded();
    await photo.locator('img').evaluate(image => image.decode());
  }
  await button(page, 'Studio').tap();
  await expect(photos).toHaveCount(2);
  await photos.first().tap();
  await expect(page).toHaveURL(/image=/);
  const firstUrl = page.url();
  await page.keyboard.press('ArrowRight');
  await expect(page).not.toHaveURL(firstUrl);
  await button(page, 'Zoom in').tap();
  await button(page, 'Fit image').tap();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/gallery\?filter=studio$/);
  await expect(photos).toHaveCount(2);
});

test('back navigation preserves project search', async ({ page }) => {
  await page.goto('/projects');
  const search = page.getByRole('searchbox');
  await search.fill('Rover');
  await expect(page.locator('.project-dir-tile')).toHaveCount(1);
  await page.locator('.project-dir-tile').tap();
  await expect(page).toHaveURL(/projects\/autonomous-rover-platform/);
  await expect(page.getByRole('heading', { level: 1, name: 'Modular Field Rover' })).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue('Rover');
  await button(page, 'Clear search').tap();
  await button(page, 'Grid view').tap();
  await expect(page).toHaveURL(/view=grid/);
});

test('the intro is skippable and stays dismissed after a live motion preference change', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const intro = page.locator('[data-entrance-controller]');
  await expect(intro).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(intro).toHaveCount(0);
  await page.goto('/gallery');
  await button(page, 'Open navigation menu').tap();
  await button(page, 'Replay intro').tap();
  await expect(intro).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(intro).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('.prog-card [role=button]').first()).toBeVisible();
  await expect(intro).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});
