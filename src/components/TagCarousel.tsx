import { useEffect, useMemo, useRef, useState } from 'react';
import type { StackItem } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import { useReducedMotion } from '../lib/hooks';
import { useMode } from './Mode';
import { isModalOpen, MODAL_EVENT } from '../lib/modal';

function TagPill({ item }: { item: StackItem }) {
  const { kind } = useI18n();
  return (
    <span className="tag-pill">
      <span className="tag-pill__dot" />
      <span>{item.name}</span>
      <span className="tag-pill__kind">{kind(item.kind)}</span>
    </span>
  );
}

/**
 * Full-bleed band of tech pills drifting left→right at random speeds,
 * laid out in rows. Falls back to a static wrap with reduced motion.
 */
export function TagCarousel({ items }: { items: StackItem[] }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const { mode } = useMode();
  const reduced = useReducedMotion() || mode === 'professional';
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  const rows = width <= 640 ? 4 : 7;
  const perRow = Math.max(2, Math.ceil(width / 420));

  // Spread the items so neighbours in a row aren't consecutive in the list.
  const pills = useMemo(
    () =>
      items.length
        ? Array.from({ length: rows * perRow }, (_, i) => items[(i * 5 + Math.floor(i / perRow)) % items.length])
        : [],
    [items, rows, perRow],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !width) return;
    const trackWidth = el.clientWidth;
    const rowHeight = el.clientHeight / rows;

    const sprites = Array.from(el.children as HTMLCollectionOf<HTMLElement>).map((node, i) => {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      const jitter = (Math.random() - 0.5) * Math.max(0, rowHeight - h - 12);
      return {
        node,
        w,
        x: (col / perRow) * (trackWidth + w) - w + Math.random() * 80,
        y: row * rowHeight + (rowHeight - h) / 2 + jitter,
        speed: 18 + Math.random() * 22,
      };
    });

    const paint = () => {
      for (const s of sprites) s.node.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
    };
    paint();

    let raf = 0;
    let last = 0;
    let visible = false;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const s of sprites) {
        s.x += s.speed * dt;
        if (s.x > trackWidth) s.x = -s.w;
      }
      paint();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf || !visible || document.hidden || isModalOpen()) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(el);
    const onVisibility = () => (document.hidden || isModalOpen() ? stop() : start());
    window.addEventListener(MODAL_EVENT, onVisibility);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener(MODAL_EVENT, onVisibility);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [pills, rows, perRow, width, reduced]);

  if (reduced) {
    return (
      <div className="tag-carousel is-static" aria-label={t('technologies')}>
        {items.map((item) => (
          <TagPill key={item.name} item={item} />
        ))}
      </div>
    );
  }

  return (
    <div className="tag-carousel" ref={ref} aria-label={t('technologies')}>
      {pills.map((item, i) => (
        <TagPill key={i} item={item} />
      ))}
    </div>
  );
}
