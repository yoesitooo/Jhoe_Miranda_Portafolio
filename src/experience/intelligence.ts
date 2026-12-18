import * as THREE from 'three';

// A path in the project/tag graph: LexCo — Python — SpecForge — LLM — LexAI.
// Adjacent cubic arcs have a common tangent at each of the three interior nodes.
// Both render passes use identical coordinates. Only their sampling differs.
const vertexShader = /* glsl */ `
  uniform float clock;
  uniform float advance;
  uniform float density;
  uniform float exposure;
  varying vec4 tint;

  vec3 cubic(vec3 a, vec3 b, vec3 c, vec3 d, float s) {
    float r = 1.0 - s;
    return (a*r + 3.0*b*s)*r*r + (3.0*c*r + d*s)*s*s;
  }

  vec3 trajectory(float t, float s) {
    vec3 python = vec3(-1.06, .88, -.21);
    vec3 spec = vec3(0., 0., .30);
    vec3 llm = vec3(.96, -.82, -.15);
    if (t < 1.) return cubic(vec3(-2.84,-.74,.10),vec3(-1.70,-.65,-1.),vec3(-.83,.04,-1.05),python,s);
    if (t < 2.) return cubic(python,vec3(-1.29,1.72,.63),vec3(-2.43,.09,.93),spec,s);
    if (t < 3.) return cubic(spec,vec3(2.43,-.09,-.33),vec3(1.70,-1.81,-.74),llm,s);
    return cubic(llm,vec3(.22,.17,.44),vec3(2.22,.93,.70),vec3(2.86,.68,.47),s);
  }

  void main() {
    // The two outer edges stream into the projects, the inner two into SpecForge.
    float lane = position.y;
    float seed = position.z;
    float t = position.x;
    #ifdef GRAINS
      t = floor(t) + fract(t + clock * (.042 + seed * .036) * (mod(floor(t),2.) < .5 ? -1. : 1.));
    #endif
    float s = fract(t);
    float warp = .24*sin(clock*.34 + t*3.) + advance*.74;
    float twist = 4.8*t + lane*1.52 + warp;
    vec3 center = trajectory(t, s);
    float span = sin(3.141593*s);
    // Distinct layers of folded silk, narrowing to one point at each incidence.
    float width = lane * span * (.74 + .18*cos(5.*t));
    vec3 offset = vec3(.48*sin(twist*1.4), cos(twist), sin(twist));
    vec3 p = center + width * offset;
    p.y += span * .12 * sin(lane*8. + t*6. - clock*.43);
    #ifdef GRAINS
      // Increasing variance at the outer fringes gives the field a finite thickness.
      float scatter = .015 + .54*pow(seed, 9.);
      p += scatter * vec3(sin(seed*88.+t),sin(seed*221.+lane),cos(lane*421.-clock*.19));
    #endif
    vec4 view = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * view;
    float nearSide = smoothstep(-1.3,1.2,density + view.z);
    float ridge = pow(abs(cos(twist - lane*.78)), 5.);
    float glint = pow(max(0.,cos(9.*t - clock*.87 + lane)), 10.);
    vec3 sage = vec3(.40,.50,.36);
    vec3 silver = vec3(.56,.61,.63);
    vec3 dye = mix(silver,sage,smoothstep(-.64,.83,lane));
    dye = mix(dye,vec3(1.,.93,.79),ridge*.82);
    if (lane > .67 && lane < .78) dye = vec3(.95,.36,.12);
    float light = (.35 + .79*nearSide) * (.78 + ridge*.59 + glint*.62);
    #ifdef GRAINS
      float blur = smoothstep(.45,1.7,abs(density + view.z - .55));
      float weight = .32 + .68*pow(fract(seed*13.4),4.);
      gl_PointSize = 1.1 + 2.7*weight*nearSide + blur*3. + glint*.75;
      tint = vec4(dye,light*weight*(.95 - blur*.82));
    #else
      tint = vec4(dye,light*(.038 + .125*pow(seed,3.)) * smoothstep(.0,.21,span));
    #endif
    tint.a *= exposure;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec4 tint;
  void main() {
    gl_FragColor = tint;
    #ifdef GRAINS
      vec2 uv = gl_PointCoord * 2. - 1.;
      gl_FragColor.a *= max(0., 1. - dot(uv,uv));
    #endif
    #include <colorspace_fragment>
  }
`;

export function create(scene: THREE.Scene, camera: THREE.PerspectiveCamera, sequence = false) {
  scene.background = new THREE.Color(sequence ? 0x101010 : 0x0d0e0d);
  const weave = new THREE.Group();
  scene.add(weave);
  const uniforms = { clock: {value: 0}, advance: {value: 0}, density: {value: 0}, exposure: {value: 1} };
  const material = (grains: boolean) => new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    defines: grains ? { GRAINS: 1 } : {},
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  let seed = 183;
  const random = () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);

  // Store samples in parameter space. No buffer uploads during camera travel.
  const steps = 256, lanes = 128;
  const strands = new Float32Array(lanes*(steps+1)*3);
  const indices = new Uint16Array(lanes*steps*2);
  for (let lane = 0; lane < lanes; lane++) {
    const intensity = random();
    for (let i = 0; i <= steps; i++) {
      const vertex = lane*(steps+1)+i;
      strands[3*vertex] = Math.min(3.99999,4*i/steps);
      strands[3*vertex+1] = 2*lane/(lanes-1)-1;
      strands[3*vertex+2] = intensity;
      if (i === steps) continue;
      const index = 2*(lane*steps+i);
      indices[index] = vertex;
      indices[index+1] = vertex+1;
    }
  }
  const particles = new Float32Array(36000*3);
  for (let i = 0; i < particles.length; i += 3) {
    particles[i] = random()*4;
    particles[i+1] = 2*random()-1;
    particles[i+2] = random();
  }
  const geometry = (data: Float32Array) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(data,3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(),5);
    return g;
  };
  const threads = geometry(strands);
  threads.setIndex(new THREE.BufferAttribute(indices,1));
  weave.add(new THREE.LineSegments(threads,material(false)));
  weave.add(new THREE.Points(geometry(particles),material(true)));

  return (time: number, progress: number, aspect: number) => {
    const vertical = sequence ? 1-THREE.MathUtils.smootherstep(aspect, .7, 1.05) : Number(aspect < .84);
    // In the sequence the corridor converges into the central node. Reveal
    // the two incoming and outgoing branches as the camera cranes back.
    const reveal = THREE.MathUtils.smootherstep(progress, 0, .65);
    const distance = sequence ? 4.1 + 4*reveal - .34*progress : 8 - .48*progress;
    const height = THREE.MathUtils.lerp(Math.max(3.84, 6.48/aspect), Math.max(6.84, 3.38/aspect), vertical);
    const fov = THREE.MathUtils.radToDeg(2*Math.atan(height/16));
    if (camera.fov !== fov || camera.aspect !== aspect) {
      camera.aspect = aspect;
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    uniforms.clock.value = time;
    uniforms.advance.value = progress;
    uniforms.density.value = distance;
    // Additive strands overlap more densely in a small drawing buffer.
    uniforms.exposure.value = sequence ? .54 + .46 * THREE.MathUtils.smoothstep(innerWidth, 420, 980) : 1;
    weave.rotation.z = -vertical*Math.PI/2 + .07*Math.sin(time*.11) - .05
      + (sequence ? .32*(1-reveal) : 0);
    camera.position.set(.68*Math.sin(.127*time) + (progress-.5)*1.26, .48*Math.cos(.18*time), distance);
    camera.lookAt(0,0,0);
  };
}
