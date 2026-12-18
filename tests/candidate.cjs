// Only capture the public preview. Refuse personal assets even on loopback.
const { chromium } = require('playwright-core')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const dir = 'docs/phase-07/screens'
fs.mkdirSync(dir, {recursive:true})
;(async()=>{
  const b = await chromium.launch({channel:'chrome'})
  try {
    for (const [w,h] of [[1440,900],[768,1024],[390,844]]) {
      const p = await b.newPage({viewport:{width:w,height:h},serviceWorkers:'block'})
      await p.route('**/*', route=>{
        const url = new URL(route.request().url())
        return url.origin==='http://127.0.0.1:4173' && !/\.glb$/i.test(url.pathname)
          ? route.continue() : route.abort()
      })
      await p.goto('http://127.0.0.1:4173/?lang=es',{waitUntil:'domcontentloaded'})
      await p.waitForSelector('canvas[data-calls]')
      await p.waitForSelector('.study .forms')
      assert.match(await p.locator('.study').textContent(),/Escultura provisional/)
      await p.evaluate(()=>document.fonts.ready)
      await p.waitForTimeout(1300)
      async function shot(name){
        await p.waitForTimeout(800)
        await p.screenshot({path:dir+'/'+w+'-'+name+'.jpg',quality:87})
      }
      for (const t of [0,.35,.5,.66,.86,'.folio-work','.trajectory','.connection']){
        await p.evaluate(t=>{
          const rail=document.querySelector('.journey')
          const hero=rail.querySelector('.folio')
          const start=scrollY+rail.getBoundingClientRect().top-parseFloat(getComputedStyle(hero).top)
          scrollTo(0,typeof t==='number'?start+t*(rail.offsetHeight-hero.offsetHeight):
            document.querySelector(t).getBoundingClientRect().top+scrollY-75)
        },t)
        await shot(typeof t==='number'?t:t.slice(1))
      }
      await p.evaluate(()=>scrollTo(0,0))
      await p.locator('input[value=professional]').check()
      await shot('professional')
      for (const path of ['proyectos','experiencia']){
        await p.goto('http://127.0.0.1:4173/'+path+'?lang=es')
        await shot(path)
      }
      await p.close()
      console.log('public',w)
    }
  } finally {await b.close()}
})().catch(error=>{ console.error(error); process.exitCode=1 })
