// Node 24, playwright-core on NODE_PATH, local Chrome and a running Vite preview.
// BASE_URL and CHROME_PATH override the preview URL and Chrome executable.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { projects } = require('../src/content/data.ts');
const { visibleRepository } = require('../src/lib/availability.ts');

const tmp = path.resolve(__dirname, '../node_modules/.regression-temp');
fs.mkdirSync(tmp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.TMPDIR = tmp;
const { chromium } = require('playwright-core');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const origin = new URL(baseURL).origin;
const routes = ['/', '/proyectos', '/experiencia', '/educacion', '/certificados', '/investigacion', '/contacto'];
const failures = [];

async function test(browser, name, width, height, check, options = {}) {
  const context = await browser.newContext({ baseURL, viewport: { width, height }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.setDefaultNavigationTimeout(15000);
  const errors = new Set();
  page.on('pageerror', error => errors.add(error.message));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    const url = message.location().url;
    // External fonts and avatar availability are independent of the local build.
    if (url && new URL(url, baseURL).origin !== origin) return;
    errors.add(message.text() + ' ' + url);
  });
  const checked = page.locator('input[name="portfolio.mode"]:checked');
  const dialog = page.locator('dialog[open]');
  async function go(url) {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200, url);
    await page.locator('main').waitFor();
  }
  async function mode(value) {
    await page.locator('.portfolio[data-mode="' + value + '"]').waitFor();
    assert.equal(await checked.getAttribute('value'), value);
  }
  async function choose(value) {
    await checked.focus();
    await page.keyboard.press('ArrowRight');
    await mode(value);
  }
  async function reflow() {
    const actual = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(actual <= width + 1, 'Overflow at ' + page.url() + ': ' + actual + ' > ' + width);
  }
  async function escape() {
    await dialog.waitFor();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'detached' });
  }
  try {
    await check({ page, go, mode, choose, reflow, dialog, escape });
  } catch (error) {
    errors.add(page.url() + ' ' + error.stack);
  } finally {
    await context.close();
  }
  if (errors.size) {
    failures.push(name);
    console.error('FAIL', name, ...errors);
  } else console.log('PASS', name);
}

async function journey(lang, { page, go, mode, choose, reflow, dialog, escape }) {
  await go('/?lang=' + lang);
  await mode('experience');
  await page.locator('html[lang=' + lang + ']').waitFor();
  await page.locator('main h1').first().waitFor();
  const cv = '/cv/jhoe-miranda-cv-' + lang + '.pdf';
  const download = page.locator('.mast a[download][href="' + cv + '"]');
  await download.waitFor();
  const pdf = await page.request.get(cv);
  assert.equal((await pdf.body()).subarray(0, 5).toString(), '%PDF-');
  await reflow();
  await page.keyboard.press('Tab');
  await page.locator('.mast-skip:focus').waitFor();
  await page.keyboard.press('Enter');
  await page.locator('main:focus').waitFor();
  await page.locator('.mast-toggle').press('Enter');
  await dialog.locator('a[href="/proyectos"]').waitFor();
  await escape();
  await page.locator('.mast-toggle:focus').waitFor();
  for (const code of [lang === 'es' ? 'en' : 'es', lang]) {
    await page.locator('.mast-lang button[lang=' + code + ']').click();
    await page.locator('html[lang=' + code + ']').waitFor();
  }
  await choose('professional');
  assert.equal(await page.evaluate(() => localStorage.getItem('portfolio.mode')), 'professional');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await mode('professional');
  await download.waitFor();
  await reflow();
  await page.locator('.folio nav a[href="/experiencia"]').click();
  await page.waitForURL(url => url.pathname === '/experiencia');
  await page.goBack();
  await mode('professional');
  await choose('experience');
  await go('/proyectos?lang=' + lang);
  await mode('experience');
  const filters = page.locator('main button.chip[aria-pressed]');
  const cards = page.locator('main .project-card');
  await cards.first().waitFor();
  await reflow();
  assert.equal(await filters.count(), 5);
  for (const [index, expected] of [[0, 13], [1, 4], [2, 5], [4, 5], [3, 2]]) {
    await filters.nth(index).click();
    await page.waitForFunction(n => document.querySelectorAll('main .project-card').length === n, expected);
    assert.equal(await filters.nth(index).getAttribute('aria-pressed'), 'true');
  }
  const relevo = cards.filter({ hasText: 'Relevo' });
  await relevo.press('Enter');
  await dialog.waitFor();
  assert.equal(await dialog.getAttribute('aria-label'), 'Relevo');
  assert.equal(new URL(page.url()).pathname, '/proyectos/relevo');
  await escape();
  await page.waitForURL(url => url.pathname === '/proyectos');
  await page.locator('main .project-card:focus').waitFor();
  assert.equal(await cards.count(), 2);
  await relevo.press('Enter');
  await dialog.locator('.doc-dialog__close').click();
  await dialog.waitFor({ state: 'detached' });
}

async function direct({ page, go, mode, choose, dialog }) {
  await go('/?lang=es');
  await choose('professional');
  assert.equal(projects.length, 13);
  for (const project of projects) {
    await go('/proyectos/' + project.id + '?lang=es');
    await mode('professional');
    await dialog.waitFor();
    assert.equal(await dialog.getAttribute('aria-label'), project.title);
    const destinations = await dialog.locator('a[target="_blank"]').evaluateAll(
      links => links.map(link => link.getAttribute('href')));
    assert.deepEqual(destinations, [project.live_url, visibleRepository(project.repo_url)].filter(Boolean), project.title);
  }
  await go('/proyectos/this-does-not-exist');
  await page.waitForURL(url => url.pathname === '/proyectos');
  await go('/cursos');
  await page.waitForURL(url => url.pathname === '/educacion');
  await go('/unknown-section');
  await page.waitForFunction(() => document.title.includes('404'));
}

async function rapid({ page, go, choose, dialog, escape }) {
  await go('/');
  for (let round = 0; round < 3; round++) {
    await page.locator('.mast-toggle').press('Enter');
    await dialog.locator('a[href="/proyectos"]').press('Enter');
    await page.locator('main .project-card').first().press('Enter');
    await escape();
    await choose('professional');
    await page.locator('.mast-brand').press('Enter');
    await page.waitForURL(url => url.pathname === '/');
    await choose('experience');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('main h1').first().waitFor();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('.mast a[download]').waitFor();
  assert.equal(await dialog.count(), 0);
}

async function blocked({ page, go, mode, choose }) {
  await page.addInitScript(() => {
    for (const key of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, key, { get() { throw new DOMException('Storage blocked', 'SecurityError'); } });
    }
  });
  await go('/?lang=es');
  await mode('experience');
  await choose('professional');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await mode('experience');
}

async function reduced({ go, page, mode, choose, reflow, escape }) {
  await go('/?lang=es');
  assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
  for (const value of ['experience', 'professional']) {
    if (value === 'professional') await choose(value);
    for (const route of routes) {
      await go(route + '?lang=es');
      await mode(value);
      await page.locator('main h1').first().waitFor();
      await reflow();
      if (route === '/certificados' || route === '/educacion') {
        await page.locator('.cred-card').first().press('Enter');
        await escape();
      }
    }
  }
}

async function run() {
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    headless: true,
    args: ['--no-first-run', '--disable-background-networking', '--disable-sync'],
  });
  try {
    for (const lang of ['es', 'en']) {
      for (const [width, height] of [[1440, 900], [390, 844], [320, 720]]) {
        await test(browser, lang + ' ' + width, width, height, ctx => journey(lang, ctx));
      }
    }
    await test(browser, 'direct links', 1440, 900, direct);
    await test(browser, 'rapid navigation', 1440, 900, rapid);
    await test(browser, 'blocked storage', 390, 844, blocked);
    for (const [width, height, deviceScaleFactor] of [[720, 450, 2], [320, 720, 1]]) {
      await test(browser, 'reduced motion ' + width, width, height, reduced, {
        reducedMotion: 'reduce', deviceScaleFactor,
      });
    }
  } finally {
    await browser.close();
  }
  if (failures.length) throw new Error('Failed groups: ' + failures.join(', '));
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
