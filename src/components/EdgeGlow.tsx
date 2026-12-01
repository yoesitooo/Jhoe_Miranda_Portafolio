import { useEffect, useRef } from 'react';
import { MODAL_EVENT, isModalOpen } from '../lib/modal';
import { useReducedMotion } from '../lib/hooks';

/** Distance in px between the viewport edge and the glow line. */
const INSET = 1;
/** Width of the clip band used while the border draws itself in. */
const BAND = 64;
/** Seconds for a comet to travel the full perimeter. */
const LOOP_SECONDS = 7;
/** Duration of the intro (border tracing from top-center outward). */
const INTRO_MS = 1400;
/** Breathing of the border after the intro: opacity between 1 and BREATH_MIN over BREATH_SECONDS. */
const BREATH_SECONDS = 4;
const BREATH_MIN = 0.55;
/** Opacity step for the breathing: ~11 style updates per second instead of 60. */
const BREATH_STEP = 0.02;
/** Thickness of the top/bottom strips: room for the center flares. */
const STRIP_TB = 112;
/** Thickness of the left/right strips: room for the glow and the comet heads. */
const STRIP_LR = 72;

type Rect = [x: number, y: number, w: number, h: number];
type Side = 'top' | 'bottom' | 'left' | 'right';
const SIDES: Side[] = ['top', 'bottom', 'left', 'right'];

/** One edge strip: a small canvas positioned over its part of the viewport. */
interface Strip {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  /** Position in viewport (CSS px). */
  x: number;
  y: number;
  w: number;
  h: number;
  dpr: number;
  /** Glow strips only: the fully drawn border, for the intro reveal. */
  cache?: HTMLCanvasElement;
}

function radialSprite(radius: number, stops: [number, string][]): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = radius * 2;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, radius * 2, radius * 2);
  return canvas;
}

const intersects = (s: Strip, [x, y, w, h]: Rect) => x < s.x + s.w && x + w > s.x && y < s.y + s.h && y + h > s.y;

/**
 * Animated neon border around the viewport.
 *  - glow strips hold the static glowing border (traced in during the intro, then breathing);
 *  - spark strips hold two comets running around the perimeter in opposite directions,
 *    flaring when they cross the top and bottom centers.
 *
 * The effect is drawn on four thin strips along the edges instead of full-viewport
 * canvases, so each frame only repaints the edges: the compositor never has to
 * redraw (or re-blur, under a dialog backdrop) the middle of the screen.
 * It pauses while a modal dialog is open or the tab is hidden.
 * Returns a cleanup function.
 */
function startEdgeGlow(
  glowCanvases: HTMLCanvasElement[],
  sparkCanvases: HTMLCanvasElement[],
  color: string,
  reducedMotion: boolean,
): () => void {
  const hex = color.replace('#', '');
  const rgbValues = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const rgb = rgbValues.join(',');
  const rgbLight = rgbValues.map((c) => Math.round(c + (255 - c) * 0.7)).join(',');

  const headSprite = radialSprite(48, [
    [0, 'rgba(255,255,255,1)'],
    [0.12, `rgba(${rgbLight},.9)`],
    [0.35, `rgba(${rgb},.35)`],
    [1, `rgba(${rgb},0)`],
  ]);
  const flareSprite = radialSprite(96, [
    [0, 'rgba(255,255,255,.9)'],
    [0.15, `rgba(${rgbLight},.55)`],
    [0.45, `rgba(${rgb},.18)`],
    [1, `rgba(${rgb},0)`],
  ]);

  const toStrip = (canvas: HTMLCanvasElement): Strip => ({
    canvas,
    ctx: canvas.getContext('2d')!,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    dpr: 1,
  });
  const glowStrips = glowCanvases.map(toStrip);
  const sparkStrips = sparkCanvases.map(toStrip);
  const dirty: Rect[] = [];

  let width = 0;
  let height = 0;
  let perimeter = 0;
  let introDone = reducedMotion;
  let introStart = 0;
  let loopStart = 0;
  let raf = 0;
  let pausedAt = 0;
  let breathOpacity = 1;

  /** Point on the perimeter at distance `d`, starting at top-center and going clockwise. */
  function pointAt(d: number): [number, number] {
    d = ((d % perimeter) + perimeter) % perimeter;
    const w = width - 2;
    const h = height - 2;
    const half = w / 2;
    if (d < half) return [width / 2 + d, INSET];
    d -= half;
    if (d < h) return [width - INSET, INSET + d];
    d -= h;
    if (d < w) return [width - INSET - d, height - INSET];
    d -= w;
    if (d < h) return [INSET, height - INSET - d];
    d -= h;
    return [INSET + d, INSET];
  }

  /** Map viewport coordinates onto a strip's canvas. */
  function useViewportCoords(s: Strip) {
    s.ctx.setTransform(s.dpr, 0, 0, s.dpr, -s.x * s.dpr, -s.y * s.dpr);
  }

  function layout(s: Strip, side: Side, dpr: number) {
    const tb = Math.min(STRIP_TB, height / 2);
    if (side === 'top') Object.assign(s, { x: 0, y: 0, w: width, h: tb });
    if (side === 'bottom') Object.assign(s, { x: 0, y: height - tb, w: width, h: tb });
    if (side === 'left') Object.assign(s, { x: 0, y: tb, w: STRIP_LR, h: Math.max(0, height - tb * 2) });
    if (side === 'right') Object.assign(s, { x: width - STRIP_LR, y: tb, w: STRIP_LR, h: Math.max(0, height - tb * 2) });
    s.dpr = dpr;
    s.canvas.style.transform = `translate(${s.x}px, ${s.y}px)`;
    s.canvas.style.width = `${s.w}px`;
    s.canvas.style.height = `${s.h}px`;
    s.canvas.width = Math.max(1, Math.round(s.w * dpr));
    s.canvas.height = Math.max(1, Math.round(s.h * dpr));
  }

  function renderBorderCache(s: Strip) {
    const cache = s.cache ?? document.createElement('canvas');
    s.cache = cache;
    cache.width = s.canvas.width;
    cache.height = s.canvas.height;
    const ctx = cache.getContext('2d')!;
    ctx.setTransform(s.dpr, 0, 0, s.dpr, -s.x * s.dpr, -s.y * s.dpr);
    ctx.lineJoin = 'round';
    const layers = [
      width > 880 ? { lw: 30, a: 0.05, blur: 44 } : null,
      { lw: 12, a: 0.1, blur: 22 },
      { lw: 5, a: 0.3, blur: 10 },
      { lw: 1.5, a: 1, blur: 4 },
    ];
    for (const layer of layers) {
      if (!layer) continue;
      ctx.shadowColor = `rgba(${rgb},.85)`;
      ctx.shadowBlur = layer.blur * s.dpr;
      ctx.strokeStyle = `rgba(${rgb},${layer.a})`;
      ctx.lineWidth = layer.lw;
      ctx.strokeRect(INSET, INSET, width - 2, height - 2);
    }
  }

  /** Draws the border, revealed symmetrically from top-center up to `progress` (0–1). */
  function drawBorder(progress: number) {
    for (const s of glowStrips) {
      const { ctx, cache } = s;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, s.canvas.width, s.canvas.height);
      if (progress <= 0 || !cache) continue;
      if (progress >= 1) {
        ctx.drawImage(cache, 0, 0);
        continue;
      }
      const reach = (perimeter / 2) * progress;
      const half = width / 2;
      ctx.save();
      useViewportCoords(s);
      ctx.beginPath();
      const top = Math.min(reach, half);
      ctx.rect(half - top, 0, top * 2, BAND);
      if (reach > half) {
        const side = Math.min(reach - half, height);
        ctx.rect(0, 0, BAND, side);
        ctx.rect(width - BAND, 0, BAND, side);
        if (reach > half + height) {
          const bottom = reach - half - height;
          ctx.rect(0, height - BAND, bottom, BAND);
          ctx.rect(width - bottom, height - BAND, bottom, BAND);
        }
      }
      ctx.clip();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(cache, 0, 0);
      ctx.restore();
    }
  }

  /** A comet whose head is at `pos`, trailing `length` px behind it in direction `dir`. */
  function drawComet(pos: number, dir: number, length: number, alpha: number) {
    const points: [number, number][] = [];
    for (let i = 0; i <= 16; i++) points.push(pointAt(pos - dir * length * (i / 16)));
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const [x, y] of points) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    const head = points[0];
    const bounds: Rect = [minX - 28, minY - 28, maxX - minX + 56, maxY - minY + 56];
    dirty.push(bounds);

    for (const s of sparkStrips) {
      if (!intersects(s, bounds)) continue;
      const { ctx } = s;
      useViewportCoords(s);
      for (let i = 0; i < 16; i++) {
        const a = points[i];
        const b = points[i + 1];
        const falloff = 1 - i / 16;
        const strength = falloff * falloff * alpha;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.strokeStyle = `rgba(${rgb},${0.22 * strength})`;
        ctx.lineWidth = 3 + 9 * falloff;
        ctx.stroke();
        ctx.strokeStyle = `rgba(${rgbLight},${0.9 * strength})`;
        ctx.lineWidth = 1 + 1.6 * falloff;
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
      ctx.drawImage(headSprite, head[0] - 26, head[1] - 26, 52, 52);
      ctx.globalAlpha = 1;
    }
  }

  function drawFlare(x: number, y: number, strength: number) {
    if (strength <= 0) return;
    const r = 40 + 70 * strength;
    const bounds: Rect = [x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4];
    dirty.push(bounds);
    for (const s of sparkStrips) {
      if (!intersects(s, bounds)) continue;
      useViewportCoords(s);
      s.ctx.globalAlpha = strength;
      s.ctx.drawImage(flareSprite, x - r, y - r, r * 2, r * 2);
      s.ctx.globalAlpha = 1;
    }
  }

  function clearDirty() {
    for (const rect of dirty) {
      for (const s of sparkStrips) {
        if (!intersects(s, rect)) continue;
        useViewportCoords(s);
        s.ctx.clearRect(Math.floor(rect[0]) - 1, Math.floor(rect[1]) - 1, Math.ceil(rect[2]) + 3, Math.ceil(rect[3]) + 3);
      }
    }
    dirty.length = 0;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    clearDirty();
    for (const s of sparkStrips) s.ctx.globalCompositeOperation = 'lighter';

    if (!introDone) {
      const t = Math.min(1, (now - introStart) / INTRO_MS);
      const eased = 1 - (1 - t) ** 3;
      drawBorder(eased);
      const reach = (perimeter / 2) * eased;
      const fade = 1 - Math.max(0, (t - 0.85) / 0.15);
      drawComet(reach, 1, 140, fade);
      drawComet(-reach, -1, 140, fade);
      if (t >= 1) {
        introDone = true;
        loopStart = now + 600;
      }
      return;
    }

    breathe(now);
    if (now < loopStart) return;
    const elapsed = (now - loopStart) / 1000;
    const pos = ((elapsed / LOOP_SECONDS) % 1) * perimeter;
    const length = Math.min(320, perimeter * 0.06);
    const fadeIn = Math.min(1, elapsed / 0.8);
    drawComet(pos, 1, length, fadeIn);
    drawComet(-pos, -1, length, fadeIn);

    const toBottom = Math.abs(pos - perimeter / 2);
    const toTop = Math.min(pos, perimeter - pos);
    if (toBottom < 90) drawFlare(width / 2, height - INSET, (1 - toBottom / 90) * fadeIn);
    if (toTop < 90) drawFlare(width / 2, INSET, (1 - toTop / 90) * fadeIn);
  }

  /**
   * Slow "breathing" of the border (ease-in-out, like the original CSS animation),
   * quantized so the layer opacity only changes a few times per second.
   */
  function breathe(now: number) {
    const phase = (((now - loopStart + 600) / 1000) % BREATH_SECONDS) / BREATH_SECONDS;
    const raw = BREATH_MIN + ((1 - BREATH_MIN) * (1 + Math.cos(phase * 2 * Math.PI))) / 2;
    const quantized = Math.round(raw / BREATH_STEP) * BREATH_STEP;
    if (Math.abs(quantized - breathOpacity) < BREATH_STEP / 2) return;
    breathOpacity = quantized;
    const value = String(quantized);
    for (const s of glowStrips) s.canvas.style.opacity = value;
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    perimeter = 2 * (width - 2) + 2 * (height - 2);
    const dpr = window.devicePixelRatio || 1;
    glowStrips.forEach((s, i) => {
      layout(s, SIDES[i], Math.min(dpr, 2));
      renderBorderCache(s);
    });
    sparkStrips.forEach((s, i) => {
      layout(s, SIDES[i], Math.min(dpr, 1.5));
      s.ctx.lineCap = 'round';
    });
    dirty.length = 0;
    drawBorder(introDone ? 1 : 0);
  }

  const canRun = () => !reducedMotion && !document.hidden && !isModalOpen();
  const start = () => {
    if (!raf && canRun()) raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  /** Pause/resume, shifting the clocks so the animation continues where it stopped. */
  const syncRunning = () => {
    if (canRun()) {
      if (pausedAt) {
        const paused = performance.now() - pausedAt;
        loopStart += paused;
        introStart += paused;
        pausedAt = 0;
      }
      start();
    } else if (raf) {
      pausedAt = performance.now();
      stop();
    }
  };

  const abort = new AbortController();
  let resizeTimer = 0;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth !== width || window.innerHeight !== height) resize();
      }, 120);
    },
    { signal: abort.signal },
  );
  document.addEventListener('visibilitychange', syncRunning, { signal: abort.signal });
  window.addEventListener(MODAL_EVENT, syncRunning, { signal: abort.signal });

  resize();
  if (reducedMotion) {
    drawBorder(1);
  } else {
    introStart = performance.now();
    start();
  }

  return () => {
    stop();
    clearTimeout(resizeTimer);
    abort.abort();
    glowStrips.forEach((s) => (s.canvas.style.opacity = ''));
  };
}

export function EdgeGlow({ color }: { color: string }) {
  const glowRefs = useRef<HTMLCanvasElement[]>([]);
  const sparkRefs = useRef<HTMLCanvasElement[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (glowRefs.current.length === 4 && sparkRefs.current.length === 4) {
      return startEdgeGlow(glowRefs.current, sparkRefs.current, color, reduced);
    }
  }, [color, reduced]);

  return (
    <div className="edge-glow-layer" aria-hidden="true">
      {SIDES.map((side, i) => (
        <canvas key={`glow-${side}`} ref={(el) => void (el && (glowRefs.current[i] = el))} className="edge-glow" />
      ))}
      {SIDES.map((side, i) => (
        <canvas key={`spark-${side}`} ref={(el) => void (el && (sparkRefs.current[i] = el))} className="edge-glow" />
      ))}
    </div>
  );
}
