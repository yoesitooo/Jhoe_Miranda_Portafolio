const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
  try {
    const page = await browser.newPage({baseURL, viewport:{width:1440,height:900}});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const cdp = await page.context().newCDPSession(page);
    async function listeners() {
      const keys = [];
      for (const expression of ['window','document']) {
        const { result } = await cdp.send('Runtime.evaluate',{expression});
        const { listeners } = await cdp.send('DOMDebugger.getEventListeners',{objectId:result.objectId});
        keys.push(...listeners.map(l=>expression+':'+l.type));
      }
      return keys.sort((a,b)=>a.localeCompare(b));
    }
    const triggers = n => page.locator('[data-triggers="'+n+'"]').waitFor();
    const choose = m => page.locator('input[value="'+m+'"]').check();
    await page.goto('/?lang=es',{waitUntil:'domcontentloaded'});
    await triggers(9);
    await page.waitForFunction(()=>+getComputedStyle(document.querySelector('.folio-init')).opacity > .1);
    await page.waitForFunction(()=>+getComputedStyle(document.querySelector('.folio-init')).opacity === 0);
    await page.reload({waitUntil:'domcontentloaded'});
    await triggers(9);
    assert.equal(await page.locator('.folio-init').evaluate(el=>el.style.opacity),'');
    await page.locator('.folio-case').first().press('Enter');
    await page.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.folio-case:focus').waitFor();
    await triggers(9);
    let before;
    for (let cycle=0;cycle<5;cycle++) {
      await choose('professional');
      await page.locator('[data-triggers]').waitFor({state:'detached'});
      await choose('experience');
      await triggers(9);
      await page.locator('.folio-links a').first().click();
      await triggers(13);
      await page.locator('button.chip').nth(3).click();
      await triggers(2);
      await page.locator('.mast-brand').click();
      await triggers(9);
      await page.waitForTimeout(350);
      const current = await listeners();
      console.log('cycle', cycle+1, 'global listeners',current.length);
      before ??= current;
      assert.deepEqual(current,before);
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('[data-triggers]').waitFor({state:'detached'});
    const reduced = await browser.newPage({baseURL,reducedMotion:'reduce'});
    const requests = [];
    reduced.on('request',req=>requests.push(req.url()));
    await reduced.goto('/');
    await reduced.locator('main h1').waitFor();
    assert.ok(!requests.some(url=>/sequence-|gsap/i.test(url)));
    assert.deepEqual(errors,[]);
    console.log('PASS intro, repeat, focus, triggers, listeners, reduced motion');
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1});
