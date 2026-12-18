import { useEffect, useRef } from 'react';
import { useMode } from '../components/Mode';
import { useI18n } from '../i18n/LangProvider';
import { useReducedMotion } from '../lib/hooks';
import { isModalOpen, MODAL_EVENT } from '../lib/modal';

// Additional spatial renderers must release their resources on dispose.
export interface SpatialLayer {
  pause: (paused: boolean) => void;
  dispose: () => void;
}

const seenKey = 'portfolio.identity.seen';
let seen = false;

function firstVisit() {
  if (seen) return false;
  seen = true;
  try {
    if (localStorage.getItem(seenKey)) return false;
    localStorage.setItem(seenKey, '1');
  } catch {
    // With storage blocked we can remember only this document.
  }
  return true;
}

export function useMotion(chapter: 'identity' | 'catalog', filter = '') {
  const ref = useRef<HTMLDivElement>(null);
  const { mode } = useMode();
  const { lang } = useI18n();
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root || mode !== 'experience' || reduced) {
      if (chapter === 'identity') firstVisit();
      return;
    }
    let cancelled = false;
    let layer: SpatialLayer | undefined;
    const journey = root.querySelector<HTMLElement>('.journey');
    const sync = () => layer?.pause(document.hidden || isModalOpen());
    void import('./sequence').then(({ mount }) => {
      if (cancelled) return;
      const intro = chapter === 'identity' && firstVisit() && window.scrollY < 4 && !document.hidden;
      const active = mount(root, intro);
      layer = active;
      root.dataset.triggers = String(active.count());
      document.addEventListener('visibilitychange', sync);
      window.addEventListener(MODAL_EVENT, sync);
      sync();
    }).catch(() => {
      if (cancelled) return;
      journey?.setAttribute('data-disabled', '');
      console.warn('Motion unavailable. Keeping the static layout.');
    });
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener(MODAL_EVENT, sync);
      layer?.dispose();
      journey?.removeAttribute('data-disabled');
      delete root.dataset.triggers;
    };
  }, [chapter, filter, lang, mode, reduced]);
  return ref;
}
