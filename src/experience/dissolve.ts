import {
  FramebufferTexture, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial,
  type WebGLRenderer,
} from 'three';

// The outgoing shot has already been tone mapped. Keep its display values intact
// on the GPU. No readback, second context or permanent postprocessing pipeline.
export function dissolve(renderer: WebGLRenderer) {
  const uniforms = {
    outgoing: { value: new FramebufferTexture(1, 1) },
    amount: { value: 0 },
    threads: { value: false },
  };
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const plate = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false, transparent: true, toneMapped: false,
    vertexShader: `
      varying vec2 st;
      void main() {
        st = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D outgoing;
      uniform float amount;
      uniform bool threads;
      varying vec2 st;
      void main() {
        vec3 image = texture2D(outgoing, st).rgb;
        // Open along the fracture, then dissolve the bright end of the corridor
        // into the tangent of the central graph node before the steel recedes.
        vec2 p = st - .5;
        float aperture = abs(p.x) * 1.55 + .36 * abs(p.y);
        float luma = dot(image, vec3(.21, .72, .07));
        float axis = abs(p.y + .2 * p.x);
        float order = threads ? .27 * length(p) + .62 * axis + .39 * (1.-luma)
                              : aperture + .18 * luma;
        float start = clamp(order, 0., 1.) * .52;
        gl_FragColor = vec4(image, 1. - smoothstep(start, start + .48, amount));
      }
    `,
  }));
  plate.frustumCulled = false;
  scene.add(plate);
  function copy() {
    const { width, height } = renderer.domElement;
    const target = uniforms.outgoing;
    if (width !== target.value.image.width || height !== target.value.image.height) {
      target.value.dispose();
      target.value = new FramebufferTexture(width, height);
    }
    renderer.copyFramebufferToTexture(target.value);
  }
  return {
    compile() { renderer.compile(scene, camera); },
    copy,
    composite(amount: number, threads: boolean) {
      uniforms.amount.value = amount;
      uniforms.threads.value = threads;
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = true;
    },
    dispose() {
      uniforms.outgoing.value.dispose();
      plate.geometry.dispose();
      plate.material.dispose();
    },
  };
}
