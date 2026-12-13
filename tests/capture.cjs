// Capture real Chrome frames with timestamps. Requires FFMPEG on PATH or via env.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const dir = 'docs/phase-04';
const tmp = 'node_modules/.motion-frames';
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';

async function capture() {
  fs.mkdirSync(dir, {recursive:true});
  fs.mkdirSync(tmp, {recursive:true});
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
  const frames = [];
  try {
    const page = await browser.newPage({baseURL, viewport:{width:1440,height:900}});
    const cdp = await page.context().newCDPSession(page);
    cdp.on('Page.screencastFrame', frame => {
      void cdp.send('Page.screencastFrameAck', {sessionId:frame.sessionId}).catch(()=>{});
      frames.push({time:frame.metadata.timestamp, data:frame.data});
    });
    await cdp.send('Page.startScreencast',{format:'jpeg',quality:86,maxWidth:1152,maxHeight:720});
    await page.goto('/?lang=es',{waitUntil:'domcontentloaded'});
    await page.locator('[data-triggers="7"]').waitFor();
    await page.waitForTimeout(400);
    const intro = Date.now()/1000;
    await page.waitForTimeout(1140);
    await page.evaluate(() => new Promise(resolve => {
      const target = document.querySelector('.folio-work').getBoundingClientRect().top;
      let start;
      function scroll(t) {
        start ??= t;
        const u = Math.min(1,(t-start)/2800);
        window.scrollTo(0, target * (1-Math.cos(Math.PI*u))/2);
        if (u < 1) requestAnimationFrame(scroll);
        else resolve();
      }
      requestAnimationFrame(scroll);
    }));
    await page.waitForTimeout(850);
    await page.locator('.folio-case').first().click();
    await page.locator('dialog[open]').waitFor();
    await page.waitForTimeout(1150);
    await page.keyboard.press('Escape');
    await page.locator('.folio-case:focus').waitFor();
    await page.waitForTimeout(700);
    await cdp.send('Page.stopScreencast');
    const nearest = frames.reduce((a,b)=>Math.abs(a.time-intro)<Math.abs(b.time-intro)?a:b);
    fs.writeFileSync(dir+'/identity.jpg',Buffer.from(nearest.data,'base64'));
    for (const [width,height] of [[1440,900],[390,844]]) {
      await page.setViewportSize({width,height});
      await page.locator('.folio-work').evaluate(el=>el.scrollIntoView());
      await page.waitForTimeout(650);
      await page.screenshot({path:dir+'/work-'+width+'.jpg',quality:88});
    }
  } finally { await browser.close(); }
  const manifest = frames.map(({time,data},i)=>{
    fs.writeFileSync(tmp+'/'+i+'.jpg', Buffer.from(data,'base64'));
    const duration = frames[i+1] ? frames[i+1].time-time : .6;
    return "file '"+i+".jpg'\nduration "+duration.toFixed(5);
  });
  fs.writeFileSync(tmp+'/frames.txt',manifest.join('\n')+'\n');
  const result = spawnSync(process.env.FFMPEG || 'ffmpeg', [
    '-loglevel','error','-y','-f','concat','-i',tmp+'/frames.txt',
    '-vf','fps=24,scale=1152:720','-pix_fmt','yuv420p','-c:v','libx264',
    '-crf','23','-movflags','+faststart',dir+'/experience.mp4',
  ],{stdio:'inherit'});
  if (result.status !== 0) throw result.error || Error('Encoding failed');
  console.log(frames.length,'Chrome frames');
}
capture().catch(e=>{console.error(e);process.exitCode=1});
