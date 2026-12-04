import React, { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './motion';
import { cinchSound, unlockSound } from './pluck';

/*
 * A web sketch of the Knot app's tie animation, using the app's own numbers: the phase
 * windows in milliseconds, the spring 1 - e^(-kp)·cos(wp), the 1.25 loose knot, the
 * haptic on the cinch and the decaying twang along the thread. The geometry is simplified
 * for the web; the timing is the app's.
 */

export const PHASES = [
  { key: 'grow', label: 'Grow', from: 0, to: 260, note: 'Today’s piece of thread springs out' },
  { key: 'antic', label: 'Anticipation', from: 160, to: 300, note: 'A tiny pull back before the move' },
  { key: 'pull', label: 'Pull', from: 300, to: 950, note: 'The two loose ends come together' },
  { key: 'wrap', label: 'Wrap', from: 640, to: 1320, note: 'The loop wraps in from both ends' },
  { key: 'cinch', label: 'Cinch', from: 1320, to: 1720, note: 'Pulled tight on a spring' },
] as const;
const HAPTIC = 1320;
const TICK = 1400;
export const END = 2700;
const LOOSE = 1.25;

export const THREADS = [
  { name: 'Sky', light: '#8DC2F8', dark: '#A4C8EE' },
  { name: 'Sea', light: '#7CD4C5', dark: '#96D8D0' },
  { name: 'Sage', light: '#AAD38A', dark: '#B7D4AB' },
  { name: 'Periwinkle', light: '#A3B1F7', dark: '#B8C2F4' },
  { name: 'Coral', light: '#F5978A', dark: '#F7AC9B' },
  { name: 'Ink', light: '#FFFFFF', dark: '#F5F5F2' },
];

/* ---------- the app's motion maths ---------- */
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const outCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const inOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const spring = (p: number, k: number, w: number) => (p >= 1 ? 1 : 1 - Math.exp(-k * p) * Math.cos(w * p));

type Pt = { x: number; y: number; z: number };

/** A unit overhand knot: a trefoil opened at the tip of its lower lobe, 1 tall. */
function unitKnot(n: number): Pt[] {
  const pts: Pt[] = [];
  const H = 5.0625;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const t = Math.PI + u * Math.PI * 2;
    const a = Math.pow(1 - u, 5);
    const b = Math.pow(u, 5);
    pts.push({
      x: (Math.sin(t) + 2 * Math.sin(2 * t)) / H - 0.1 * a + 0.1 * b,
      y: (Math.cos(t) - 2 * Math.cos(2 * t) + 3) / H,
      z: -Math.sin(3 * t) - 0.9 * a + 0.9 * b,
    });
  }
  return pts;
}
const KNOT = unitKnot(160);

type Scene = { pieces: Pt[][]; gap: { x0: number; x1: number; alpha: number }; todayX: number };

/** Builds the thread at time t (ms), in canvas pixels. */
function buildScene(t: number, W: number, H: number): Scene {
  const S = H / 150; // the app draws on a 150-point stage
  const y0 = H * 0.68;
  const cx = W * 0.52;
  const kh = H * 0.42;
  const left = 18 * S;
  const gap0 = Math.min(W * 0.3, 190 * S);
  const dayW = 46 * S;

  // Knot size: loose while wrapping, cinched on the app's spring (k 5, w 12)
  const rr = kh * (LOOSE - (LOOSE - 1) * spring(seg(t, 1320, 1720), 5, 12));
  const anchor = 0.1 * rr;

  // The gap: a little wider in anticipation, then pulled shut on a spring (k 7, w 8)
  let half = gap0 / 2;
  if (t >= 160) half += 5 * S * outCubic(seg(t, 160, 300));
  if (t >= 300) half += (anchor - half) * spring(seg(t, 300, 950), 7, 8);

  // Today's piece grows in on a spring (k 6, w 10)
  const todayLen = dayW * Math.max(0, spring(seg(t, 0, 260), 6, 10));

  // The twang: amplitude 4.2·e^(-τ/0.32)·(1 - e^(-τ/0.025)), period 150 ms, in stage points
  const tau = (t - 1320) / 1000;
  const amp = tau > 0 ? 4.2 * Math.exp(-tau / 0.32) * (1 - Math.exp(-tau / 0.025)) : 0;
  const ph = (2 * Math.PI * tau) / 0.15;
  const wob = (x: number) => {
    if (!amp) return 0;
    const dx = Math.abs(x - cx) / S;
    return amp * Math.sin(ph - dx / 18) * Math.exp(-dx / 240) * S;
  };

  const lEnd = cx - half;
  const rStart = cx + half;
  const rEnd = rStart + todayLen;

  const line = (x0: number, x1: number, z: number): Pt[] => {
    const out: Pt[] = [];
    const steps = Math.max(2, Math.ceil(Math.abs(x1 - x0) / 6));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + ((x1 - x0) * i) / steps;
      out.push({ x, y: y0 + wob(x), z });
    }
    return out;
  };

  // The knot wraps in from both ends towards its middle
  const p = inOutCubic(seg(t, 640, 1320));
  const n = KNOT.length - 1;
  const mid = Math.floor(n / 2);
  const iL = Math.floor(p * mid);
  const iR = n - Math.floor(p * (n - mid));
  const ky = wob(cx);
  const kx0 = lEnd - (cx - anchor);
  const kx1 = rStart - (cx + anchor);
  const kp = (i: number): Pt => {
    const k = KNOT[i];
    const u = i / n;
    return {
      x: cx + k.x * rr + kx0 + (kx1 - kx0) * u,
      y: y0 - k.y * rr + ky,
      z: k.z,
    };
  };

  const a = line(left, lEnd, -0.9);
  const b: Pt[] = [];
  if (p > 0) {
    for (let i = 1; i <= iL; i++) a.push(kp(i));
    for (let i = iR; i < n; i++) b.push(kp(i));
  }
  const tail = todayLen > 0.5 ? line(rStart, rEnd, 0.9) : [];
  let pieces: Pt[][];
  if (p >= 1) {
    pieces = [[...a, ...b, ...tail]];
  } else {
    pieces = [a, [...b, ...tail]].filter((q) => q.length > 1);
  }
  return {
    pieces,
    gap: { x0: lEnd, x1: rStart, alpha: 1 - seg(t, 300, 700) },
    todayX: todayLen > 0.5 ? rEnd : -1,
  };
}

/** Finds where two segments cross, as fractions along each. */
function cross(a: Pt, b: Pt, c: Pt, d: Pt): [number, number] | null {
  const r1 = b.x - a.x;
  const r2 = b.y - a.y;
  const s1 = d.x - c.x;
  const s2 = d.y - c.y;
  const den = r1 * s2 - r2 * s1;
  if (Math.abs(den) < 1e-9) return null;
  const qx = c.x - a.x;
  const qy = c.y - a.y;
  const u = (qx * s2 - qy * s1) / den;
  const v = (qx * r2 - qy * r1) / den;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u, v] : null;
}

function stroke(ctx: CanvasRenderingContext2D, pts: Pt[], from: number, to: number, cap: CanvasLineCap) {
  const lo = Math.max(0, from);
  const hi = Math.min(pts.length - 1, to);
  if (hi - lo < 1) return;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(pts[lo].x, pts[lo].y);
  for (let i = lo + 1; i <= hi; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  t: number,
  W: number,
  H: number,
  colors: { fill: string; ink: string; muted: string },
) {
  const S = H / 150;
  const ow = 9 * S * 0.82; // the app: a 9-point outline around a 5.2-point fill
  const fw = 5.2 * S * 0.82;
  ctx.clearRect(0, 0, W, H);
  const scene = buildScene(t, W, H);
  ctx.lineJoin = 'round';

  // 1. Every piece: outline, then fill
  for (const piece of scene.pieces) {
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = ow;
    stroke(ctx, piece, 0, piece.length - 1, 'round');
    ctx.strokeStyle = colors.fill;
    ctx.lineWidth = fw;
    stroke(ctx, piece, 0, piece.length - 1, 'round');
  }

  // 2. Crossings: redraw the strand on top over a short window, so it reads over and under
  const strands: { piece: number; i: number }[] = [];
  const pieces = scene.pieces;
  for (let pa = 0; pa < pieces.length; pa++) {
    for (let pb = pa; pb < pieces.length; pb++) {
      const A = pieces[pa];
      const B = pieces[pb];
      for (let i = 0; i < A.length - 1; i++) {
        for (let j = pa === pb ? i + 3 : 0; j < B.length - 1; j++) {
          const hit = cross(A[i], A[i + 1], B[j], B[j + 1]);
          if (!hit) continue;
          const za = A[i].z + (A[i + 1].z - A[i].z) * hit[0];
          const zb = B[j].z + (B[j + 1].z - B[j].z) * hit[1];
          strands.push(za > zb ? { piece: pa, i } : { piece: pb, i: j });
        }
      }
    }
  }
  for (const s of strands) {
    const pts = pieces[s.piece];
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = ow;
    stroke(ctx, pts, s.i - 3, s.i + 4, 'butt');
    ctx.strokeStyle = colors.fill;
    ctx.lineWidth = fw;
    stroke(ctx, pts, s.i - 5, s.i + 6, 'round');
  }

  // 3. Labels: the pause, and today
  ctx.font = `${Math.round(10.5 * S * 0.62)}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.fillStyle = colors.muted;
  if (scene.gap.alpha > 0.02 && scene.gap.x1 - scene.gap.x0 > 30) {
    ctx.globalAlpha = scene.gap.alpha;
    ctx.fillText('a pause', (scene.gap.x0 + scene.gap.x1) / 2, H * 0.68 + 4);
    ctx.globalAlpha = 1;
  }
  if (scene.todayX > 0) {
    const y = H * 0.68 + 12 * S * 0.82;
    ctx.fillRect(scene.todayX - 0.5, y, 1, 6 * S * 0.6);
    ctx.fillText('TODAY', scene.todayX, y + 16 * S * 0.62);
  }
}

function readColors(threadIndex: number) {
  const root = document.documentElement;
  const dark = root.dataset.theme === 'dark';
  const cs = getComputedStyle(root);
  const thread = THREADS[threadIndex];
  return {
    fill: dark ? thread.dark : thread.light,
    ink: cs.getPropertyValue('--lab-ink').trim() || (dark ? '#F5F5F2' : '#111111'),
    muted: cs.getPropertyValue('--ink-3').trim() || '#777',
  };
}

export function KnotLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [thread, setThread] = useState(0);
  const [knots, setKnots] = useState(2);
  const [haptic, setHaptic] = useState(0);
  const [sound, setSound] = useState(false);
  const soundRef = useRef(false);
  const tRef = useRef(0);
  const sizeRef = useRef({ W: 600, H: 300 });
  const firedRef = useRef({ haptic: false, tick: false });
  const autoplayed = useRef(false);

  const paint = useCallback(
    (time: number) => {
      const c = canvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const { W, H } = sizeRef.current;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene(ctx, time, W, H, readColors(thread));
    },
    [thread],
  );

  // Size the canvas to its box
  useEffect(() => {
    const wrap = wrapRef.current;
    const c = canvasRef.current;
    if (!wrap || !c) return;
    const fit = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { W: r.width, H: r.height };
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
      paint(tRef.current);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    const onTheme = () => paint(tRef.current);
    window.addEventListener('themechange', onTheme);
    return () => {
      ro.disconnect();
      window.removeEventListener('themechange', onTheme);
    };
  }, [paint]);

  // Repaint when the scrubber or colour changes
  useEffect(() => {
    tRef.current = t;
    paint(t);
  }, [t, paint]);

  const fire = useCallback((time: number) => {
    if (time >= HAPTIC && !firedRef.current.haptic) {
      firedRef.current.haptic = true;
      setHaptic((h) => h + 1);
      if ('vibrate' in navigator) navigator.vibrate?.(10);
      if (soundRef.current) cinchSound();
    }
    if (time >= TICK && !firedRef.current.tick) {
      firedRef.current.tick = true;
      setKnots((k) => k + 1);
    }
  }, []);

  // Play loop
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) * (slow ? 0.25 : 1);
      last = now;
      const next = Math.min(END, tRef.current + dt);
      tRef.current = next;
      setT(next);
      fire(next);
      if (next < END) raf = requestAnimationFrame(step);
      else setPlaying(false);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, slow, fire]);

  const play = useCallback(() => {
    if (soundRef.current) unlockSound();
    firedRef.current = { haptic: false, tick: false };
    tRef.current = 0;
    setT(0);
    if (prefersReducedMotion()) {
      // No motion: show the tied knot straight away, as the app does with Reduce Motion
      setT(END);
      fire(END);
      return;
    }
    setPlaying(true);
  }, [fire]);

  // Tie one knot the first time the lab scrolls into view
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !autoplayed.current) {
          autoplayed.current = true;
          window.setTimeout(play, 350);
        }
      },
      { threshold: 0.6 },
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, [play]);

  const scrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlaying(false);
    const v = Number(e.target.value);
    if (v < tRef.current) firedRef.current = { haptic: v >= HAPTIC, tick: v >= TICK };
    tRef.current = v;
    setT(v);
    fire(v);
  };

  const active = PHASES.filter((ph) => t >= ph.from && t <= ph.to);
  const cinch = spring(seg(t, 1320, 1720), 5, 12);

  return (
    <div className="lab">
      <div className="lab-stage" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A thread with a pause in it. Pressing Tie pulls the two ends together and ties them into a knot."
        />
        <div className="lab-count" aria-live="polite">
          <span className="lab-count-n" key={knots}>
            {knots}
          </span>
          <span className="lab-count-label">knots on the thread</span>
        </div>
        <div className={`lab-haptic${haptic ? ' is-on' : ''}`} key={`h${haptic}`} aria-hidden="true">
          one heavy tap
        </div>
      </div>

      <div className="lab-controls">
        <button type="button" className="btn btn-ink" onClick={play}>
          {t > 0 && t < END ? 'Tie again' : 'Tie a knot'}
        </button>
        <label className="lab-toggle">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
          <span>Slow motion ¼×</span>
        </label>
        <label className="lab-toggle">
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => {
              const on = e.target.checked;
              if (on) unlockSound();
              soundRef.current = on;
              setSound(on);
            }}
          />
          <span>Sound</span>
        </label>
        <div className="lab-swatches" role="radiogroup" aria-label="Thread colour">
          {THREADS.map((th, i) => (
            <button
              key={th.name}
              type="button"
              role="radio"
              aria-checked={thread === i}
              aria-label={th.name}
              title={th.name}
              className={`lab-swatch${thread === i ? ' is-on' : ''}`}
              style={{ '--sw': th.light } as React.CSSProperties}
              onClick={() => setThread(i)}
            />
          ))}
        </div>
      </div>

      <div className="lab-timeline">
        <div className="lab-tracks" aria-hidden="true">
          {PHASES.map((ph) => (
            <div
              key={ph.key}
              className={`lab-track${active.some((a) => a.key === ph.key) ? ' is-on' : ''}`}
              style={{ left: `${(ph.from / END) * 100}%`, width: `${((ph.to - ph.from) / END) * 100}%` }}
            >
              <span>{ph.label}</span>
            </div>
          ))}
          <div className="lab-mark" style={{ left: `${(HAPTIC / END) * 100}%` }}>
            <span>haptic</span>
          </div>
          <div className="lab-mark lab-mark--tick" style={{ left: `${(TICK / END) * 100}%` }}>
            <span>+1</span>
          </div>
          <div className="lab-playhead" style={{ left: `${(t / END) * 100}%` }} />
        </div>
        <input
          className="lab-scrub"
          type="range"
          min={0}
          max={END}
          step={1}
          value={Math.round(t)}
          onChange={scrub}
          aria-label="Scrub through the tie animation, in milliseconds"
        />
        <div className="lab-readout">
          <span>
            t = <b>{String(Math.round(t)).padStart(4, ' ')}</b> ms
          </span>
          <span>
            phase: <b>{active.length ? active.map((a) => a.label.toLowerCase()).join(' + ') : t >= 1720 ? 'settle' : 'rest'}</b>
          </span>
          <span>
            cinch spring = <b>{cinch.toFixed(3)}</b>
          </span>
        </div>
      </div>
    </div>
  );
}

export default KnotLab;
