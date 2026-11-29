import { useEffect, useRef } from 'react';
import { useFinePointer } from '../lib/hooks';

/** Soft light that follows the cursor (desktop only). */
export function Flashlight() {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e: MouseEvent) => {
      el.style.setProperty('--x', `${e.clientX}px`);
      el.style.setProperty('--y', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, [fine]);

  return fine ? <div ref={ref} className="flashlight-glow" aria-hidden="true" /> : null;
}
