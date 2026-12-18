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
// Keep loading work in separate tasks. Yielding, unlike a microtask, lets
// the browser process a scroll or route change before the next step.
const yieldTurn = () => new Promise<void>(resolve => setTimeout(resolve, 0));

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
  const context = canvas.getContext('webgl2', { alpha: sequence, antialias: sequence, powerPreference: 'high-performance' });
  if (!context) { status('lost'); return; }
  const gl = context;
  await yieldTurn();
  if (signal.aborted || gl.isContextLost()) {
    if (signal.aborted) gl.getExtension('WEBGL_lose_context')?.loseContext();
    else status('lost');
    return;
  }
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: false });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.info.autoReset = false;
  const host = canvas.parentElement!;
  const mix = sequence ? dissolve(renderer) : null;
  const shots: Partial<Record<Study, Shot>> = {};
  let frame = 0, last = 0, elapsed = 0, slow = 0, visible = false, ready = false;
  let travel = 0, pending = false, idle = 0;
  let warmShot: Study | undefined;
  let stable = 0, quality = 1;
  let width = 0, height = 0;
  const resize = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    const ceiling = Math.min(devicePixelRatio, innerWidth < 720 ? 1.4 : 1.15, Math.sqrt(1850000 / (width * height)));
    const dpr = ceiling * quality;
    const w = Math.round(width * dpr), h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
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
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  let linking: WebGLProgram[] = [];
  // compileAsync's internal polling can outlive a disposed WebGL renderer.
  // Instead sample completion in our cancellable RAF, without a blocking
  // link query, while the poster or the preceding camera is still visible.
  function submit(shot: Shot) {
    const before = renderer.info.programs?.length ?? 0;
    renderer.shadowMap.enabled = shot.shadows;
    renderer.compile(shot.scene, shot.camera);
    if (shot === shots.infrastructure) mix?.compile();
    if (parallel) linking = renderer.info.programs?.slice(before).map(p => p.program) ?? [];
  }
  await yieldTurn();
  if (signal.aborted) return;
  submit(first);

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
        submit(shot);
        warmShot = next;
        pending = false;
      } catch { fail(); }
    };
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(warm, { timeout: 180 });
    else void warm();
  }

  function draw() {
    if (!sequence) { paint(first, travel); return name; }
    const arch = shots.infrastructure, field = shots.intelligence;
    if (!arch && (elapsed > .08 || travel > .01)) prepare('infrastructure');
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
    try {
      if (linking.length && parallel) {
        linking = linking.filter(program => !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
        if (linking.length && !ready) {
          frame = requestAnimationFrame(tick);
          return;
        }
      }
      // Hysteresis: sustained misses lower resolution, isolated stalls do
      // not. Recover gradually after four seconds at a stable cadence.
      slow = dt > 22 ? slow + 1 : Math.max(0, slow - 1);
      stable = dt > 0 && dt < 20 ? stable + dt : 0;
      if ((slow > 12 && quality > .65) || (stable > 4000 && quality < 1)) {
        quality = slow > 12 ? Math.max(.65, quality * .8) : Math.min(1, quality + .1);
        resize();
        stable = slow = 0;
      }
      if (warmShot && !linking.length) {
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
      if (sequence && (!shots.infrastructure || warmShot === 'infrastructure')) target = Math.min(.30, target);
      if (sequence && (!shots.intelligence || warmShot === 'intelligence')) target = Math.min(.61, target);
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
