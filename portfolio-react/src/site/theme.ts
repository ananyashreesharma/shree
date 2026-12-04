import { prefersReducedMotion } from './motion';

export type Theme = 'light' | 'dark';

const PAPER: Record<Theme, string> = { light: '#f6f2e8', dark: '#100f0d' };

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function commit(next: Theme, remember: boolean) {
  document.documentElement.dataset.theme = next;
  if (remember) {
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* private mode: the choice just will not be remembered */
    }
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAPER[next]);
  window.dispatchEvent(new Event('themechange'));
}

type TransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

/** Switches theme with a circle that grows out of the point that was clicked. */
export function applyTheme(next: Theme, origin?: { x: number; y: number }) {
  const doc = document as TransitionDoc;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    commit(next, true);
    return;
  }
  const x = origin?.x ?? window.innerWidth - 48;
  const y = origin?.y ?? 40;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const vt = doc.startViewTransition(() => commit(next, true));
  vt.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        {
          duration: 700,
          easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
          pseudoElement: '::view-transition-new(root)',
        } as KeyframeAnimationOptions,
      );
    })
    .catch(() => undefined);
}

export function toggleTheme(origin?: { x: number; y: number }) {
  applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', origin);
}

/** Until someone picks a theme, follow the system's. */
export function followSystemTheme() {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem('theme');
    } catch {
      stored = null;
    }
    if (stored !== 'light' && stored !== 'dark') commit(mq.matches ? 'dark' : 'light', false);
  };
  mq.addEventListener?.('change', onChange);
  return () => mq.removeEventListener?.('change', onChange);
}
