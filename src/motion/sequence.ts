import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register once. Calling the static enable() on every route would attach
// additional orientation listeners and start a new global RAF loop each time.
gsap.registerPlugin(ScrollTrigger);

/** One timeline for the opening shot. The base name and controls stay visible during initialization. */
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

/** One native scroll range shared by the camera and the editorial layers. */
function journey(root: HTMLElement) {
  const rail = root.querySelector<HTMLElement>('.journey');
  const hero = rail?.querySelector<HTMLElement>('.folio--experience');
  const study = hero?.querySelector<HTMLElement>('.study');
  const surface = study?.querySelector<HTMLElement>('.stage-surface');
  if (!rail || !hero || !study || !surface) return;

  // Keep the name in the heading tree. autoAlpha skips controls once offstage.
  const cue = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } })
    .to({}, { duration: 1 }, 0)
    .to('.folio-kicker, .folio--experience h1', { y: -28, opacity: 0, duration: .12 }, .14)
    .to('.folio-profile, .folio--experience nav, .study figcaption',
      { y: -12, autoAlpha: 0, duration: .09 }, .14)
    .fromTo(hero, { '--expand': 0 }, { '--expand': 1, duration: .23 }, .14)
    .fromTo('.chapter-arch', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .10 }, .32)
    .to('.chapter-arch', { y: -22, autoAlpha: 0, duration: .08 }, .57)
    .fromTo('.chapter-intel', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .10 }, .65);

  // The renderer damps raw progress itself. Only smooth the text and expansion here.
  const state = { value: 0 };
  const ease = gsap.quickTo(state, 'value', {
    duration: .36, ease: 'power3.out', onUpdate: () => { cue.progress(state.value); },
  });
  let active = false;
  const seek = (progress: number, immediate = false) => {
    const value = active ? progress : 0;
    surface.dataset.progress = value.toFixed(5);
    if (immediate) {
      ease.tween.pause();
      state.value = value;
      cue.progress(value);
    } else ease(value, state.value);
  };

  ScrollTrigger.create({
    trigger: rail,
    start: () => {
      active = !study.hasAttribute('data-static');
      // Let a tall opening (small screen, zoom, multiline links) scroll into view
      // before it sticks, so the bottom navigation remains reachable naturally.
      const top = Math.min(0, window.innerHeight - hero.offsetHeight);
      hero.style.setProperty('--journey-top', top + 'px');
      // After the links exit, recover the canvas area lost to a tall nav.
      // offsetTop/offsetHeight ignore the current animated transform.
      const center = top + study.offsetTop + surface.offsetHeight / 2;
      const target = window.innerHeight * (window.innerHeight <= 540 ? .30 : .40);
      hero.style.setProperty('--journey-shift', Math.max(0, target - center) + 'px');
      return 'top ' + top + 'px';
    },
    end: 'bottom bottom',
    onUpdate: ({ progress }) => seek(progress),
    onRefresh: ({ progress }) => seek(progress, true),
  });

  // Static fallback, late fonts and translated controls can change the track
  // independently of a viewport resize. Recompute all downstream starts once.
  let frame = 0;
  let railHeight = rail.offsetHeight, heroHeight = hero.offsetHeight;
  const sizes = new ResizeObserver(() => {
    // The initial observer notification duplicates the trigger's own refresh.
    if (railHeight === rail.offsetHeight && heroHeight === hero.offsetHeight) return;
    railHeight = rail.offsetHeight;
    heroHeight = hero.offsetHeight;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      ScrollTrigger.refresh();
    });
  });
  sizes.observe(rail);
  sizes.observe(hero);
  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    delete surface.dataset.progress;
    hero.style.removeProperty('--journey-top');
    hero.style.removeProperty('--journey-shift');
  };
}

function chapters(root: HTMLElement) {
  const stop = journey(root);

  for (const heading of root.querySelectorAll('.folio-note h2, .folio-work h2, .folio-stack h2, .trajectory h2, .connection h2')) {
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
  return stop;
}

export function mount(root: HTMLElement, intro: boolean) {
  let opening: gsap.core.Timeline | undefined;
  let disposed = false;
  let paused = false;
  const context = gsap.context(() => {
    if (intro && root.querySelector('.folio-grid')) opening = initialize();
    return chapters(root);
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
