// Chrome production preview only. Keep the zoom profile isolated from the owner's browser.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { headers } = require('../vercel.json');
const { stack } = require('../src/content/data.ts');

const origin = 'http://127.0.0.1:4173';
const routes = ['/', '/proyectos', '/experiencia', '/certificados', '/educacion', '/investigacion', '/contacto'];
const policy = Object.fromEntries(headers[0].headers.map(({key, value}) => [key.toLowerCase(), value]));

function inspect() {
  // WCAG relative luminance of the text tokens on each opaque surface, before compositing.
  const style = getComputedStyle(document.querySelector('.portfolio'));
  function luminance(token) {
    const components = style.getPropertyValue('--'+token).trim().slice(1).match(/../g)
      .map(hex => parseInt(hex, 16) / 255)
      .map(s => s <= .04045 ? s/12.92 : ((s+.055)/1.055)**2.4);
    return components[0]*.2126 + components[1]*.7152 + components[2]*.0722;
  }
  const contrasts = ['fg','fg-1','fg-2','fg-3','fg-4','accent'].flatMap(fg =>
    ['bg','bg-1','bg-2','bg-3'].map(bg => {
      const a = luminance(fg), b = luminance(bg);
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    }));
  const links = [...document.links];
  const unsafe = links.filter(a => !['https:','mailto:','tel:'].includes(a.protocol) && a.origin !== location.origin ||
    a.target === '_blank' && !a.relList.contains('noopener'));
  return {
    links: links.length,
    unsafe: unsafe.length,
    ratio: Math.min(...contrasts),
    overflow: document.documentElement.scrollWidth-innerWidth,
    nested: document.querySelectorAll(':is(a,button,[role=button]) :is(a,button,input,[role=button])').length,
    heading: document.querySelectorAll('main h1').length,
    missingAlt: document.querySelectorAll('img:not([alt])').length
  };
}

async function run(profile) {
  fs.mkdirSync(profile+'/Default');
  const level = Math.log(2)/Math.log(1.2);
  fs.writeFileSync(profile+'/Default/Preferences',JSON.stringify({
    partition: { default_zoom_level: {x:level}, per_host_zoom_levels:{x:{'127.0.0.1':level}} }
  }));
  const ctx = await chromium.launchPersistentContext(profile,{
    channel:'chrome', viewport:null, headless:!process.argv.includes('--headed'),
    args:['--window-size=1440,900','--force-device-scale-factor=1']
  });
  try {
    const page=ctx.pages()[0];
    const errors=[];
    page.setDefaultTimeout(8000);
    page.on('pageerror',e=>errors.push(e.message));
    // Apply proposed Vercel headers locally. No Vercel deployment is touched.
    await page.route(origin+'/**',async route=>{
      if(route.request().resourceType()!=='document') return route.continue();
      const response=await route.fetch();
      await route.fulfill({response,headers:{...response.headers(),...policy}});
    });
    await page.addInitScript(()=>{
      window.cspFailures=[];
      document.addEventListener('securitypolicyviolation',e=>window.cspFailures.push(e.effectiveDirective));
    });
    const cdp=await ctx.newCDPSession(page);
    await cdp.send('Accessibility.enable');
    await page.goto(origin+'/?lang=es',{waitUntil:'domcontentloaded'});
    const screen=await page.evaluate(()=>[outerWidth,innerWidth,devicePixelRatio,visualViewport.scale]);
    console.log('200% actual Chrome zoom',screen);
    assert.equal(screen[2],2);
    assert.equal(screen[3],1);
    assert.ok(Math.abs(screen[0]-screen[1]*2)<60);
    await page.keyboard.press('Tab');
    await page.locator('.mast-skip:focus').waitFor();
    await page.keyboard.press('Enter');
    await page.locator('main:focus').waitFor();
    await page.locator('.tag-toggle').press('Enter');
    assert.equal(await page.locator('.tag-carousel.is-static li').count(),stack.length);
    await page.keyboard.press('Enter');
    await page.locator('.tag-carousel[aria-hidden=true]').waitFor();
    await page.locator('.mast-toggle').press('Enter');
    await page.locator('dialog[open] .doc-dialog__close:focus').waitFor();
    await page.keyboard.press('Tab');
    await page.locator('dialog nav a:focus').waitFor();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.locator('main:focus .project-card').first().waitFor();
    await page.locator('.project-card').first().press('Enter');
    await page.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.project-card:focus').waitFor();
    assert.deepEqual(await page.evaluate(()=>window.cspFailures),[]);
    let total=0;
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const lang of ['es','en']){
      for(const mode of ['experience','professional']){
        await page.evaluate(m=>localStorage.setItem('portfolio.mode',m),mode);
        let min=Infinity;
        for(const path of routes){
          await page.goto(origin+path+'?lang='+lang,{waitUntil:'domcontentloaded'});
          await page.locator('html[lang='+lang+'] .portfolio[data-mode='+mode+'] main h1').first().waitFor();
          const result=await page.evaluate(inspect);
          total+=result.links;
          min=Math.min(min,result.ratio);
          assert.equal(result.heading,1,path);
          assert.equal(result.unsafe+result.nested+result.missingAlt,0,path+JSON.stringify(result));
          assert.ok(result.overflow<=1,path+' overflow '+result.overflow);
          const {nodes}=await cdp.send('Accessibility.getFullAXTree');
          const active=nodes.filter(n=>!n.ignored);
          const unnamed=active.filter(n=>['button','link','radio'].includes(n.role.value)&&!n.name?.value);
          assert.equal(unnamed.length,0,path+' unnamed controls');
          assert.ok(active.some(n=>n.role.value==='main'));
          if(path==='/certificados'||path==='/educacion'){
            await page.locator('.cred-card').first().press('Space');
            await page.locator('dialog[open]').waitFor();
            await page.keyboard.press('Escape');
            await page.locator('.cred-card:focus').waitFor();
          }
          assert.deepEqual(await page.evaluate(()=>window.cspFailures),[],path);
        }
        console.log(lang,mode,'minimum opaque contrast',min.toFixed(2));
        assert.ok(min>=4.5);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS 28 route/mode/language combinations, '+total+' link instances, focus, AX tree, local CSP');
  }finally{await ctx.close()}
}
const temporary = fs.mkdtempDisposableSync('node_modules/.zoom-');
run(temporary.path).finally(()=>temporary.remove()).catch(e=>{console.error(e);process.exitCode=1});
