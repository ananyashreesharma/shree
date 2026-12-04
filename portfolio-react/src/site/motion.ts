import { useEffect, useState, type RefObject } from 'react';

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ---------------------------------------------------------------------------------------
 * Scroll progress, written straight to a CSS variable (--p, 0 to 1) so scroll-driven motion
 * never re-renders React. One listener serves every tracked element.
 *
 *   'sticky' : 0 when the element's top reaches the top of the screen, 1 when its bottom
 *              reaches the bottom (for tall sections with a sticky child).
 *   'pass'   : 0 when the element enters at the bottom, 1 when it leaves at the top.
 * ------------------------------------------------------------------------------------- */

type Mode = 'sticky' | 'pass';
type Tracked = {
  el: HTMLElement;
  mode: Mode;
  onUpdate?: (p: number, rect: DOMRect) => void;
};

const tracked = new Set<Tracked>();
let queued = 0;

function measure() {
  queued = 0;
  const vh = window.innerHeight;
  tracked.forEach((t) => {
    const r = t.el.getBoundingClientRect();
    let p: number;
    if (t.mode === 'sticky') {
      const span = r.height - vh;
      p = span > 0 ? -r.top / span : r.top < 0 ? 1 : 0;
    } else {
      p = (vh - r.top) / (vh + r.height);
    }
    p = Math.min(1, Math.max(0, p));
    t.el.style.setProperty('--p', p.toFixed(4));
    t.onUpdate?.(p, r);
  });
}

function schedule() {
  if (!queued) queued = requestAnimationFrame(measure);
}

export function trackScroll(el: HTMLElement, mode: Mode, onUpdate?: Tracked['onUpdate']) {
  const t: Tracked = { el, mode, onUpdate };
  tracked.add(t);
  if (tracked.size === 1) {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
  }
  schedule();
  return () => {
    tracked.delete(t);
    if (tracked.size === 0) {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    }
  };
}

/** Adds `is-in` to `.reveal` elements the first time they scroll into view. */
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)'));
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Counts up to `target` once the element is on screen. */
export function useCountUp(ref: RefObject<HTMLElement | null>, target: number, ms = 1400) {
  const [value, setValue] = useState(prefersReducedMotion() ? target : 0);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      setValue(target);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / ms);
          setValue(Math.round(target * (1 - Math.pow(1 - p, 4))));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref, target, ms]);
  return value;
}
