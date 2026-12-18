const {chromium}=require('playwright-core')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {realpathSync}=require('node:fs')
const {resolve,relative}=require('node:path')
const assert=require('node:assert/strict')

// Record actual Chrome frames separately from timing measurements.
async function capture(){
  const vault=realpathSync('../PortfolioAssets/mask-film')
  assert.ok(relative(process.cwd(),vault).startsWith('..'))
  const browser=await chromium.launch({channel:'chrome'})
  const frames=[]
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}})
    const cdp=await p.context().newCDPSession(p)
    cdp.on('Page.screencastFrame',f=>{
      void cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId})
      frames.push({time:f.metadata.timestamp,data:Buffer.from(f.data,'base64')})
    })
    await cdp.send('Page.startScreencast',{format:'jpeg',quality:90})
    await p.goto('http://127.0.0.1:5187/?lang=es',{waitUntil:'domcontentloaded'})
    await p.waitForSelector('canvas[data-shot=identity]')
    await p.waitForTimeout(1500)
    const shots=await p.evaluate(async()=>{
      const seen=new Set()
      const canvas=document.querySelector('canvas')
      const span=document.querySelector('.journey').getBoundingClientRect().bottom-innerHeight
      const tail=document.documentElement.scrollHeight-innerHeight
      for(const [target,duration] of [[span*.21,3800],[span*.21,750],[span*.51,4300],[span*.95,6000],[tail,8000],[tail,1000],[span*.84,3300],[0,7500]]){
        const y=scrollY
        await new Promise(resolve=>{
          let start
          function tick(t){
            start??=t
            const u=Math.min(1,(t-start)/duration)
            scrollTo(0,y+(target-y)*(.5-.5*Math.cos(u*Math.PI)))
            seen.add(canvas.dataset.shot)
            if(u<1)requestAnimationFrame(tick)
            else resolve()
          }
          requestAnimationFrame(tick)
        })
      }
      return [...seen]
    })
    assert.equal(shots.length,5)
    await p.waitForTimeout(750)
    await cdp.send('Page.stopScreencast')
  }finally{await browser.close()}
  const ff=spawn(process.env.FFMPEG,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-preset','fast','-movflags','+faststart',resolve(vault,'Journey07.mp4')],{stdio:['pipe','ignore','inherit']})
  const done=once(ff,'close')
  let i=0
  for(let t=frames[0].time;t<frames.at(-1).time;t+=1/30){
    while(i+1<frames.length&&frames[i+1].time<=t)i++
    if(!ff.stdin.write(frames[i].data))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  assert.equal((await done)[0],0)
  console.log('Captured frames',frames.length)
}
capture().catch(error=>{ console.error(error); process.exitCode=1 })
