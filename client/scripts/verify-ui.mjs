/* Read-only browser smoke checks against a running frontend and its configured API.
   PLAYWRIGHT_MODULE may point to an existing Playwright installation. */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const loadModule = createRequire(import.meta.url);
const { chromium } = loadModule(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.UI_BASE_URL || 'http://localhost:3001';
const output = process.env.UI_ARTIFACTS || '../artifacts';

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  const errors = [];
  const consoleErrors = [];
  const reports = [];
  const setTheme = async theme => {
    await page.evaluate(t => { document.documentElement.dataset.theme = t; localStorage.setItem('theme', t); }, theme);
    await page.waitForFunction(t => getComputedStyle(document.body).backgroundColor === (t === 'dark' ? 'rgb(16, 20, 19)' : 'rgb(247, 246, 241)'), theme);
  };
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  const visit = async path => {
    const response = await page.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 120000 });
    assert.equal(response.status(), 200, path);
    await page.locator('main h1').first().waitFor({ state: 'attached' });
    await page.getByRole('button', { name: /Switch to .* theme/ }).waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.header')).position === 'sticky' && getComputedStyle(document.querySelector('body')).fontFamily.includes('Inter'));
    await page.evaluate(() => document.fonts.ready);
  };
  const overflow = async label => {
    const bounds = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert.ok(bounds.scroll <= bounds.width + 1, `${label}: horizontal overflow ${JSON.stringify(bounds)}`);
  };
  try {
    for (const width of [1920, 1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: width > 1000 ? 1080 : 900 });
      await visit('/');
      for (const theme of ['light', 'dark']) {
        await setTheme(theme);
        await overflow(`Home ${width} ${theme}`);
        const layout = await page.evaluate(() => {
          const text = document.querySelector('.hero-copy').getBoundingClientRect();
          const media = document.querySelector('.hero-media').getBoundingClientRect();
          const video = document.querySelector('.hero-video');
          return { overlap: text.left < media.right && text.right > media.left && text.top < media.bottom && text.bottom > media.top, fit: video ? getComputedStyle(video).objectFit : null, color: getComputedStyle(document.querySelector('h1')).color };
        });
        assert.ok(!layout.overlap, `Hero text/media overlap at ${width}`);
        assert.notEqual(layout.fit, 'fill');
        reports.push({ page: '/', width, theme, ...layout });
        if ([1440, 390].includes(width)) await page.screenshot({ path: `${output}/home-${width}-${theme}.png`, fullPage: true });
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Open menu' }).click();
    assert.equal(await page.getByRole('button', { name: 'Close menu' }).getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded'), 'false');
    const themeBefore = await page.locator('html').getAttribute('data-theme');
    await page.getByRole('button', { name: /Switch to .* theme/ }).click();
    assert.notEqual(await page.locator('html').getAttribute('data-theme'), themeBefore);
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.notEqual(await page.locator('html').getAttribute('data-theme'), themeBefore);
    for (const route of ['/timeline', '/map', '/maps', '/search', '/sources', '/about', '/admin/login']) {
      await visit(route);
      await overflow(route);
      reports.push({ page: route, title: await page.title(), h1: await page.locator('main h1').first().innerText() });
      if (['/timeline', '/map', '/search'].includes(route)) {
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 1000 });
          for (const theme of ['light', 'dark']) {
            await setTheme(theme);
            await overflow(`${route} ${width} ${theme}`);
            await page.screenshot({ path: `${output}/${route.slice(1)}-${width}-${theme}.png`, fullPage: true });
          }
        }
      }
    }
    await visit('/search');
    const resultsBefore = await page.locator('.record-card').count();
    await page.getByLabel('Search the collection').fill('zzzz-no-historical-match');
    await page.getByRole('heading', { name: 'No entries found' }).waitFor();
    await page.getByRole('button', { name: 'Clear search & filters' }).click();
    assert.equal(await page.locator('.record-card').count(), resultsBefore);
    await page.getByLabel('Content type').selectOption('Kingdom');
    const kingdomCards = page.locator('a.record-card');
    const kingdomLink = await kingdomCards.count() ? await kingdomCards.first().getAttribute('href') : null;
    if (kingdomLink) {
      await visit(kingdomLink);
      assert.equal(await page.locator('.article-prose').count(), 1);
      await overflow('Kingdom article');
      await page.screenshot({ path: `${output}/article-desktop.png`, fullPage: true });
      const eraPath = kingdomLink.split('/').slice(0, 4).join('/');
      const regionPath = kingdomLink.split('/').slice(0, 3).join('/');
      for (const path of [regionPath, eraPath]) {
        await visit(path);
        await page.setViewportSize({ width: 390, height: 844 });
        await overflow(path);
        reports.push({ page: path, h1: await page.locator('main h1').first().innerText() });
      }
      await page.getByRole('button', { name: /Wars/ }).click();
      const warCards = page.locator('a[href*="/war/"]');
      const warLink = await warCards.count() ? await warCards.first().getAttribute('href') : null;
      if (warLink) { await visit(warLink); await overflow('War article'); }
    }
    await visit('/timeline');
    await page.getByLabel('From year').fill('2000');
    await page.getByLabel('To year').fill('-500');
    await page.getByRole('alert').filter({ hasText: 'start year' }).waitFor();
    await page.getByRole('button', { name: 'Reset filters' }).click();
    const years = await page.locator('.timeline-date').allTextContents();
    const numbers = years.map(y => Number(y.replace(/[^\d]/g, '')) * (y.includes('BCE') ? -1 : 1));
    assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b));
    await context.grantPermissions([]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await visit('/');
    const video = page.locator('video.hero-video');
    if (await video.count()) assert.equal(await video.evaluate(v => v.paused), true);
    assert.deepEqual(errors, [], 'Uncaught browser errors');
    fs.writeFileSync(`${output}/ui-review.json`, JSON.stringify({ reports, errors, consoleErrors }, null, 2));
    console.log(JSON.stringify({ checks: reports.length, errors, consoleErrors, artifacts: output }, null, 2));
  } finally {
    fs.writeFileSync(`${output}/ui-review.json`, JSON.stringify({ reports, errors, consoleErrors }, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
