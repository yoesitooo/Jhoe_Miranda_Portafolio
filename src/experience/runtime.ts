import {
  ACESFilmicToneMapping, BatchedMesh, BufferGeometry, InstancedMesh, Material, Mesh,
  PerspectiveCamera, Scene, ShaderMaterial, Texture, WebGLRenderer,
} from 'three';
import { isModalOpen, MODAL_EVENT } from '../lib/modal';
import { dissolve } from './dissolve';

export type Study = 'identity' | 'infrastructure' | 'intelligence';
type Shot = Awaited<ReturnType<typeof import('./portrait').portrait>> & {
  scene: Scene;
  camera: PerspectiveCamera;
};
const unit = (x: number) => Math.max(0, Math.min(1, x));

function release(shot: Shot) {
  const resources = new Set<BufferGeometry | Material | Texture | InstancedMesh | BatchedMesh>();
  shot.dispose();
  shot.scene.traverse(object => {
    if (object instanceof InstancedMesh || object instanceof BatchedMesh) resources.add(object);
    const { geometry, material } = object as Mesh;
    if (geometry && !(object instanceof BatchedMesh)) resources.add(geometry);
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
  shot.scene.clear();
}

async function load(name: Study, signal: AbortSignal, sequence: boolean): Promise<Shot> {
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, .05, 200);
  if (name === 'identity') {
    const { portrait } = await import('./portrait');
    return { scene, camera, ...await portrait(scene, camera, signal) };
  }
  const { create } = name === 'infrastructure'
    ? await import('./infrastructure') : await import('./intelligence');
  signal.throwIfAborted();
  return { scene, camera, draw: create(scene, camera, sequence), shadows: false, dispose() {} };
}

export async function start(canvas: HTMLCanvasElement, name: Study, signal: AbortSignal,
  status: (state: 'ready' | 'lost' | 'paused') => void) {
  const sequence = name === 'identity';
  // The dissolve copies the canvas to an RGBA8 texture, requiring matching
  // alpha channels on ANGLE even though each shot is completely opaque.
  const gl = canvas.getContext('webgl2', { alpha: sequence, antialias: sequence, powerPreference: 'high-performance' });
  if (!gl) { status('lost'); return; }
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: false });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.info.autoReset = false;
  const host = canvas.parentElement!;
  const mix = sequence ? dissolve(renderer) : null;
  const shots: Partial<Record<Study, Shot>> = {};
  let frame = 0, last = 0, elapsed = 0, slow = 0, visible = false, ready = false;
  let travel = 0, pending = false, idle = 0, warmAt = 0;
  let warmShot: Study | undefined;
  let ratio = Math.min(devicePixelRatio, innerWidth < 720 ? 1.4 : 1.15);
  let width = 0, height = 0;
  const resize = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(ratio, Math.sqrt(1850000 / (width * height)));
    renderer.setSize(Math.round(width * dpr), Math.round(height * dpr), false);
    canvas.dataset.ratio = dpr.toFixed(2);
  };
  const sizes = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  const pause = () => { cancelAnimationFrame(frame); frame = 0; last = 0; };
  signal.addEventListener('abort', () => {
    pause();
    if (idle) window.cancelIdleCallback(idle);
    visibility.disconnect();
    sizes.disconnect();
    for (const shot of Object.values(shots)) release(shot);
    mix?.dispose();
    renderer.dispose();
    if (!gl.isContextLost()) renderer.forceContextLoss();
    canvas.dataset.released = JSON.stringify(renderer.info.memory);
  }, { once: true });

  const fail = () => { if (!signal.aborted) { pause(); status('lost'); } };
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fail(); }, { signal });
  const first = await load(name, signal, sequence);
  if (signal.aborted) { release(first); return; }
  shots[name] = first;

  function paint(shot: Shot, progress: number) {
    renderer.shadowMap.enabled = shot.shadows;
    shot.camera.aspect = width / height;
    shot.draw(elapsed, progress, shot.camera.aspect, Number(canvas.dataset.form || 0));
    shot.camera.updateProjectionMatrix();
    renderer.render(shot.scene, shot.camera);
  }

  // Warm the next shader and upload its buffers while the preceding shot is
  // still visible. A tiny scissor avoids shading the entire frame twice.
  function prepare(next: Study) {
    if (pending) return;
    pending = true;
    const warm = async () => {
      idle = 0;
      try {
        const shot = await load(next, signal, true);
        if (signal.aborted) { release(shot); return; }
        shots[next] = shot;
        // Submit shader compilation separately from first buffer upload.
        renderer.shadowMap.enabled = false;
        renderer.compile(shot.scene, shot.camera);
        warmShot = next;
        warmAt = elapsed + .09;
        pending = false;
      } catch { fail(); }
    };
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(warm, { timeout: 180 });
    else void warm();
  }

  function draw() {
    if (!sequence) { paint(first, travel); return name; }
    const arch = shots.infrastructure, field = shots.intelligence;
    if (!arch && elapsed > .08) prepare('infrastructure');
    if (arch && !field && !warmShot && (elapsed > .48 || travel > .05)) prepare('intelligence');
    const faceT = unit(travel / .40);
    const archT = unit((travel - .30) / .41);
    const fieldT = unit((travel - .61) / .39);
    if (travel <= .30 || !arch) {
      paint(first, faceT);
      return 'identity';
    }
    if (travel < .40) {
      paint(first, faceT);
      mix!.copy();
      paint(arch, archT);
      mix!.composite((travel - .30) * 10, false);
      return 'gate';
    }
    if (travel <= .61 || !field) {
      paint(arch, archT);
      return 'infrastructure';
    }
    if (travel < .71) {
      paint(arch, archT);
      mix!.copy();
      paint(field, fieldT);
      mix!.composite((travel - .61) * 10, true);
      return 'threads';
    }
    paint(field, fieldT);
    return 'intelligence';
  }

  let calls = -1, memory = -1, frames = 0;
  function tick(now: number) {
    if (signal.aborted) return;
    const sample = frames++ % 12 === 0;
    const start = sample ? performance.now() : 0;
    const dt = last ? now - last : 0;
    last = now;
    elapsed += Math.min(dt, 70) / 1000;
    slow = dt > 22 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 12 && ratio > .65) {
      ratio = Math.max(.65, ratio * .8);
      resize();
      slow = 0;
    }
    try {
      if (warmShot && elapsed >= warmAt) {
        // Issue the warm-up inside this RAF, before the real draw. No partial
        // framebuffer can reach the compositor, even if the tab was hidden.
        renderer.setScissor(0, 0, 1, 1);
        renderer.setScissorTest(true);
        paint(shots[warmShot]!, 0);
        if (warmShot === 'infrastructure') {
          mix!.copy();
          mix!.composite(0, false);
        }
        renderer.setScissorTest(false);
        warmShot = undefined;
      }
      let target = unit(Number(host.dataset.progress || 0));
      // Even a PageDown during a slow fetch cannot skip an unseen transition.
      if (sequence && !shots.infrastructure) target = Math.min(.30, target);
      if (sequence && !shots.intelligence) target = Math.min(.61, target);
      travel += (target - travel) * (1 - Math.exp(-Math.min(dt, 70) / 75));
      if (Math.abs(target - travel) < .0001) travel = target;
      renderer.info.reset();
      const shot = draw();
      if (sample) {
        // CPU submission time only. GPU completion and presentation are asynchronous.
        canvas.dataset.renderMs = (performance.now() - start).toFixed(3);
        canvas.dataset.sample = String(frames);
      }
      if (shot !== canvas.dataset.shot) canvas.dataset.shot = shot;
      if (calls !== renderer.info.render.calls) {
        calls = renderer.info.render.calls;
        canvas.dataset.calls = String(calls);
      }
      const { geometries, textures } = renderer.info.memory;
      if (memory !== geometries + textures) {
        memory = geometries + textures;
        canvas.dataset.memory = JSON.stringify(renderer.info.memory);
      }
      if (!ready) { ready = true; status('ready'); }
      frame = requestAnimationFrame(tick);
    } catch { fail(); }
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
  document.addEventListener('visibilitychange', sync, { signal });
  window.addEventListener(MODAL_EVENT, sync, { signal });
  resize();
  sizes.observe(host);
  visibility.observe(host);
}
