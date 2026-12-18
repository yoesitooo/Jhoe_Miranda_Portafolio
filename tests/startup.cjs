// Local release tests. New browser per cold sample. No traces or images persisted.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const url = process.env.BASE_URL || 'http://127.0.0.1:5187'
assert.equal(new URL(url).hostname, '127.0.0.1')
const headed = process.argv.includes('--headed')
const soak = process.argv.includes('--soak')

async function run(limited, width, repeat){
  const browser = await chromium.launch({channel:'chrome',headless:!headed,args:['--enable-precise-memory-info']})
  try{
    const page = await browser.newPage({viewport:{width,height:width===390?844:900},
      isMobile:width===390,hasTouch:width===390,deviceScaleFactor:width===390?2:1})
    const errors=[]
    page.on('pageerror', e=>errors.push(e.message))
    const cdp=await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
    if(limited)await cdp.send('Network.emulateNetworkConditions',{
      offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'})
    await page.addInitScript(()=>{
      window.stats={lcp:0,cls:0,long:[],ready:0}
      for(const type of ['longtask','layout-shift','largest-contentful-paint']){
        new PerformanceObserver(list=>{
          for(const e of list.getEntries()){
            if(type==='longtask')stats.long.push([Math.round(e.startTime),Math.round(e.duration)])
            if(type==='layout-shift'&&!e.hadRecentInput)stats.cls+=e.value
            if(type==='largest-contentful-paint')stats.lcp=Math.round(e.startTime)
          }
        }).observe({type,buffered:true})
      }
      const watch=new MutationObserver(()=>{
        if(document.querySelector('canvas[data-calls]')){
          stats.ready=Math.round(performance.now());watch.disconnect()
        }
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['data-calls']})
    })
    await page.goto(url+'/?lang=es',{waitUntil:'commit'})
    await page.waitForSelector('.journey',{state:'attached',timeout:45000})
    const result=await page.evaluate(async limited=>{
      const rail=document.querySelector('.journey')
      const start=performance.now()
      const bound=rail.getBoundingClientRect().bottom-innerHeight
      let last=start, worst=0, frames=0
      const states=new Set()
      const duration=limited?12000:5200
      do{
        const now=await new Promise(requestAnimationFrame)
        worst=Math.max(worst,now-last);last=now;frames++
        const u=Math.min(1,(now-start)/duration)
        scrollTo(0,bound*(1-Math.abs(1-2*u)))
        states.add(document.querySelector('canvas')?.dataset.shot||'poster')
      }while(last-start<duration)
      return {start:Math.round(start),worst:Math.round(worst),frames,states:[...states]}
    },limited)
    await page.waitForSelector('canvas[data-shot="identity"]',{timeout:45000})
    await page.waitForTimeout(600)
    const data=await page.evaluate(()=>({...stats,cls:+stats.cls.toFixed(4),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime)}))
    console.log('cold',JSON.stringify({width,limited,repeat,headed,...result,...data}))
    if(soak){
      const samples=[]
      const gpu=[]
      const monitor=spawn('C:/Windows/System32/nvidia-smi.exe',['--query-gpu=utilization.gpu,memory.used','--format=csv,noheader,nounits','-l','1'],{windowsHide:true})
      monitor.stdout.on('data',buf=>{for(const line of buf.toString().trim().split('\n')){
        const pair=line.split(',').map(Number)
        if(pair.length===2)gpu.push(pair)
      }})
      try{
        for(let cycle=0;cycle<15;cycle++){
          await page.evaluate(async()=>{
            const start=performance.now()
            const end=document.documentElement.scrollHeight-innerHeight
            while(true){
              const now=await new Promise(requestAnimationFrame)
              const t=Math.min(1,(now-start)/10000)
              scrollTo(0,end*(.5-.5*Math.cos(2*Math.PI*t)))
              if(t>=1)break
            }
          })
          // Keep detached canvas references out of the browser automation world.
          const released=await page.evaluate(async()=>{
            const old=document.querySelector('canvas')
            document.querySelector('input[value=professional]').click()
            await new Promise(resolve=>setTimeout(resolve,250))
            if(old.isConnected)throw Error('Canvas still attached')
            const result=JSON.parse(old.dataset.released)
            document.querySelector('input[value=experience]').click()
            return result
          })
          assert.deepEqual(released,{geometries:0,textures:0})
          await page.waitForTimeout(1300)
          assert.ok(await page.evaluate(()=>document.querySelector('canvas')?.dataset.calls))
          await cdp.send('HeapProfiler.collectGarbage')
          const m=await cdp.send('Memory.getDOMCounters')
          samples.push([+(await page.evaluate(()=>performance.memory.usedJSHeapSize/1e6)).toFixed(2),m.nodes,m.jsEventListeners])
          console.log('cycle',cycle+1,samples.at(-1))
        }
      }finally{
        monitor.kill()
        const span=i=>[Math.min(...gpu.map(p=>p[i])),Math.max(...gpu.map(p=>p[i]))]
        console.log('nvidia-smi system samples',gpu.length,'GPU %',span(0),'VRAM MiB',span(1))
      }
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
;(async()=>{
  if(soak)return run(false,1440,1)
  for(const width of headed?[1440]:[1440,390]){
    for(let i=1;i<=2;i++)await run(false,width,i)
    if(!headed)await run(true,width,1)
  }
})().catch(error=>{ console.error(error); process.exitCode=1 })
