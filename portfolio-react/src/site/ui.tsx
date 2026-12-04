import React, { useEffect, useState } from 'react';
import { PERSON } from './content';
import { prefersReducedMotion } from './motion';

/* ---------- toast ---------- */

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>('toast', { detail: message }));
}

export function Toaster() {
  const [msg, setMsg] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    let timer = 0;
    const on = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      setMsg({ text, id: Date.now() });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMsg(null), 2400);
    };
    window.addEventListener('toast', on);
    return () => {
      window.removeEventListener('toast', on);
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <div className="toaster" role="status" aria-live="polite">
      {msg && (
        <div className="toast" key={msg.id}>
          <KnotGlyph className="toast-knot" />
          {msg.text}
        </div>
      )}
    </div>
  );
}

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(PERSON.email);
    toast('Email copied. Talk soon!');
  } catch {
    window.location.href = `mailto:${PERSON.email}`;
  }
}

/* ---------- smooth scroll to a section ---------- */

export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  // Move focus too, so keyboard and screen reader users land in the same place
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/* ---------- a small knot mark ---------- */

const knotPath = (() => {
  // The same overhand knot as the hero, flattened: a trefoil opened at the bottom
  const pts: string[] = [];
  const n = 90;
  for (let i = 0; i <= n; i++) {
    const t = Math.PI + (i / n) * Math.PI * 2;
    const u = i / n;
    const x = Math.sin(t) + 2 * Math.sin(2 * t) - 0.5 * Math.pow(1 - u, 5) + 0.5 * Math.pow(u, 5);
    const y = -(Math.cos(t) - 2 * Math.cos(2 * t));
    pts.push(`${(x * 3.4 + 12).toFixed(2)},${(y * 3.4 + 10.5).toFixed(2)}`);
  }
  return `M1,20.7 L${pts[0]} L${pts.join(' L')} L23,20.7`;
})();

export function KnotGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path d={knotPath} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- words that rise into place ---------- */

/** Splits a heading into words that slide up in turn. Wrap words in *asterisks* for italics. */
export function Split({ text, className }: { text: string; className?: string }) {
  let i = 0;
  const out: React.ReactNode[] = [];
  text.split('*').forEach((part, pi) => {
    const em = pi % 2 === 1;
    part.split(/(\s+)/).forEach((tok, ti) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) {
        out.push(' ');
        return;
      }
      const word = (
        <span className="w" key={`w${pi}-${ti}`}>
          <span style={{ '--i': i++ } as React.CSSProperties}>{tok}</span>
        </span>
      );
      out.push(em ? <em key={`e${pi}-${ti}`}>{word}</em> : word);
    });
  });
  return <span className={`split${className ? ` ${className}` : ''}`}>{out}</span>;
}

/* ---------- magnetic buttons ---------- */

/** Buttons marked `.magnetic` lean a little towards the pointer. */
export function useMagnetic() {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('.magnetic'));
    const offs: (() => void)[] = [];
    els.forEach((el) => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.translate = `${(dx * 0.22).toFixed(1)}px ${(dy * 0.3).toFixed(1)}px`;
      };
      const leave = () => {
        el.style.translate = '';
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      offs.push(() => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      });
    });
    return () => offs.forEach((f) => f());
  }, []);
}

/* ---------- cards that tilt towards the pointer ---------- */

export function tiltHandlers() {
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--tx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty('--ty', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      e.currentTarget.style.setProperty('--tx', '0');
      e.currentTarget.style.setProperty('--ty', '0');
    },
  };
}

export function isMac() {
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}
