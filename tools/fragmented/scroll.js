import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {basalt} from './material.js'

export async function portrait(scene,camera,signal){
  const count=new URLSearchParams(location.search).get('pieces')==='21'?21:14
  const res=await fetch('/study'+count+'.glb',{signal})
  if(!res.ok)throw Error('Study unavailable')
  const [buffer]=await Promise.all([res.arrayBuffer(),MeshoptDecoder.ready])
  signal.throwIfAborted()
  const model=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buffer,'')).scene
  // Meshopt's decode promises can resolve together. Start batching in its
  // own task so that a route change during decode can cancel the upload.
  await new Promise(resolve=>setTimeout(resolve,0))
  signal.throwIfAborted()
  model.updateMatrixWorld()
  const meshes=model.children.filter(m=>m.isMesh)
  if(meshes.length!==count)throw Error('Unexpected mesh count')
  camera.fov=32
  scene.background=new T.Color(0x101010)
  const key=new T.DirectionalLight(0xfff4e8,3)
  key.castShadow=true
  key.shadow.autoUpdate=false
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
  const pos=new V(),rot=new Q(),matrix=new T.Matrix4()
  const smooth=T.MathUtils.smootherstep
  let previous=-1
  // A pure normalized playhead supports reverse playback and scroll input.
  function draw(time,t){
    const exit=smooth(t,.81,1), rise=smooth(t,.02,.46)
    const spread=1-rise+smooth(t,.63,.95)
    // A moving camera does not change the shadow map. Skip the per-piece
    // matrix upload and the depth pass while the pose and key light hold.
    const changed=t!==previous
    previous=t
    if(changed)key.shadow.needsUpdate=true
    if(changed)for(const p of parts){
      const d=1-smooth(t,.04+p.delay,.34+p.delay)+smooth(t,.62+p.delay,.85+p.delay)
      if(!d){batch.setMatrixAt(p.id,p.home);continue}
      pos.copy(p.origin).addScaledVector(p.shift,d).lerp(p.gate,exit)
      rot.copy(p.rotation).slerp(p.spin,d).slerp(p.rotation,exit)
      batch.setMatrixAt(p.id,matrix.compose(pos,rot,p.scale))
    }
    const yaw=-.52+.54*rise+.025*Math.sin(time*.45)*(1-rise)+.39*smooth(t,.45,.74)-.41*exit
    const distance=(2.2+1.32*spread-.16*smooth(t,.45,.63)-1.48*exit)*Math.max(1,.96/camera.aspect)
    camera.position.set(distance*Math.sin(yaw),-.08+.18*spread,distance*Math.cos(yaw))
    camera.lookAt(0,0,0)
    key.position.set(-2.6+1.1*rise,1.15,1.1+.48*rise)
    key.intensity=.35+3.15*smooth(t,0,.37)-2.35*smooth(t,.71,1)
    rim.intensity=2.2+1.65*spread
  }
  return {draw,shadows:true,dispose(){grain.dispose();key.shadow.dispose()}}
}
