const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const posters = process.argv.includes('--posters');
const out = posters ? 'public/studies' : 'node_modules/.public-studies';
assert.equal(new URL(baseURL).port,'4173','Only run against the public preview');
const scenes = ['identity','infrastructure','intelligence'];
const ready = '.study[data-status=ready] canvas';

async function run() {
  fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({channel:'chrome',args:['--enable-webgl']});
  try {
    for (const width of (posters ? [1440] : [1440,390,320])) {
      const page = await browser.newPage({baseURL, viewport:{width,height:width===1440?900:844}});
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', e=>errors.push(e.message));
      page.on('console', msg=>{
        if (msg.type()==='error' && !msg.text().includes('Failed to load resource')) {
          errors.push(msg.text());
          console.log(msg.text().slice(0,1200));
        }
      });
      for (const scene of scenes) {
        await page.goto('/?lang=es&study='+scene,{waitUntil:'domcontentloaded'});
        const canvas = page.locator(ready);
        await canvas.waitFor();
        await page.waitForTimeout(1550);
        if (posters) {
          await page.addStyleTag({content:'body * { visibility:hidden !important } canvas { visibility:visible !important }'});
          await canvas.screenshot({path:out+'/'+scene+'.jpg',quality:82});
          continue;
        }
        const report = await canvas.evaluate(async el => {
          const gl = el.getContext('webgl2');
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const adapter = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
          const times = [];
          await new Promise(done => {
            const frame = t => {
              times.push(t);
              if (t-times[0]<2000) requestAnimationFrame(frame);
              else done();
            };
            requestAnimationFrame(frame);
          });
          const sorted = times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b);
          return { adapter, fps:+(1000*sorted.length/(times.at(-1)-times[0])).toFixed(1),
            p95:+sorted[Math.floor(sorted.length*.95)].toFixed(1),
            calls:+el.dataset.calls, ...JSON.parse(el.dataset.memory), buffer:[el.width,el.height],
            heapMB:Math.round(performance.memory.usedJSHeapSize/1e6)};
        });
        console.log(width,scene,JSON.stringify(report));
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
        await page.screenshot({path:out+'/'+scene+'-'+width+'.jpg',quality:86});
        if (scene==='identity') {
          for (let i=1;i<4;i++) {
            await page.locator('.forms button').nth(i).click();
            await page.waitForTimeout(1050);
            if (width===1440) await page.screenshot({path:out+'/form-'+i+'.jpg',quality:88});
          }
          await page.locator('.mast-toggle').click();
          await page.locator('[data-status=paused]').waitFor();
          await page.keyboard.press('Escape');
          await canvas.waitFor();
          await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
          await page.locator('[data-status=paused]').waitFor({state:'attached'});
          await page.evaluate(()=>window.scrollTo(0,0));
          await canvas.waitFor();
        }
        if (scene!=='identity') {
          await page.locator('.travel input').press('End');
          assert.equal(await page.locator('.stage-surface').getAttribute('data-progress'),'1');
        }
        const el = await canvas.elementHandle();
        await page.setViewportSize({width:width+72,height:820});
        await page.waitForFunction(() => {
          const el = document.querySelector('canvas');
          return Math.abs(el.width/el.height - el.clientWidth/el.clientHeight) < .01;
        });
        await page.setViewportSize({width,height:width===1440?900:844});
        await page.locator('.study figcaption > button').click();
        const freed = await el.evaluate(c=>JSON.parse(c.dataset.released));
        assert.deepEqual(freed,{geometries:0,textures:0});
        await page.locator('.study figcaption > button').click();
        await canvas.waitFor();
        await canvas.evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
        await page.locator('[data-status=lost]').waitFor();
        await page.locator('.study figcaption > button').click();
        await canvas.waitFor();
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
    if (!posters) {
      for (const mode of ['professional','reduced','no-webgl']) {
        const page = await browser.newPage({baseURL, reducedMotion:mode==='reduced' ? 'reduce' : 'no-preference'});
        const requests = [];
        page.on('request', req=>requests.push(req.url()));
        await page.addInitScript(kind=>{
          if (kind==='professional') localStorage.setItem('portfolio.mode','professional');
          if (kind==='no-webgl') {
            const original = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function(type,...args) {
              return type==='webgl2' ? null : original.call(this,type,...args);
            };
          }
        },mode);
        await page.goto('/?lang=en');
        await page.locator('.folio-links a[download]').waitFor();
        if (mode==='no-webgl') await page.locator('[data-status=lost]').waitFor();
        else assert.ok(!requests.some(url=>/assets\/(runtime|identity|portrait|sequence)-/.test(url)));
        if (mode!=='professional') {
          await page.locator('.study img').evaluate(el=>el.decode());
          assert.equal(await page.locator('canvas:visible').count() && await page.locator('canvas').evaluate(el=>Number(getComputedStyle(el).opacity)),0);
        }
        await page.locator('.folio-links a').first().click();
        await page.locator('.project-card').first().waitFor();
        console.log('PASS',mode);
        await page.close();
      }
    }
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1});
