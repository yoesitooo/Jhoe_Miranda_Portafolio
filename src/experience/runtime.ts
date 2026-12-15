import {
  ACESFilmicToneMapping, BufferGeometry, InstancedMesh, Material, Mesh,
  PerspectiveCamera, Scene, ShaderMaterial, Texture, WebGLRenderer,
} from 'three';
import { isModalOpen, MODAL_EVENT } from '../lib/modal';

const studies = {
  identity: () => import('./identity'),
  infrastructure: () => import('./infrastructure'),
  intelligence: () => import('./intelligence'),
};
export type Study = keyof typeof studies;

function release(scene: Scene) {
  const resources = new Set<BufferGeometry | Material | Texture | InstancedMesh>();
  scene.traverse(object => {
    if (object instanceof InstancedMesh) resources.add(object);
    const { geometry, material } = object as Mesh;
    if (geometry) resources.add(geometry);
    if (!material) return;
    for (const mat of Array.isArray(material) ? material : [material]) {
      resources.add(mat);
      for (const value of Object.values(mat)) if (value instanceof Texture) resources.add(value);
      if (mat instanceof ShaderMaterial) {
        for (const uniform of Object.values(mat.uniforms)) {
          if (uniform.value instanceof Texture) resources.add(uniform.value);
        }
      }
    }
  });
  resources.forEach(item => item.dispose());
  scene.clear();
}

export async function start(canvas: HTMLCanvasElement, name: Study, signal: AbortSignal,
  status: (state: 'ready' | 'lost' | 'paused') => void) {
  const { create } = await studies[name]();
  if (signal.aborted) return;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: name === 'identity', powerPreference: 'high-performance' });
  if (!gl) { status('lost'); return; }
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: false });
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, .05, 200);
  let frame = 0, last = 0, elapsed = 0, slow = 0, ratio = 1, visible = false, ready = false;
  const host = canvas.parentElement!;
  // Treat the pointer as a small offset to the camera rail, never as a scroll input.
  let target = 0, offset = 0, travel = 0;
  if (name === 'identity') {
    canvas.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse') target = (event.offsetX / canvas.clientWidth - .5) * .68;
    }, {signal});
    canvas.addEventListener('pointerleave', () => { target = 0; }, {signal});
  }
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
  };
  const sizes = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  const pause = () => { cancelAnimationFrame(frame); frame = 0; last = 0; };
  signal.addEventListener('abort', () => {
    pause();
    visibility.disconnect();
    sizes.disconnect();
    release(scene);
    renderer.dispose();
    if (!gl.isContextLost()) renderer.forceContextLoss();
    canvas.dataset.released = JSON.stringify(renderer.info.memory);
  }, { once: true });
  const draw = create(scene, camera);
  function tick(now: number) {
    if (signal.aborted) return;
    const dt = last ? now - last : 0;
    last = now;
    elapsed += Math.min(dt, 70) / 1000;
    slow = dt > (innerWidth < 720 ? 35 : 22) ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 12 && ratio > .55) {
      ratio = Math.max(.55, ratio * .75);
      resize();
      slow = 0;
    }
    try {
      offset += (target - offset) * (1 - Math.exp(-dt * .005));
      travel += (Number(host.dataset.progress || 0) - travel) * (1 - Math.exp(-dt * .007));
      draw(elapsed, travel + offset, camera.aspect, Number(canvas.dataset.form || 0));
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        canvas.dataset.memory = JSON.stringify(renderer.info.memory);
        canvas.dataset.calls = String(renderer.info.render.calls);
        status('ready');
      }
      frame = requestAnimationFrame(tick);
    } catch {
      pause();
      status('lost');
    }
  }
  function sync() {
    if (signal.aborted) return;
    if (!visible || isModalOpen() || document.hidden) {
      pause();
      if (ready) status('paused');
    } else if (!frame) {
      if (ready) status('ready');
      frame = requestAnimationFrame(tick);
    }
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    pause();
    status('lost');
  }, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  window.addEventListener(MODAL_EVENT, sync, { signal });
  ratio = Math.min(devicePixelRatio, innerWidth < 720 ? 1.4 : 1.15);
  resize();
  sizes.observe(host);
  visibility.observe(host);
}
