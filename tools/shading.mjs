// Precompute the editorial ink ramps so the first scroll does not trigger
// Chrome's GPU gradient raster pipeline. Run with Node 24 after changing ink.
import { crc32, deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const uint = n => { const b=Buffer.alloc(4); b.writeUInt32BE(n); return b }
function chunk(type, payload=Buffer.alloc(0)) {
  const data=Buffer.concat([Buffer.from(type),payload])
  return Buffer.concat([uint(payload.length),data,uint(crc32(data))])
}
function ramp(t, start, end) {
  return Math.max(0, Math.min(1, (t-start)/(end-start)))
}
function shade(name, w, h, opacity) {
  const header=Buffer.concat([uint(w),uint(h),Buffer.from([8,4,0,0,0])])
  const rows=Buffer.alloc(h*(1+w*2))
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*(1+w*2)+1+x*2
    rows[i]=16
    rows[i+1]=Math.round(255*opacity((x+.5)/w,(y+.5)/h))
  }
  writeFileSync(new URL('../src/pages/'+name+'.png', import.meta.url), Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND')
  ]))
}

shade('edges',256,256,(x,y)=>1-ramp(x,.02,.17)*ramp(x,.98,.84)*ramp(y,.02,.16)*ramp(y,.98,.80))
shade('lower',1,256,(_,y)=>.76*ramp(y,.02,.59)+.24*ramp(y,.59,.92))
shade('lower-tablet',1,256,(_,y)=>.88*ramp(y,0,.52)+.12*ramp(y,.52,.87))
shade('corner',256,256,(x,y)=>{
  const r=Math.hypot((x-.92)/.70,(y-1)/.94)
  return .9*ramp(r,1,.61)+.1*ramp(r,.61,.20)
})
