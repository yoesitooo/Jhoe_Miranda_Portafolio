import * as THREE from 'three';

// Adapted from docs/phase-02/blender/infrastructure.py. Metres, Y up; the
// maintenance passage runs along -Z. The west wall is open between the piers.
const pitch = 4.2;
const pier = 3.7;
const bays = 16;
const length = bays * pitch;

// A single repeatable greyscale field, sampled at different scales on each face.
function aggregate() {
  const data = new Uint8Array(256 * 256);
  let seed = 339;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  const map = new THREE.DataTexture(data, 256, 256, THREE.RedFormat);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function wayfinding() {
  const paper = document.createElement('canvas');
  paper.width = paper.height = 512;
  const ink = paper.getContext('2d')!;
  ink.fillStyle = 'white';
  ink.textAlign = 'center';
  for (let i = 0; i < bays; i++) {
    const x = i % 4 * 128 + 64, y = Math.floor(i / 4) * 128;
    ink.font = 'bold 73px Arial';
    ink.fillText(String(i + 1).padStart(2, '0'), x, y + 82);
    ink.font = 'bold 10px monospace';
    ink.fillText('S E R V I C E', x, y + 106);
    ink.fillRect(x - 39, y + 9, 78, 2);
  }
  return new THREE.CanvasTexture(paper);
}

const vertexShader = `
  attribute vec2 style;
  varying vec3 vP, vN, vBase;
  flat varying vec2 vStyle;
  void main() {
    vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.);
    // Boxes have axial normals; all pipes have a circular cross section.
    vP = p.xyz;
    vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
    vBase = instanceColor;
    vStyle = style;
    gl_Position = projectionMatrix * viewMatrix * p;
  }
`;

const fragmentShader = `
  uniform sampler2D stone, stencil;
  varying vec3 vP, vN, vBase;
  flat varying vec2 vStyle;
  const float pitch = ${pitch.toFixed(2)};
  const float pier = ${pier.toFixed(2)};
  const vec3 sun = vec3(1., .758, .469);
  const vec3 sky = vec3(.53, .65, .78);
  float joint(float x, float width) {
    float aa = max(.0001, fwidth(x));
    return 1. - smoothstep(width, width + aa, abs(fract(x+.5)-.5));
  }
  // Project points back onto the openings. The top lintel and both sides
  // of each pier limit the solar aperture. Penumbra grows across the floor.
  float windowLight(vec3 p) {
    float travel = p.x + pier;
    float q = p.z + travel * .315;
    float h = p.y + travel * .55;
    float penumbra = .016 + max(0.,travel) * .017;
    float gap = abs(mod(q + .5*pitch,pitch) - .5*pitch) - .695;
    return smoothstep(-penumbra,penumbra,gap) *
           (1. - smoothstep(5.64-penumbra,5.64+penumbra,h));
  }
  void main() {
    vec3 p = vP, n = normalize(vN);
    vec3 ray = p - cameraPosition;
    float distanceToEye = length(ray);
    vec3 view = -normalize(ray);
    float bay = abs(mod(p.z + pitch*.5, pitch) - pitch*.5);
    float side = abs(p.x);
    vec2 uv = abs(n.y) > .7 ? p.xz : vec2(abs(n.x) > .7 ? p.z : p.x, p.y);
    float grit = texture2D(stone, uv * .94).r - .5;
    float fleck = texture2D(stone, uv * .067).r - .5;
    float variation = texture2D(stone, uv * .009).r - .5;
    float grain = .24 * grit + .22 * fleck + .23 * variation;
    float styleId = vStyle.x;
    vec3 base = vBase * (1. + grain);
    float shine = .0;
    if (styleId == 1.) {
      // Floor: saw cuts, drainage grilles, and a worn guide line.
      base *= 1. - .48 * max(joint(p.x/2.1,.001), joint(p.z/pitch+.5,.0009));
      if (abs(side-2.66)<.112) base *= .12 + .45 * smoothstep(.1,.94,sin(p.z*48.));
      if (abs(side-2.42)<.024 && grit > -.40) base = vec3(.60,.53,.30);
      float glancing = pow(1.-max(0.,view.y), 5.);
      shine = glancing * (.18 + .5 * windowLight(p + vec3(0.,1.5,0.))) * (1.+grain);
    } else if (styleId == 2.) {
      // Formwork courses, shutter streaks, recessed tie holes and printed ID.
      base *= .94 + .12 * texture2D(stone, uv * vec2(.14,.004)).r;
      base *= 1. - .32 * joint(p.y / 1.4, .001);
      float along = n.x < -.9 ? p.z + vStyle.y*pitch : p.x - sign(p.x)*pier;
      vec2 tie = mod(vec2(along,uv.y), vec2(.62,1.4)) - vec2(.31,.7);
      base *= .3 + .7*smoothstep(.011,.024,length(tie));
      if (p.x > 0. && n.x < -.9) {
        vec2 st = vec2(n.z > .9 ? p.x - pier : p.z + vStyle.y*pitch, 3.0 - p.y) + .5;
        if (all(greaterThan(st, vec2(.01))) && all(lessThan(st, vec2(.99)))) {
          vec2 cell = vec2(mod(vStyle.y,4.),floor(vStyle.y/4.));
          vec2 coord = (cell+st)*.25;
          base *= 1. - .93*texture2D(stencil, vec2(coord.x,1.-coord.y)).a;
        }
      }
    }
    // Ambient contact under beams and at the two pier bases.
    vec2 offset = max(vec2(0.), vec2(abs(side-pier)-.58,bay-.52));
    float ao = 1. - .76 * exp(-3.8*length(vec3(offset, p.y)));
    ao *= .58 + .42*smoothstep(.0,.85,p.y + length(offset));
    float direct = windowLight(p);
    float diffuse = max(0.,dot(n,normalize(vec3(-1.,.55,.315))));
    float bounce = max(0.,1.-p.y*.34) * (.14 + .36*direct);
    vec3 light = sky * (.07+.07*n.y+.035*n.z) + sun * (.68*bounce + .04);
    light += sun * (direct * diffuse * 6.2 + max(-n.x,0.) * .28);
    vec3 color = base * max(light,vec3(.025)) * ao + sun * shine;
    if (styleId == 3.) {
      // Overhead steel and pipework catch narrow highlights from the opening.
      float spec = max(0.,dot(n,normalize(view+vec3(-.8,-.28,.08))));
      color += (.08 + direct*.56) * sun * pow(spec,24.);
    }
    if (styleId == 4.) color = base;
    // Four taps approximate dust lit inside the geometric shafts. Keep their
    // positions fixed in world space so they remain stable through the dolly.
    float shaft = .0;
    for (int i=0; i<4; ++i) {
      shaft += windowLight(cameraPosition + ray*((float(i)+.5)*.25));
    }
    float depth = 1. - exp(-distanceToEye*.018);
    color += sun * shaft * .038 * depth;
    color = mix(color, vec3(1.32,1.24,1.08), depth*depth);
    gl_FragColor = vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

type RGB = [number, number, number];
type Part = { matrix: THREE.Matrix4; color: RGB; style: number; id: number };

export function create(scene: THREE.Scene, camera: THREE.PerspectiveCamera, sequence = false) {
  const material = new THREE.ShaderMaterial({
    uniforms: { stone: { value: aggregate() }, stencil: { value: wayfinding() } },
    vertexShader, fragmentShader,
  });
  scene.background = new THREE.Color(2.2, 2.02, 1.7);
  const concrete: RGB = [.42, .405, .38];
  const basalt: RGB = [.17, .17, .16];
  const steel: RGB = [.047, .052, .054];
  const brass: RGB = [.46, .28, .13];
  const lights: RGB = [4, 2.7, 1.4];
  const beams: Part[] = [], pipes: Part[] = [];
  const mid = -length/2 + pitch;
  function box(x:number, y:number, z:number, w:number, h:number, d:number, color:RGB, style=0, id=0) {
    const matrix = new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z);
    beams.push({matrix, color, style, id});
  }
  function pipe(x:number, y:number, z:number, radius:number, span:number, color:RGB) {
    const matrix = new THREE.Matrix4().makeRotationX(Math.PI/2)
      .scale(new THREE.Vector3(radius,span,radius)).setPosition(x,y,z);
    pipes.push({matrix, color, style:3, id:0});
  }

  box(-2,-.12,mid,14,.24,length,basalt,1);
  box(0,7.6,mid,13,.3,length,basalt);
  box(4.62,3.7,mid,.25,7.4,length,steel);
  box(-8.5,.55,mid,.4,1.1,length,concrete);
  for (const side of [-1,1]) {
    box(side*pier,6.1,mid,1.2,.9,length,concrete);
    box(side*2.88,5.71,mid,.12,.2,length,steel,3);
    box(side*2.82,5.59,mid,.046,.038,length,lights,4);
  }
  for (let j=-5; j<=5; j++) {
    pipe(j*.365,6.20,mid,.136,length,j===3 ? brass : steel);
  }
  for (let i=-1; i<bays-1; i++) {
    const z = -i*pitch;
    for (const side of [-1,1]) {
      const x = side*pier;
      box(x,3.7,z,1.16,7.4,1.04,concrete,2,Math.max(i,0));
      box(x,.12,z,1.21,.24,1.09,basalt);
      box(x,.26,z,1.19,.04,1.07,steel);
      box(side*2.23,6.50,z,.06,1.18,.08,steel);
    }
    box(0,6.98,z,9.3,.93,.88,basalt);
    box(0,5.99,z,4.60,.10,.16,steel,3);
    for (let j=-5; j<=5; j++) pipe(j*.365,6.20,z,.164,.12,steel);
    for (let j=0; j<16; j++) {
      const depth = z - .64 - .194*j;
      box(4.20,2.8,depth,.49,5.55,.063,steel,3);
      if (j % 4 === 1) box(3.94,1.3,depth,.032,.085,.03,lights,4);
    }
    // Open-air service yard beyond the colonnade.
    box(-13,1.1+i%3*.55,z,2.6,2.2+i%3*1.1,3.8,basalt);
    box(-7.32,.56,z,.07,1.1,.07,steel);
  }
  pipe(-7.32,1.10,mid,.047,length,steel);
  pipe(-7.32,.72,mid,.025,length,steel);

  function batch(geometry: THREE.BufferGeometry, parts: Part[]) {
    const mesh = new THREE.InstancedMesh(geometry,material,parts.length);
    const styles = new Float32Array(parts.length*2);
    const tint = new THREE.Color();
    parts.forEach(({matrix,color,style,id},i) => {
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,tint.setRGB(...color));
      styles[i*2] = style;
      styles[i*2+1] = id;
    });
    geometry.setAttribute('style',new THREE.InstancedBufferAttribute(styles,2));
    scene.add(mesh);
  }
  batch(new THREE.BoxGeometry(),beams);
  batch(new THREE.CylinderGeometry(1,1,1,12),pipes);

  camera.near = .08;
  camera.far = 110;
  return (time: number, progress: number, aspect: number) => {
    const travel = sequence ? THREE.MathUtils.smootherstep(progress, .03, .95) : .5 - .5 * Math.cos(time * .125);
    const narrow = THREE.MathUtils.clamp((1.35-aspect)*1.2,0,1);
    // The portals continue the separation of the stone. Keep the camera on
    // the opening axis at both ends and move laterally only inside the aisle.
    const z = sequence ? 2.15 - progress*20 - travel*4 : 2.15 - travel*17 - progress*15;
    const x = (sequence ? -1.17*Math.sin(Math.PI*progress*1.4) : -1.68 + travel*2.3) * (1-narrow*.54);
    camera.position.set(x,1.42 + travel*.42 + progress*.52,z);
    camera.fov = 56 + narrow*19 - travel*(sequence ? 10 : 4);
    camera.aspect = aspect;
    camera.lookAt(.52,2.56 + .8*narrow,z-10.4);
    camera.updateProjectionMatrix();
  };
}
