import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gsap} from 'gsap'
import {basalt} from './material.js'
import {isModalOpen,MODAL_EVENT} from '../../src/lib/modal'

export async function start(canvas,slider,count,signal,playing){
  const res=await fetch('/study'+count+'.glb',{signal})
  if(!res.ok)throw Error('Study unavailable')
  const model=(await new GLTFLoader().parseAsync(await res.arrayBuffer(),'')).scene
  signal.throwIfAborted()
  model.updateMatrixWorld()
  const meshes=model.children.filter(m=>m.isMesh)
  if(meshes.length!==count)throw Error('Unexpected mesh count')
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.3))
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.05,20)
  scene.background=new T.Color(0x101010)
  const key=new T.DirectionalLight(0xfff4e8,3)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-1,right:1,top:1,bottom:-1,near:.1,far:9})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1024,1024)
  key.shadow.normalBias=.0017
  const rim=new T.DirectionalLight(0xd4dfed,2)
  rim.position.set(1,.7,-1)
  scene.add(key,rim,new T.HemisphereLight(0xe3e6ef,0xb9a58e,.32))
  const {stone,grain}=basalt()
  const sum=fn=>meshes.reduce((n,m)=>n+fn(m.geometry),0)
  const batch=new T.BatchedMesh(count,sum(g=>g.attributes.position.count),sum(g=>g.index.count),stone)
  batch.castShadow=batch.receiveShadow=true
  batch.frustumCulled=batch.perObjectFrustumCulled=batch.sortObjects=false
  scene.add(batch)
  const V=T.Vector3,Q=T.Quaternion
  const parts=meshes.map((mesh,i)=>{
    const home=mesh.matrixWorld.clone()
    const id=batch.addInstance(batch.addGeometry(mesh.geometry))
    mesh.geometry.dispose()
    mesh.material.dispose()
    const origin=new V(),rotation=new Q(),scale=new V()
    home.decompose(origin,rotation,scale)
    const a=i*2.39996,side=origin.x<0?-1:1
    const ray=new V(origin.x,origin.y,0).normalize()
    const shift=i?ray.multiplyScalar(.21+.1*Math.sin(a)).setZ(.49*Math.cos(a)):new V(0,.035,-.49)
    const spin=new Q().setFromEuler(new T.Euler(.45*Math.sin(a),i?.9*Math.cos(a):-.82,.38*Math.sin(2*a)))
    const gate=new V(side*(.57+.09*Math.sin(a)),origin.y*1.9,-(i%6)*.36)
    return {home,id,origin,rotation,scale,shift,spin,gate,delay:.06*(1+Math.sin(a))}
  })
  const pos=new V(),rot=new Q(),matrix=new T.Matrix4(),clock={t:0}
  const smooth=T.MathUtils.smootherstep
  // A pure normalized playhead supports reverse playback and future scroll input.
  function draw(){
    const t=clock.t, exit=smooth(t,.81,1), rise=smooth(t,.02,.46)
    const spread=1-rise+smooth(t,.63,.95)
    for(const p of parts){
      const d=1-smooth(t,.04+p.delay,.34+p.delay)+smooth(t,.62+p.delay,.85+p.delay)
      if(!d){batch.setMatrixAt(p.id,p.home);continue}
      pos.copy(p.origin).addScaledVector(p.shift,d).lerp(p.gate,exit)
      rot.copy(p.rotation).slerp(p.spin,d).slerp(p.rotation,exit)
      batch.setMatrixAt(p.id,matrix.compose(pos,rot,p.scale))
    }
    const yaw=-.52+.54*rise+.39*smooth(t,.45,.74)-.41*exit
    const distance=(2.2+1.32*spread-.16*smooth(t,.45,.63)-1.48*exit)*Math.max(1,.96/camera.aspect)
    camera.position.set(distance*Math.sin(yaw),-.08+.18*spread,distance*Math.cos(yaw))
    camera.lookAt(0,0,0)
    key.position.set(-2.6+1.1*rise,1.15,1.1+.48*rise)
    key.intensity=.35+3.15*smooth(t,0,.37)-2.35*smooth(t,.71,1)
    rim.intensity=2.2+1.65*spread
    renderer.render(scene,camera)
    slider.value=t
    canvas.dataset.calls=renderer.info.render.calls
    canvas.dataset.triangles=renderer.info.render.triangles
  }
  let visible=false,running=true
  const stop=()=>{running=false;playing(false)}
  const tween=gsap.to(clock,{t:1,duration:16,ease:'none',paused:true,onUpdate:draw,onComplete:stop,onReverseComplete:stop})
  function sync(){
    tween.paused(!running||!visible||document.hidden||isModalOpen())
    playing(running)
  }
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  const resize=new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    draw()
  })
  resize.observe(canvas)
  visibility.observe(canvas)
  document.addEventListener('visibilitychange',sync,{signal})
  window.addEventListener(MODAL_EVENT,sync,{signal})
  canvas.addEventListener('webglcontextrestored',draw,{signal})
  signal.addEventListener('abort',()=>{
    tween.kill();visibility.disconnect();resize.disconnect()
    batch.dispose();stone.dispose();grain.dispose();key.shadow.dispose()
    renderer.dispose();renderer.forceContextLoss()
    canvas.dataset.released=JSON.stringify(renderer.info.memory)
  },{once:true})
  return {
    seek(t){running=false;sync();tween.progress(t,true);draw()},
    toggle(){
      if(!running){if(clock.t===1)tween.progress(0);tween.reversed(false)}
      running=!running;sync()
    },
    reverse(){if(!clock.t)tween.progress(1);running=true;tween.reversed(true);sync()}
  }
}
