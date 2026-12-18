// Deterministic 30 Hz export from the real Experience canvas, without external requests.
const {chromium}=require('playwright-core')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const vault=fs.realpathSync('../PortfolioAssets/mask-film')
if(path.relative(process.cwd(),vault).split(path.sep)[0]!=='..')throw Error('Private directory required')
async function capture(){
  const b=await chromium.launch({channel:'chrome'})
  let encoder
  try{
    const p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1.25})
    await p.goto('http://127.0.0.1:5185/?lang=es')
    await p.waitForSelector('canvas[data-calls]')
    await p.addStyleTag({content:'.stage-surface{width:1024px!important;height:816px!important;position:fixed!important;top:0!important;left:0!important;}'})
    await p.waitForTimeout(500)
    encoder=spawn(process.env.FFMPEG,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',path.join(vault,'Identity.mp4')],{stdio:['pipe','ignore','inherit']})
    const done=once(encoder,'close')
    for(let frame=0;frame<480;frame++){
      const data=await p.evaluate(frame=>{
        const input=document.querySelector('.study input')
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,frame/479)
        input.dispatchEvent(new Event('input',{bubbles:true}))
        const canvas=document.querySelector('.study canvas')
        const rgb=canvas.toDataURL('image/jpeg',.97).split(',')[1]
        if(frame%60!==0&&frame!==479)return {rgb}
        const check=document.createElement('canvas')
        check.width=320;check.height=256
        const ctx=check.getContext('2d')
        ctx.drawImage(canvas,0,0,320,256)
        const pixels=ctx.getImageData(0,0,320,256).data
        let lit=0,edge=0,white=0
        for(let i=0;i<pixels.length;i+=4){
          if(pixels[i]>245)white++
          if(pixels[i]<35)continue
          lit++
          const x=i/4%320,y=Math.floor(i/1280)
          if(x<2||x>317||y<2||y>253)edge++
        }
        return {rgb,metrics:[canvas.width,canvas.height,lit,edge,white]}
      },frame)
      if(data.metrics){
        console.log(frame,data.metrics)
        assert.ok(data.metrics[2]>100)
      }
      if(!encoder.stdin.write(Buffer.from(data.rgb,'base64')))await once(encoder.stdin,'drain')
    }
    encoder.stdin.end()
    assert.equal((await done)[0],0)
  }finally{encoder?.stdin.end();await b.close()}
}
capture().catch(error=>{ console.error(error); process.exitCode=1 })
