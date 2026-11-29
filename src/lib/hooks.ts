import { useCallback, useEffect, useState, useSyncExternalStore, type MouseEvent } from 'react';

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');

/** True once the page has scrolled past `threshold` px. */
export function useScrolled(threshold: number): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [threshold]);
  return scrolled;
}

/**
 * 3D tilt + cursor spotlight for cards. Sets --mx/--my for the radial
 * highlight and rotates the element toward the pointer.
 */
export function useTilt(maxX = 8, maxY = 10) {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  if (!fine || reduced) return {};
  return {
    onMouseMove(e: MouseEvent<HTMLElement>) {
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
      el.style.transform = `perspective(1000px) translateY(-4px) rotateX(${(y - 0.5) * -maxX}deg) rotateY(${(x - 0.5) * maxY}deg)`;
    },
    onMouseLeave(e: MouseEvent<HTMLElement>) {
      e.currentTarget.style.transform = '';
    },
  };
}
