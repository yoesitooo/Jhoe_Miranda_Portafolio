import * as THREE from 'three';

// Study I: a continuous graphite shell folded around an eccentric aperture.
// This is an abstract placeholder. It contains no portrait or biometric data.
const TAU = Math.PI * 2;
const { sin, cos } = Math;

function carve(u: number, v: number, out: THREE.Vector3) {
  const x = cos(u), y = sin(u);
  const lip = .5 + .5 * cos(v);
  const outerX = 1.12 * x + .16 * y + .09 * cos(3 * u + .7);
  const outerY = 1.53 * y + .09 * sin(2 * u + .3);
  const innerX = .28 * x + .26 * y - .025;
  const innerY = .72 * y + .27;
  const twist = 2 * u - v + .73 * y;
  const fold = .057 * sin(3 * twist) + .025 * sin(6 * twist);
  const z = .26 * sin(2 * u + .45) - .13 * x;
  return out.set(
    innerX + lip * (outerX - innerX) + fold * x * cos(v),
    innerY + lip * (outerY - innerY) + fold * y * cos(v),
    z + (.455 - .13 * y + .06 * x + fold) * sin(v),
  );
}

function shell(cols: number, rows: number) {
  const mesh = new THREE.BufferGeometry();
  const count = rows * cols;
  const positions = new Float32Array(count * 3);
  // Store periodic coordinates on the unit circle so the grid has no UV seam.
  const angles = new Float32Array(count * 4);
  const triangles = new Uint16Array(count * 6);
  const vertex = new THREE.Vector3();
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      const u = TAU * col / cols, v = TAU * row / rows;
      carve(u, v, vertex).toArray(positions, 3 * i);
      angles.set([cos(u), sin(u), cos(v), sin(v)], 4 * i);
      const j = row * cols + (col + 1) % cols;
      triangles.set([i, j, (i + cols) % count, j, (j + cols) % count, (i + cols) % count], 6 * i);
    }
  }
  mesh.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  mesh.setAttribute('angles', new THREE.BufferAttribute(angles, 4));
  mesh.setIndex(new THREE.BufferAttribute(triangles, 1));
  mesh.computeVertexNormals();
  return mesh;
}

// Bake a separate pivot and travel vector per shard. Animation stays on the GPU.
function shards() {
  const geometry = shell(60, 24).toNonIndexed();
  const positions = geometry.getAttribute('position');
  const centers = new Float32Array(positions.count * 3);
  const vectors = new Float32Array(positions.count * 3);
  const center = new THREE.Vector3(), direction = new THREE.Vector3();
  const vertex = new THREE.Vector3();
  for (let i = 0; i < positions.count; i += 3) {
    center.set(0, 0, 0);
    for (let j = 0; j < 3; j++) center.add(vertex.fromBufferAttribute(positions, i + j));
    center.multiplyScalar(1 / 3);
    const spread = .065 + .56 * Math.pow(.5 + .5 * sin(i * 13.71), 5);
    direction.set(center.x - center.y * .5, center.y * .6, center.z + sin(i * 7.3) * .3);
    direction.setLength(spread);
    for (let j = 0; j < 3; j++) {
      center.toArray(centers, 3 * (i + j));
      direction.toArray(vectors, 3 * (i + j));
    }
  }
  geometry.setAttribute('pivot', new THREE.BufferAttribute(centers, 3));
  geometry.setAttribute('travel', new THREE.BufferAttribute(vectors, 3));
  return geometry;
}

const vertexShader = /* glsl */ `
  attribute vec4 angles;
  varying vec4 vAngles;
  varying vec3 vPos, vEye, vNormal;
  uniform float phase, expansion;
  #ifdef SHARD
    attribute vec3 pivot, travel;
  #endif
  void main() {
    vec3 p = position;
    vAngles = angles;
    vPos = p;
    #ifdef SHARD
      vec3 axis = normalize(travel);
      float a = (1.6 + .45 * sin(phase + pivot.y * 5.)) * expansion * length(travel);
      vec3 d = (position - pivot) * (1. - .13 * expansion);
      p = pivot + d*cos(a) + cross(axis,d)*sin(a) + axis*dot(axis,d)*(1.-cos(a)) + travel*expansion;
    #endif
    #ifdef CLOUD
      float id = float(gl_VertexID);
      float seed = fract(sin(id * 17.13) * 1597.3);
      float drift = pow(seed, 12.) * (.17 + .15 * sin(phase + id));
      p += drift * normal + .006 * sin(phase + id * vec3(3., 7., 5.));
    #endif
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    vEye = -mv.xyz;
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * mv;
    #ifdef CLOUD
      gl_PointSize = clamp((1.7 + 3.1 * seed * seed) * 6. / -mv.z, 1., 5.);
    #endif
  }
`;

const fragmentShader = /* glsl */ `
  varying vec4 vAngles;
  varying vec3 vPos, vEye, vNormal;
  uniform float wire;
  float grain(vec3 p) {
    p = fract(p * .1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x+p.y)*p.z);
  }
  void main() {
    vec3 n = normalize(vNormal);
    vec3 eye = normalize(vEye);
    #ifdef SHARD
      n = normalize(cross(dFdx(-vEye), dFdy(-vEye)));
    #endif
    float edge = pow(1.-abs(dot(n,eye)), 3.);
    vec3 key = normalize(vec3(-.78, .85, .24));
    float wrap = max(0.,dot(n,key)*.87+.13);
    vec3 ivory = vec3(1.,.945,.815);
    vec3 sage = vec3(.72,.84,.81);
    #ifdef CLOUD
      float fade = 1.-smoothstep(.08,.5,length(gl_PointCoord - .5));
      vec3 tint = mix(sage, ivory, wrap);
      gl_FragColor = vec4(tint * (.34 + wrap + edge), fade * (.33 + .72 * max(0.,n.z)));
    #else
      // Grazing softbox, cool rear strip and occlusion inside the cut.
      vec3 reflected = reflect(-eye,n);
      float rim = max(0.,dot(n,normalize(vec3(.8,.24,-.42))));
      float spec = max(0.,dot(reflected,key));
      float occlusion = .46 + .54 * smoothstep(-1.,.25,vAngles.z);
      float dust = grain(floor(vPos * 247.));
      float striation = sin(340. * vPos.y + 63. * vPos.x + 12.*vPos.z);
      float roughness = .86 + .26 * dust + .036 * striation;
      vec3 c = vec3(.012,.013,.013) + ivory * .23 * wrap * wrap;
      c += ivory * (.38 * pow(spec,6.) + .63 * pow(spec,35.));
      c += sage * (.44 * pow(rim,5.) + .22 * edge);
      c += vec3(.17,.10,.055) * pow(max(0.,-n.y),6.);
      c *= occlusion * roughness;
      if (wire > 0.) {
        vec2 coord = vec2(atan(vAngles.y,vAngles.x), atan(vAngles.w,vAngles.z));
        coord *= vec2(84.,32.) / 6.2831853;
        vec2 grid = abs(fract(coord-.5)-.5);
        vec2 width = min(fwidth(coord),vec2(.5));
        vec2 bands = 1.-smoothstep(vec2(0.),width*.95,grid);
        float line = max(bands.x, bands.y);
        c = mix(c, .014 * sage + (.15 + wrap*.77 + edge*.8) * sage * line, wire);
      }
      gl_FragColor = vec4(c,1.);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function create(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
  scene.background = new THREE.Color(0x101010);
  const uniforms = { phase: { value: 0 }, expansion: { value: 0 }, wire: { value: 0 } };
  const shared = { vertexShader, fragmentShader, uniforms };
  const geometry = shell(168, 96);
  const solid = new THREE.Mesh(geometry, new THREE.ShaderMaterial(shared));
  // A point cloud needs a non-indexed draw to avoid repeating each point six times.
  const samples = new THREE.BufferGeometry();
  for (const key of ['position', 'normal', 'angles']) samples.setAttribute(key, geometry.getAttribute(key));
  const cloud = new THREE.Points(samples, new THREE.ShaderMaterial({
    ...shared, defines: { CLOUD: 1 }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const fragments = new THREE.Mesh(shards(), new THREE.ShaderMaterial({
    ...shared, defines: { SHARD: 1 }, side: THREE.DoubleSide,
  }));
  const group = new THREE.Group();
  group.add(solid, cloud, fragments);
  scene.add(group);
  camera.fov = 32;
  camera.near = .1;
  camera.far = 30;
  camera.updateProjectionMatrix();
  let previous = -1;
  let changedAt = 0;
  return (time: number, progress: number, aspect: number, state: number) => {
    if (state !== previous) {
      changedAt = time;
      previous = state;
    }
    const reveal = 1 - (1 - Math.min(1, Math.max(0, time - changedAt) * 1.7)) ** 3;
    uniforms.phase.value = time;
    uniforms.wire.value = state === 1 ? reveal : 0;
    uniforms.expansion.value = state === 3 ? reveal : 0;
    solid.visible = state === 0 || state === 1;
    cloud.visible = state === 2;
    fragments.visible = state === 3;
    const distance = 6.25 * Math.max(1, .84 / Math.max(.1, aspect));
    const orbit = .24 * sin(time * .32) + progress * .51;
    const dolly = distance * (1 + .018 * cos(time * .43) - .058 * progress);
    camera.position.set(sin(orbit) * dolly, .18 * sin(time * .22), cos(orbit) * dolly);
    camera.lookAt(0, 0, 0);
    group.rotation.set(-.065 + .06 * cos(time * .31), -.14, -.105 + .04 * sin(time * .16));
    // Pull back just enough to keep the outer shard tips inside a portrait crop.
    group.scale.setScalar(1 - uniforms.expansion.value * .26);
  };
}
