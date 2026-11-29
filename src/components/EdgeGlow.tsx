import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../lib/hooks';

/** Distance in px between the viewport edge and the glow line. */
const INSET = 1;
/** Width of the clip band used while the border draws itself in. */
const BAND = 64;
/** Seconds for a comet to travel the full perimeter. */
const LOOP_SECONDS = 7;
/** Duration of the intro (border tracing from top-center outward). */
const INTRO_MS = 1400;

type Rect = [x: number, y: number, w: number, h: number];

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

/**
 * Animated neon border around the viewport.
 *  - `glowCanvas` holds the static glowing border (traced in during the intro, then breathes via CSS).
 *  - `sparkCanvas` holds two comets running around the perimeter in opposite directions,
 *    flaring when they cross the top and bottom centers.
 * Returns a cleanup function.
 */
function startEdgeGlow(
  glowCanvas: HTMLCanvasElement,
  sparkCanvas: HTMLCanvasElement,
  color: string,
  reducedMotion: boolean,
): () => void {
  const glow = glowCanvas.getContext('2d');
  const spark = sparkCanvas.getContext('2d');
  if (!glow || !spark) return () => {};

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
  const borderCache = document.createElement('canvas');
  const dirty: Rect[] = [];

  let width = 0;
  let height = 0;
  let perimeter = 0;
  let glowDpr = 1;
  let sparkDpr = 1;
  let introDone = reducedMotion;
  let introStart = 0;
  let loopStart = 0;
  let raf = 0;
  let hiddenAt = 0;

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

  function renderBorderCache() {
    borderCache.width = glowCanvas.width;
    borderCache.height = glowCanvas.height;
    const ctx = borderCache.getContext('2d')!;
    ctx.setTransform(glowDpr, 0, 0, glowDpr, 0, 0);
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
      ctx.shadowBlur = layer.blur * glowDpr;
      ctx.strokeStyle = `rgba(${rgb},${layer.a})`;
      ctx.lineWidth = layer.lw;
      ctx.strokeRect(INSET, INSET, width - 2, height - 2);
    }
  }

  /** Draws the border, revealed symmetrically from top-center up to `progress` (0–1). */
  function drawBorder(progress: number) {
    glow!.setTransform(1, 0, 0, 1, 0, 0);
    glow!.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
    if (progress <= 0) return;
    if (progress >= 1) {
      glow!.drawImage(borderCache, 0, 0);
      return;
    }
    const reach = (perimeter / 2) * progress;
    const half = width / 2;
    glow!.save();
    glow!.setTransform(glowDpr, 0, 0, glowDpr, 0, 0);
    glow!.beginPath();
    const top = Math.min(reach, half);
    glow!.rect(half - top, 0, top * 2, BAND);
    if (reach > half) {
      const side = Math.min(reach - half, height);
      glow!.rect(0, 0, BAND, side);
      glow!.rect(width - BAND, 0, BAND, side);
      if (reach > half + height) {
        const bottom = reach - half - height;
        glow!.rect(0, height - BAND, bottom, BAND);
        glow!.rect(width - bottom, height - BAND, bottom, BAND);
      }
    }
    glow!.clip();
    glow!.setTransform(1, 0, 0, 1, 0, 0);
    glow!.drawImage(borderCache, 0, 0);
    glow!.restore();
  }

  function markDirty(x: number, y: number, r: number) {
    dirty.push([x - r, y - r, r * 2, r * 2]);
  }

  /** A comet whose head is at `pos`, trailing `length` px behind it in direction `dir`. */
  function drawComet(pos: number, dir: number, length: number, alpha: number) {
    const points: [number, number][] = [];
    for (let i = 0; i <= 16; i++) points.push(pointAt(pos - dir * length * (i / 16)));
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < 16; i++) {
      const a = points[i];
      const b = points[i + 1];
      const falloff = 1 - i / 16;
      const strength = falloff * falloff * alpha;
      spark!.beginPath();
      spark!.moveTo(a[0], a[1]);
      spark!.lineTo(b[0], b[1]);
      spark!.strokeStyle = `rgba(${rgb},${0.22 * strength})`;
      spark!.lineWidth = 3 + 9 * falloff;
      spark!.stroke();
      spark!.strokeStyle = `rgba(${rgbLight},${0.9 * strength})`;
      spark!.lineWidth = 1 + 1.6 * falloff;
      spark!.stroke();
      minX = Math.min(minX, a[0], b[0]);
      maxX = Math.max(maxX, a[0], b[0]);
      minY = Math.min(minY, a[1], b[1]);
      maxY = Math.max(maxY, a[1], b[1]);
    }
    dirty.push([minX - 10, minY - 10, maxX - minX + 20, maxY - minY + 20]);
    const head = points[0];
    spark!.globalAlpha = alpha;
    spark!.drawImage(headSprite, head[0] - 26, head[1] - 26, 52, 52);
    spark!.globalAlpha = 1;
    markDirty(head[0], head[1], 28);
  }

  function drawFlare(x: number, y: number, strength: number) {
    if (strength <= 0) return;
    const r = 40 + 70 * strength;
    spark!.globalAlpha = strength;
    spark!.drawImage(flareSprite, x - r, y - r, r * 2, r * 2);
    spark!.globalAlpha = 1;
    markDirty(x, y, r + 2);
  }

  function clearDirty() {
    for (const [x, y, w, h] of dirty) {
      spark!.clearRect(Math.floor(x) - 1, Math.floor(y) - 1, Math.ceil(w) + 3, Math.ceil(h) + 3);
    }
    dirty.length = 0;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    clearDirty();
    spark!.globalCompositeOperation = 'lighter';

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
        glowCanvas.classList.add('is-breathing');
        loopStart = now + 600;
      }
      return;
    }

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

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    perimeter = 2 * (width - 2) + 2 * (height - 2);
    const dpr = window.devicePixelRatio || 1;
    glowDpr = Math.min(dpr, 2);
    sparkDpr = Math.min(dpr, 1.5);
    glowCanvas.width = Math.round(width * glowDpr);
    glowCanvas.height = Math.round(height * glowDpr);
    sparkCanvas.width = Math.round(width * sparkDpr);
    sparkCanvas.height = Math.round(height * sparkDpr);
    spark!.setTransform(sparkDpr, 0, 0, sparkDpr, 0, 0);
    spark!.lineCap = 'round';
    dirty.length = 0;
    renderBorderCache();
    if (introDone) drawBorder(1);
  }

  const start = () => {
    if (!raf && !reducedMotion && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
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
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        hiddenAt = performance.now();
        stop();
      } else {
        // Shift the clocks so the animation resumes where it paused.
        const paused = performance.now() - hiddenAt;
        loopStart += paused;
        introStart += paused;
        start();
      }
    },
    { signal: abort.signal },
  );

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
    glowCanvas.classList.remove('is-breathing');
  };
}

export function EdgeGlow({ color }: { color: string }) {
  const glowRef = useRef<HTMLCanvasElement>(null);
  const sparkRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (glowRef.current && sparkRef.current) {
      return startEdgeGlow(glowRef.current, sparkRef.current, color, reduced);
    }
  }, [color, reduced]);

  return (
    <>
      <canvas ref={glowRef} className="edge-glow" aria-hidden="true" />
      <canvas ref={sparkRef} className="edge-glow" aria-hidden="true" />
    </>
  );
}
