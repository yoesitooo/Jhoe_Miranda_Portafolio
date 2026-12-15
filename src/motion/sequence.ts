import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register once. Calling the static enable() on every route would attach
// additional orientation listeners and start a new global RAF loop each time.
gsap.registerPlugin(ScrollTrigger);

/** One timeline for the opening shot. The base name and controls never fade. */
function initialize() {
  return gsap.timeline({ defaults: { ease: 'power2.out' } })
    .set('.folio-grid', { opacity: 1 })
    .from('.folio-grid i', { scaleY: 0, transformOrigin: 'top', duration: .34, stagger: .018 }, 0)
    .from('.folio-grid b', { scaleX: 0, transformOrigin: 'left', duration: .34, stagger: .036 }, .09)
    .to('.folio-init', { opacity: 1, duration: .12 }, .06)
    .to('.folio-mask', { clipPath: 'inset(0 0% 0 0%)', duration: .44 }, .14)
    .from('.stage-surface', { scale: .967, transformOrigin: 'center', duration: .84 }, .2)
    .to('.folio-grid', { opacity: 0, duration: .43 }, .55)
    .to('.folio-mask', { clipPath: 'inset(0 0% 0 100%)', duration: .54, ease: 'power2.inOut' }, .56)
    .to('.folio-init', { opacity: 0, duration: .2 }, .88);
}

/** Progress follows native vertical scroll directly, including keyboard jumps. */
function chapters(root: HTMLElement) {
  const portrait = root.querySelector<HTMLElement>('.stage-surface');
  if (portrait) {
    ScrollTrigger.create({
      trigger: portrait, start: 'top 12%', end: 'bottom top',
      onUpdate: ({ progress }) => { portrait.dataset.progress = progress.toFixed(4); },
    });
  }

  for (const heading of root.querySelectorAll('.folio-note h2, .folio-work h2, .folio-stack h2')) {
    gsap.from(heading, {
      y: 22, opacity: .68, ease: 'power1.out',
      scrollTrigger: { trigger: heading.parentElement!, start: 'top 96%', end: 'top 66%', scrub: true },
    });
  }

  for (const image of root.querySelectorAll('.folio-cover img, .work-image img')) {
    // Crop the cover independently of its CSS hover transform and its clickable text.
    gsap.fromTo(image, { clipPath: 'inset(0 0 32% 0)' }, {
      clipPath: 'inset(0 0 0% 0)', ease: 'power2.out',
      scrollTrigger: { trigger: image, start: 'top bottom', end: 'top 62%', scrub: true },
    });
  }
}

export function mount(root: HTMLElement, intro: boolean) {
  let opening: gsap.core.Timeline | undefined;
  let disposed = false;
  let paused = false;
  const context = gsap.context(() => {
    if (intro && root.querySelector('.folio-grid')) opening = initialize();
    chapters(root);
  }, root);
  const triggers = ScrollTrigger.getAll().filter(trigger => root.contains(trigger.trigger ?? null));

  return {
    count: () => ScrollTrigger.getAll().length,
    pause(value: boolean) {
      if (disposed || paused === value) return;
      paused = value;
      opening?.paused(value);
      for (const trigger of triggers) {
        if (value) trigger.disable(false);
        else trigger.enable(false, true);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      context.revert();
    },
  };
}
