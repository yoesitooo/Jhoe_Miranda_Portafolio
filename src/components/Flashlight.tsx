import { useEffect, useRef } from 'react';
import { useFinePointer } from '../lib/hooks';

const RADIUS = 250;

/** Soft light that follows the cursor (desktop only). Moved with transform, once per frame. */
export function Flashlight() {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let raf = 0;
    const place = () => {
      raf = 0;
      el.style.transform = `translate3d(${x - RADIUS}px, ${y - RADIUS}px, 0)`;
    };
    place();
    const move = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(place);
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => {
      window.removeEventListener('mousemove', move);
      cancelAnimationFrame(raf);
    };
  }, [fine]);

  return fine ? <div ref={ref} className="flashlight-glow" aria-hidden="true" /> : null;
}
