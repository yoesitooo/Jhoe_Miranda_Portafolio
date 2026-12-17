import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { gsap } from 'gsap'
import { payload } from 'private-data'

const variants = { A: 'Monolito', B: 'Falla', C: 'Erosión' }
const stages = ['Suspensión', 'Ensamblaje', 'Escultura', 'Separación', 'Umbral']
const views = [['front', 'Frente'], ['three-quarter', 'Tres cuartos'], ['profile', 'Perfil']]
const $ = selector => document.querySelector(selector)
document.title = 'Fragmented Identity · Estudio privado'
document.documentElement.lang = 'es'
document.body.innerHTML = `
<style>
*{box-sizing:border-box}
body{margin:0;background:#101111;color:#edece7;font:14px/1.45 system-ui}
main{max-width:1600px;margin:auto;padding:22px 4vw 6vh}
header,nav,section,footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
small,output,figcaption{font:12px/1.5 monospace;letter-spacing:.08em;text-transform:uppercase;color:#c3c6bd}
h1{font:normal clamp(32px,4vw,64px)/1 Georgia,serif;letter-spacing:-.045em;margin:6px 0}
button{background:transparent;color:inherit;cursor:pointer;border:1px solid #505150;font:inherit;padding:10px 14px}
button:hover{border-color:white}
button[aria-pressed=true],#play{background:#d6dccc;color:#111}
button:focus-visible,input:focus-visible{outline:2px solid #fff;outline-offset:3px}
#stage{width:100%;height:clamp(330px,62svh,960px);display:block;touch-action:none;cursor:grab;
background:radial-gradient(ellipse at 41% 34%,#303232 0%,#151717 47%,#090a0a 90%);margin:18px 0 10px}
#stage:active{cursor:grabbing}
input{width:100%;margin:16px 0;accent-color:#d6dccc;cursor:ew-resize}
#steps{display:grid;grid-template-columns:repeat(5,1fr);gap:0}
#steps button{padding:8px 0;border:0;border-top:1px solid #505150;text-align:left}
#steps button[aria-pressed=true]{border-color:#d6dccc;background:transparent;color:#d6dccc}
footer{margin-top:38px;padding:16px 0;border-top:1px solid #505150}
article{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
figure{margin:0}
img{width:100%;display:block;margin-bottom:8px}
@media(max-width:700px){article{grid-template-columns:1fr}button{padding:9px;font-size:13px}#steps button{font-size:10px;text-align:center}#steps small{display:block}main{padding:16px 3vw}}
</style>
<main>
<header><div><small>05 / Estudio privado</small><h1>Fragmented Identity</h1></div>
<nav aria-label="Escultura">${Object.entries(variants).map(([id,title])=>`<button data-variant="${id}">${id} · ${title}</button>`).join('')}</nav></header>
<canvas id="stage" aria-label="Escultura interactiva"></canvas>
<section><output id="status">Preparando piedra…</output>
<nav aria-label="Reproducción"><button id="play">Reproducir</button><button id="reverse">Reversa</button><button id="reset">Vista frontal</button></nav></section>
<input id="time" aria-label="Progreso de la secuencia" type="range" min="0" max="4" step="0.001" value="2">
<nav id="steps" aria-label="Estado">${stages.map((label,i)=>`<button><small>0${i+1}</small> ${label}</button>`).join('')}</nav>
<p>Arrastra para girar y usa la rueda para acercar. Cambia de variante en el mismo instante de la secuencia.</p>
<footer><small>Estudios de luz / Blender</small><span>Abre cada vista a tamaño completo</span></footer>
<article></article></main>`

const canvas = $('#stage')
const status = $('#status')
const slider = $('#time')
const steps = [...document.querySelectorAll('#steps button')]
const tabs = [...document.querySelectorAll('[data-variant]')]
const loader = new GLTFLoader()
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(31, 1, .05, 30)
const key = new T.DirectionalLight(0xfff3e1, 3.4)
key.castShadow = true
key.shadow.mapSize.set(1024,1024)
Object.assign(key.shadow.camera, { left:-1, right:1, top:1, bottom:-1, near:.1, far:9 })
key.shadow.camera.updateProjectionMatrix()
key.shadow.normalBias = .0025
key.shadow.bias = -.00015
const rim = new T.DirectionalLight(0xdbe4f2, 3.6)
rim.position.set(2,1.4,-2.1)
scene.add(key,rim,new T.HemisphereLight(0xe3e5ea,0x9e9587,.43))

// A small tileable volume keeps the grain attached to the stone as each shard turns.
const bytes = new Uint8Array(64**3)
let seed = 47
for(let i=0;i<bytes.length;i++) {
  seed = (Math.imul(seed,1664525)+1013904223)>>>0
  bytes[i] = seed>>>24
}
const grain = new T.Data3DTexture(bytes,64,64,64)
grain.format = T.RedFormat
grain.magFilter = grain.minFilter = T.LinearFilter
grain.wrapS = grain.wrapT = grain.wrapR = T.RepeatWrapping
grain.needsUpdate = true
const stone = new T.MeshStandardMaterial({ color:0x989795, roughness:.91 })
stone.onBeforeCompile = program => {
  program.uniforms.grain = {value:grain}
  program.vertexShader = 'varying vec3 rock;\n'+program.vertexShader.replace(
    '#include <begin_vertex>', '#include <begin_vertex>\nrock=position;')
  program.fragmentShader = 'varying vec3 rock; uniform highp sampler3D grain;\n'+program.fragmentShader.replace(
    '#include <color_fragment>', `
    float strata=texture(grain,rock*.75).r;
    float pores=texture(grain,rock*5.0).r;
    float grit=texture(grain,rock*2.5).r;
    diffuseColor.rgb *= .62+.25*strata+.28*grit+.25*pores-.31*smoothstep(.74,.94,pores);
    `).replace('#include <normal_fragment_maps>', `
    vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition);
    vec3 s=cross(dy,normal), t=cross(normal,dx);
    float det=dot(dx,s);
    float h=.00095*(pores+.8*grit);
    normal=normalize(normal-sign(det)*(dFdx(h)*s+dFdy(h)*t)/max(abs(det),1e-12));
    `)
}

let renderer, batch, current, parts = [], motion
let yaw=0, pitch=0, zoom=1
const clock={t:2}
const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const position=new T.Vector3(), rotation=new T.Quaternion(), matrix=new T.Matrix4()

function draw(){
  if(!batch || document.hidden) return
  const t=clock.t
  const exit=smooth(t,3,4)
  const spread=1-smooth(t,.12,1.85)+smooth(t,2.15,3.72)
  for(const p of parts){
    const progress=1-smooth(t,p.delay,1.25+p.delay)+smooth(t,2.08+p.delay,3.3+p.delay)
    if(progress===0){batch.setMatrixAt(p.id,p.home); continue}
    position.copy(p.origin).addScaledVector(p.ray,progress).lerp(p.gate,exit)
    rotation.copy(p.rotation).slerp(p.spin,progress).slerp(p.rotation,exit)
    batch.setMatrixAt(p.id,matrix.compose(position,rotation,p.scale))
  }
  const angle=yaw-.6*(1-smooth(t,0,2))+.73*smooth(t,2,3.5)*(1-exit)
  const distance=(2.29+spread*1.14-.6*exit)*Math.max(1,.91/camera.aspect)*zoom
  camera.position.setFromSphericalCoords(distance,Math.PI/2-pitch,angle)
  camera.lookAt(0,0,0)
  key.position.set(-3.7+1.35*spread,2.1,1.65+spread)
  key.intensity=3.55-.9*spread
  renderer.render(scene,camera)
  canvas.dataset.calls=renderer.info.render.calls
  canvas.dataset.triangles=renderer.info.render.triangles
  slider.value=t
  steps.forEach((button,i)=>button.setAttribute('aria-pressed',String(Math.round(t)===i)))
}

function stop(){
  motion?.kill()
  motion=null
  $('#play').textContent='Reproducir'
}
function seek(t){stop();clock.t=t;draw()}
function run(back){
  if(motion && !back){stop();return}
  stop()
  const end=back?0:4
  if(clock.t===end || (!back && clock.t===2)) clock.t=4-end
  $('#play').textContent='Pausar'
  motion=gsap.to(clock,{t:end,duration:Math.abs(end-clock.t)*3.6,ease:'none',onUpdate:draw,onComplete:stop})
}
$('#play').onclick=()=>run(false)
$('#reverse').onclick=()=>run(true)
slider.oninput=()=>seek(Number(slider.value))
steps.forEach((button,i)=>button.onclick=()=>seek(i))
$('#reset').onclick=()=>{yaw=pitch=0;zoom=1;seek(2)}
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId)) return
  yaw-=e.movementX*.009
  pitch=T.MathUtils.clamp(pitch+e.movementY*.009,-1.45,1.45)
  draw()
}
canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.48,2)
  draw()
},{passive:false})
document.onvisibilitychange=()=>{motion?.paused(document.hidden);draw()}

function release(){
  if(batch){scene.remove(batch);batch.dispose();batch=null}
  parts=[]
}
async function select(id){
  stop()
  current=id
  tabs.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.variant===id)))
  $('article').innerHTML=views.map(([file,caption])=>{
    const path=id+'-'+file+'.png'
    return `<figure><a href="${path}" target="_blank" rel="noopener"><img src="${path}" alt="${caption} de ${variants[id]}"></a><figcaption>${id} / ${caption}</figcaption></figure>`
  }).join('')
  if(!renderer){status.textContent='WebGL no disponible · Consulta los renders';return}
  status.textContent='Cargando…'
  const data=Uint8Array.from(atob(payload[id]),c=>c.charCodeAt(0))
  const model=(await loader.parseAsync(data.buffer,'')).scene
  if(id!==current)return
  release()
  const bounds=new T.Box3().setFromObject(model,true)
  const size=bounds.getSize(new T.Vector3())
  const center=bounds.getCenter(new T.Vector3())
  const scale=1/Math.max(size.x,size.y,size.z)
  const normalize=new T.Matrix4().makeScale(scale,scale,scale)
    .multiply(new T.Matrix4().makeTranslation(-center.x,-center.y,-center.z))
  const meshes=[]
  let vertices=0,indices=0
  model.traverse(m=>{
    if(!m.isMesh)return
    meshes.push(m)
    vertices+=m.geometry.attributes.position.count
    indices+=m.geometry.index?.count||0
    if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals()
  })
  batch=new T.BatchedMesh(meshes.length,vertices,indices,stone)
  batch.frustumCulled=batch.perObjectFrustumCulled=batch.sortObjects=false
  batch.castShadow=batch.receiveShadow=true
  scene.add(batch)
  parts=meshes.map((m,i)=>{
    const home=normalize.clone().multiply(m.matrixWorld)
    const origin=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3()
    home.decompose(origin,rotation,scale)
    const a=i*2.39996
    const ray=origin.clone().normalize().multiplyScalar(.22+.13*Math.cos(a))
    ray.x+=.22*Math.sin(a)
    ray.y+=.1*Math.cos(a)
    const spin=rotation.clone().multiply(new T.Quaternion().setFromEuler(
      new T.Euler(Math.sin(a),.78*Math.cos(a),.65*Math.sin(a*2))))
    // Two receding rows leave a central aperture for a future architectural cut.
    const gate=new T.Vector3((origin.x<0?-1:1)*.48,origin.y*1.8,-(i%7)*.32)
    const id=batch.addInstance(batch.addGeometry(m.geometry))
    m.geometry.dispose()
    m.material.dispose()
    return {id,home,origin,rotation,scale,ray,spin,gate,delay:.29+.28*Math.sin(a)}
  })
  status.textContent=`${id} / ${variants[id]} · ${parts.length} piezas`
  draw()
}
function load(id){
  select(id).catch(error=>{
    console.error(error)
    status.textContent='No se pudo abrir la geometría · Consulta los renders'
  })
}
tabs.forEach(button=>button.onclick=()=>load(button.dataset.variant))
try{
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  const resize=()=>{
    camera.aspect=canvas.clientWidth/canvas.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    draw()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  canvas.addEventListener('webglcontextlost',()=>{stop();status.textContent='WebGL interrumpido'})
  canvas.addEventListener('webglcontextrestored',()=>load(current))
}catch(error){console.error(error)}
window.addEventListener('pagehide',e=>{
  if(e.persisted)return
  stop();release();grain.dispose();stone.dispose();key.shadow.dispose();renderer?.dispose()
})
load('A')
