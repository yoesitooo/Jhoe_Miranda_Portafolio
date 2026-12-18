// Smoke-test without storing personal screenshots or transferring geometry.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const baseURL='http://127.0.0.1:5187'
async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,600],[568,320]]){
      const page=await browser.newPage({baseURL,viewport:{width,height}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.on('console',m=>{if(/WebGL: INVALID|GL_INVALID|Shader Error/.test(m.text()))errors.push(m.text())})
      const files=[]
      page.on('request',req=>{if(req.url().endsWith('.glb'))files.push(req.url())})
      const alt=width===768
      await page.goto(alt?'/?pieces=21&lang=en':'/?lang=es',{waitUntil:'domcontentloaded'})
      const canvas=page.locator('canvas[data-shot]')
      // On short landscape screens the stage begins below the fold.
      if(height<540)await page.locator('.stage-surface').scrollIntoViewIfNeeded()
      await canvas.waitFor()
      assert.deepEqual(files,[baseURL+'/study'+(alt?'21':'14')+'.glb'])
      await page.waitForTimeout(800)
      for(const [t,shot] of [[.2,'identity'],[.35,'gate'],[.5,'infrastructure'],[.66,'threads'],[.87,'intelligence'],[.5,'infrastructure'],[0,'identity']]){
        await page.evaluate(progress=>{
          const rail=document.querySelector('.journey')
          const hero=rail.querySelector('.folio')
          const start=scrollY+rail.getBoundingClientRect().top-parseFloat(getComputedStyle(hero).top)
          scrollTo(0,start+progress*(rail.offsetHeight-hero.offsetHeight))
        },t)
        await page.waitForSelector('canvas[data-shot="'+shot+'"]',{timeout:4500})
        await page.waitForTimeout(360)
        if(t>.4){
          const rect=await canvas.boundingBox()
          const visible=Math.min(rect.y+rect.height,height)-Math.max(rect.y,0)
          assert.ok(visible>Math.min(rect.height,height)*.5,width+' canvas clipped '+visible)
        }
      }
      await page.locator('.stage-surface').scrollIntoViewIfNeeded()
      await page.waitForTimeout(500)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      const old=await canvas.elementHandle()
      await canvas.evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
      await page.waitForSelector('[data-status=lost]')
      assert.deepEqual(JSON.parse(await old.getAttribute('data-released')),{textures:0,geometries:0})
      await page.locator('.study figcaption > button').click()
      await canvas.waitFor()
      await page.emulateMedia({reducedMotion:'reduce'})
      await canvas.waitFor({state:'detached'})
      await page.locator('.study img').evaluate(img=>img.decode())
      await page.evaluate(()=>localStorage.setItem('portfolio.mode','professional'))
      files.length=0
      await page.reload()
      await page.emulateMedia({reducedMotion:'no-preference'})
      await page.waitForSelector('.folio--professional')
      assert.equal(await page.locator('canvas').count(),0)
      assert.equal(files.length,0)
      assert.deepEqual(errors,[])
      console.log('PASS continuity',width,height)
      await page.close()
    }
  }finally{await browser.close()}
}
run().catch(error=>{ console.error(error); process.exitCode=1 })
