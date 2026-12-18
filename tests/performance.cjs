// Run against vite preview. Each sample uses a new Chrome context with an empty cache.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { gzipSync } = require('node:zlib');
const { readFileSync } = require('node:fs');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
  try {
    console.log('Chrome', browser.version());
    for (const [width,height] of [[1440,900],[390,844]]) {
      for (const mode of process.argv.includes('--static') ? ['static'] : ['professional','experience']) {
        const context = await browser.newContext({baseURL, viewport:{width,height},
          reducedMotion:mode==='static'?'reduce':'no-preference'});
        const page = await context.newPage();
        if (mode === 'professional') {
          await page.addInitScript(() => localStorage.setItem('portfolio.mode','professional'));
        }
        const requests = [];
        page.on('request', req => requests.push(req.url()));
        await page.goto('/?lang=es', {waitUntil:'domcontentloaded'});
        await page.locator('[data-mode='+(mode==='static'?'experience':mode)+'] h1').waitFor();
        await page.waitForTimeout(1600);
        const assets = requests.filter(url => url.startsWith(baseURL+'/assets/')).map(url => new URL(url).pathname);
        const chunks = Object.fromEntries(assets.filter(a => /\.(js|css)$/.test(a)).map(a =>
          [a, gzipSync(readFileSync('dist'+a)).length]));
        const motion = assets.some(a => /sequence|gsap/i.test(a));
        if (!process.env.BASELINE) assert.equal(motion, mode === 'experience');
        if (!process.env.BASELINE) {
          assert.equal(assets.some(a=>/\/(runtime|portrait|three-core)-/.test(a)), mode==='experience');
          // Experience now warms adjacent shots while the reader is on the first screen.
          if (mode!=='experience') assert.ok(!assets.some(a=>/\/(infrastructure|intelligence)-/.test(a)));
        }
        const coldRequests = requests.length;
        const samples = await page.evaluate(() => new Promise(resolve => {
          const deltas = [];
          let start, last;
          function frame(t) {
            start ??= t;
            if (last) deltas.push(t-last);
            last = t;
            window.scrollTo(0, innerHeight * (1-Math.cos(Math.PI*(t-start)/1500)));
            if (t-start < 3000) requestAnimationFrame(frame);
            else resolve(deltas);
          }
          requestAnimationFrame(frame);
        }));
        samples.sort((a,b)=>a-b);
        const ms = samples.reduce((a,b)=>a+b,0)/samples.length;
        console.log({width,mode,coldRequests,chunks,frames:samples.length,meanMs:ms.toFixed(2),
          p95Ms:samples[Math.floor(samples.length*.95)].toFixed(2),fps:(1000/ms).toFixed(1)});
        await context.close();
      }
    }
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1});
