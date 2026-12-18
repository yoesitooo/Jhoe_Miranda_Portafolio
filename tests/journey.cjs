// Local isolated measurement. No trace, photograph or frame leaves the browser process as an image.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:5186';
const widths = process.env.WIDTH ? [Number(process.env.WIDTH)] : [1440, 390];
assert.equal(new URL(baseURL).hostname,'127.0.0.1');
const headed = process.argv.includes('--headed');
const control = process.argv.includes('--control');
const pct = (a, q) => [...a].sort((x,y) => x-y)[Math.max(0, Math.ceil(a.length*q)-1)];
const ms = n => +n.toFixed(2);

async function measure(browser, width) {
  const context = await browser.newContext({
    baseURL, viewport: {width, height: width===1440?900:844},
    isMobile: width<720, hasTouch: width<720, deviceScaleFactor: width<720?2:1,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    const observe = () => {
      window.tasks = [];
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) window.tasks.push([e.startTime,e.duration]);
      }).observe({type:'longtask',buffered:true});
    };
    await page.addInitScript(observe);
    if (control) {
      await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><div class="study" style="height:330vh;background:linear-gradient(#111,#ddd)"><canvas data-calls="0"></canvas></div>');
      await page.evaluate(observe);
    } else {
      await page.goto('/?lang=es', {waitUntil:'domcontentloaded'});
    }
    await page.locator('.study canvas[data-calls]').waitFor({timeout:10000});
    const info = await page.evaluate(() => {
      const gl = document.querySelector('.study canvas').getContext('webgl2');
      return {
        gpu: gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
        width:innerWidth, height:innerHeight, dpr:devicePixelRatio, journey:!!document.querySelector('.journey')
      };
    });
    console.log(info);
    assert.match(info.gpu,/RTX 4060/);
    const cdp = await context.newCDPSession(page);
    await page.waitForTimeout(1200);
    const events = [];
    cdp.on('Tracing.dataCollected', e => events.push(...e.value));
    const end = new Promise(resolve => cdp.once('Tracing.tracingComplete',resolve));
    await cdp.send('Tracing.start', {categories: '-*,disabled-by-default-devtools.timeline.frame,blink.user_timing', transferMode:'ReportEvents'});
    const samples = await page.evaluate(async () => {
      const canvas=document.querySelector('.study canvas');
      const host=canvas.parentElement;
      const rail=document.querySelector('.journey');
      const span=rail ? rail.getBoundingClientRect().bottom+scrollY-innerHeight : innerHeight*2;
      let sample;
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      const results=[];
      for (const [name,duration,path] of [
        ['forward',6000,x=>x],
        ['reverse',4000,x=>1-x],
        ['rapid',3600,x=>1-Math.abs(1-(x*6)%2)],
      ]) {
        let start=await frame(), last=start;
        const deltas=[];
        performance.mark(name+'-start');
        while(true) {
          const t=await frame();
          const progress=Math.min(1,(t-start)/duration);
          scrollTo({top:span*path(progress),behavior:'instant'});
          const cpu = canvas.dataset.sample !== sample ? +canvas.dataset.renderMs : undefined;
          sample=canvas.dataset.sample;
          deltas.push({cpu,dt:t-last,calls:+canvas.dataset.calls,heap:performance.memory.usedJSHeapSize/1e6,
            progress:Number(host.dataset.progress || 0),shot:canvas.dataset.shot||'identity',dpr:canvas.dataset.ratio,mem:canvas.dataset.memory});
          last=t;
          if(progress>=1)break;
        }
        performance.mark(name+'-end');
        results.push({name,deltas,start,last});
      }
      await new Promise(resolve=>setTimeout(resolve,100));
      return {results,tasks:window.tasks};
    });
    await cdp.send('Tracing.end');
    await end;
    assert.deepEqual(errors,[]);
    const mark = name=>events.find(e=>e.name===name).ts;
    const stats = values=>[.5,.95,.99].map(q=>ms(pct(values,q)));
    const {tasks,results}=samples;
    console.log('warmup long tasks',tasks.filter(([t])=>t<results[0].start).map(e=>e[1]));
    const all=results.flatMap(s=>s.deltas);
    for (const {name,deltas,start,last} of results) {
      const lo=mark(name+'-start'),hi=mark(name+'-end');
      const pid=events.find(e=>e.name===name+'-start').pid;
      const slice=events.filter(e=>e.pid===pid&&e.ts>=lo&&e.ts<hi);
      const swaps=[...new Set(slice.filter(e=>e.name==='SwapEndToPresentationCompositorFrame'&&e.ph==='e')
        .map(e=>e.ts))].sort((a,b)=>a-b);
      const dropped=slice.filter(e=>e.name==='DroppedFrame');
      const present=swaps.slice(1).map((s,i)=>(s-swaps[i])/1000);
      assert.ok(present.length>0,'No presentation events');
      console.log(name, JSON.stringify({
        rAF:ms(1000*deltas.length/(last-start)),dt:stats(deltas.map(f=>f.dt)),
        compositor:ms(1e6*swaps.length/(hi-lo)),present:stats(present),n:swaps.length,
        dropped:dropped.length,partial:dropped.filter(e=>e.args.hasPartialUpdate).length,
        dropMs:dropped.slice(0,16).map(e=>Math.round((e.ts-lo)/1000)),
        worstMs:ms(Math.max(...present)),
        long:tasks.filter(([t])=>t>=start&&t<last).map(e=>[ms(e[0]-start),e[1]]),
        jsMB:ms(Math.max(...deltas.map(f=>f.heap))),
        calls:Math.max(...deltas.map(f=>f.calls)),
        shots:[...new Set(deltas.map(f=>f.shot))],
        progress:ms(Math.max(...deltas.map(f=>f.progress))),
      }));
    }
    for (const shot of new Set(all.map(f=>f.shot))) {
      const frames=all.filter(f=>f.shot===shot);
      const cpu=frames.map(f=>f.cpu).filter(Number.isFinite);
      console.log(shot, JSON.stringify({
        cpu:cpu.length ? stats(cpu) : null, cpuSamples:cpu.length,
        n:frames.length, dt:stats(frames.map(f=>f.dt)), calls:Math.max(...frames.map(f=>f.calls)),
        dpr:[...new Set(frames.map(f=>f.dpr))], memory:[...new Set(frames.map(f=>f.mem))].slice(-3),
      }));
    }
    if(info.journey){
      for(const shot of ['identity','gate','infrastructure','threads','intelligence']){
        assert.ok(all.some(x=>x.shot===shot), 'Missing shot '+shot);
      }
      assert.equal(await page.locator('.study').getAttribute('data-status'),'ready');
    }
  } finally {await context.close()}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:!headed,args:['--enable-precise-memory-info']});
  try {
    console.log('Chrome',browser.version(),control?'control':baseURL);
    for(const width of widths) await measure(browser,width);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
