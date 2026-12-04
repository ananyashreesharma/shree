import React, { useEffect, useRef } from 'react';
import { buildRope } from './rope/ropeGeometry';
import { perspective, RopeRenderer, translation, yawPitch } from './rope/ropeRenderer';
import { prefersReducedMotion } from './motion';

/*
 * The hero: a rope that draws itself in from the left, ties a knot, cinches tight with a
 * twang and settles. The timings borrow from the Knot app (a spring cinch, then a decaying
 * ripple along the thread), stretched a little for a first impression.
 */

const FOV = (30 * Math.PI) / 180;
const RADIUS = 0.058;
const LOOSE = 1.24;

type Layout = { knotFrac: number; lineY: number; knotX: number };

/**
 * Where the knot sits, as fractions of the rope's box. On phones and tall screens the rope
 * gets its own band between the words and the buttons (see .hero-rope in site.css).
 */
const BAND_QUERY = '(max-width: 760px), (max-aspect-ratio: 1/1)';
function layoutFor(aspect: number, band: boolean): Layout {
  if (band) return { knotFrac: 0.66, lineY: 0.84, knotX: 0.6 };
  if (aspect >= 1.5) return { knotFrac: 0.4, lineY: 0.68, knotX: 0.76 };
  return { knotFrac: 0.34, lineY: 0.68, knotX: 0.79 };
}

/** The Knot app's spring: 1 - e^(-kp) cos(wp). */
function spring(p: number, k: number, w: number) {
  return p >= 1 ? 1 : 1 - Math.exp(-k * p) * Math.cos(w * p);
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function cssColor(name: string): [number, number, number] {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const m = raw.match(/^#([0-9a-f]{6})$/i);
  if (!m) return [0.85, 0.27, 0.17];
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function KnotHero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const hit = hitRef.current;
    if (!wrap || !canvas || !hit) return;

    let renderer: RopeRenderer;
    try {
      renderer = new RopeRenderer(canvas);
    } catch {
      wrap.classList.add('is-fallback');
      return;
    }

    const reduce = prefersReducedMotion();
    let width = 1;
    let height = 1;
    let layout = layoutFor(1.5, false);
    const bandMq = window.matchMedia(BAND_QUERY);
    let tailBuiltFor = 0;
    let proj = perspective(FOV, 1, 0.1, 50);
    let mv = translation(0, 0, -5);
    let cam: [number, number, number] = [0, 0, 5];
    let twangX = 0;
    let color = cssColor('--rope');
    let dark = document.documentElement.dataset.theme === 'dark' ? 1 : 0;

    // Animation state
    const start = performance.now();
    const DRAW_MS = 1900;
    let cinchAt = reduce ? -1e9 : start + DRAW_MS;
    let loosenFrom = 0; // when a re-tie began, or 0
    let yaw = 0;
    let pitch = 0;
    let targetYaw = 0;
    let targetPitch = 0;
    let visible = true;
    let raf = 0;
    let last = start;

    const fit = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, Math.round(r.width * dpr));
      height = Math.max(1, Math.round(r.height * dpr));
      renderer.resize(width, height);
      const aspect = r.width / Math.max(1, r.height);
      layout = layoutFor(aspect, bandMq.matches);
      const visH = 1 / layout.knotFrac;
      const visW = visH * aspect;
      const dist = visH / (2 * Math.tan(FOV / 2));
      const tx = (layout.knotX - 0.5) * visW;
      const ty = (0.5 - layout.lineY) * visH;
      proj = perspective(FOV, aspect, 0.1, dist * 4);
      mv = translation(tx, ty, -dist);
      cam = [-tx, -ty, dist];
      twangX = 0;
      const needed = visW / 2 + Math.abs(tx) + 0.4;
      if (needed > tailBuiltFor || needed < tailBuiltFor * 0.6) {
        tailBuiltFor = needed * 1.15;
        renderer.setMesh(buildRope(tailBuiltFor));
      }
      // The invisible button that sits over the knot, for clicks and keyboard
      const kh = r.height * layout.knotFrac;
      hit.style.left = `${layout.knotX * 100}%`;
      hit.style.top = `${((layout.lineY * r.height - kh * 0.5) / r.height) * 100}%`;
      hit.style.width = `${kh * 1.1}px`;
      hit.style.height = `${kh * 1.1}px`;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const mesh = renderer.mesh;
      if (!mesh) return;

      // 1. Drawing the thread in, loose
      const drawP = reduce ? 1 : clamp01((now - start) / DRAW_MS);
      const head = reduce ? 1.01 : 0.02 + easeInOut(drawP) * 1.0;

      // 2. Cinch: loose to tight on the app's cinch spring (k 5, w 12)
      let loose = 1;
      if (!reduce) {
        if (now < cinchAt) loose = LOOSE;
        else loose = LOOSE + (1 - LOOSE) * spring(clamp01((now - cinchAt) / 400), 5, 12);
        if (loosenFrom) {
          const p = clamp01((now - loosenFrom) / 240);
          loose = Math.max(loose, 1 + (LOOSE - 1) * (1 - Math.pow(1 - p, 3)));
        }
      }

      // 3. The twang, with the app's numbers: amplitude 4.2 e^(-τ/0.32)(1 - e^(-τ/0.025)),
      // at a 150 ms period, scaled from points to this scene
      let amp = 0;
      let phase = 0;
      const tau = (now - cinchAt) / 1000;
      if (!reduce && tau > 0 && tau < 2.5) {
        amp = 0.022 * Math.exp(-tau / 0.32) * (1 - Math.exp(-tau / 0.025));
        phase = (2 * Math.PI * tau) / 0.15;
      }

      // 4. Turn the knot towards the pointer, with a slow idle sway
      if (!reduce) {
        const t = now / 1000;
        const swayY = Math.sin(t * 0.45) * 0.22;
        const swayP = Math.sin(t * 0.31 + 1) * 0.08;
        const k = 1 - Math.exp(-dt * 4);
        yaw += (targetYaw + swayY - yaw) * k;
        pitch += (targetPitch + swayP - pitch) * k;
      }

      renderer.draw({
        proj,
        mv,
        knotRot: yawPitch(yaw, pitch),
        camPos: cam,
        loose,
        head,
        radius: RADIUS,
        twang: [twangX, amp, phase, 7],
        color,
        dark,
      });

      const settling = !reduce && (drawP < 1 || now - cinchAt < 2600 || loosenFrom > 0);
      if (loosenFrom && now - loosenFrom > 240) {
        loosenFrom = 0;
        cinchAt = now;
      }
      if (visible && (settling || !reduce)) raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const retie = () => {
      if (reduce) return;
      loosenFrom = performance.now();
      if ('vibrate' in navigator) navigator.vibrate?.(12);
      kick();
    };

    fit();
    kick();

    const ro = new ResizeObserver(() => {
      fit();
      kick();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden;
      if (visible) {
        last = performance.now();
        kick();
      }
    });
    io.observe(wrap);

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) {
        last = performance.now();
        kick();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onPointer = (e: PointerEvent) => {
      if (reduce || e.pointerType === 'touch') return;
      const r = wrap.getBoundingClientRect();
      const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
      targetYaw = clamp(((e.clientX - r.left) / r.width - layout.knotX) * 1.1, 0.6);
      targetPitch = clamp(((e.clientY - r.top) / r.height - 0.5) * 0.5, 0.25);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const onTheme = () => {
      color = cssColor('--rope');
      dark = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
      kick();
    };
    window.addEventListener('themechange', onTheme);
    window.addEventListener('rope:retie', retie);
    hit.addEventListener('click', retie);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('themechange', onTheme);
      window.removeEventListener('rope:retie', retie);
      hit.removeEventListener('click', retie);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="hero-rope" ref={wrapRef}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <button ref={hitRef} type="button" className="hero-rope-hit" aria-label="Tie the knot again">
        <span className="hero-rope-hint" aria-hidden="true">
          tap to re-tie
        </span>
      </button>
    </div>
  );
}

export default KnotHero;
