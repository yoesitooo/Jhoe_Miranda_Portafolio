import * as T from 'three'

export function basalt(){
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
  return {stone,grain}
}
