import React, { useEffect, useRef } from 'react';
import catSprite from '../assets/cat_sprite.png';
import { prefersReducedMotion } from './motion';

/*
 * The cat from the old site, now living in the footer. The sprite sheet has two columns of
 * 400x210 cells on one ground line: column 0 is a 12-frame walk, column 1 sits down in 6
 * frames. The walk frame comes from the distance walked, so the feet stay planted at any
 * speed. It walks in when the footer comes into view, sits, and purrs when petted.
 */
const CELL_W = 400;
const CELL_H = 210;
const STRIDE = 24.5;
const WALK_SPEED = 160;
const SIT_FPS = 9;
const REST_X = 20;

const catScale = () => (window.innerWidth < 640 ? 0.36 : 0.5);

export function WalkingCat() {
  const moverRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mover = moverRef.current;
    const cat = catRef.current;
    const lane = mover?.parentElement;
    if (!mover || !cat || !lane) return;

    const reduce = prefersReducedMotion();
    let s = catScale();
    let mode: 'wait' | 'enter' | 'sit' | 'idle' = reduce ? 'idle' : 'wait';
    let x = reduce ? REST_X : lane.clientWidth + 40;
    let dist = 0;
    let sitT = 0;
    let last = 0;
    let raf = 0;
    const hearts: HTMLElement[] = [];

    const size = () => {
      cat.style.width = `${CELL_W * s}px`;
      cat.style.height = `${CELL_H * s}px`;
      cat.style.backgroundSize = `${CELL_W * 2 * s}px ${CELL_H * 12 * s}px`;
    };
    const frame = (col: number, row: number) => {
      cat.style.backgroundPosition = `${-col * CELL_W * s}px ${-row * CELL_H * s}px`;
    };
    const place = () => {
      mover.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    };

    size();
    if (mode === 'idle') {
      frame(1, 5);
      cat.classList.add('is-idle');
    } else {
      frame(0, 0);
    }
    place();

    const tick = (now: number) => {
      const dt = last ? Math.min(0.25, (now - last) / 1000) : 0;
      last = now;
      if (mode === 'enter') {
        const left = x - REST_X;
        // Slow down over the last stretch, so the steps slow too
        const v = WALK_SPEED * (s / 0.6) * Math.min(1, 0.25 + left / ((90 * s) / 0.6));
        const step = Math.min(left, v * dt);
        x -= step;
        dist += step;
        frame(0, Math.floor(dist / (STRIDE * s)) % 12);
        place();
        if (left - step <= 0.5) {
          x = REST_X;
          place();
          mode = 'sit';
          sitT = 0;
        }
      } else if (mode === 'sit') {
        sitT += dt;
        const f = Math.min(5, Math.floor(sitT * SIT_FPS));
        frame(1, f);
        if (f === 5) {
          mode = 'idle';
          cat.classList.add('is-idle');
        }
      }
      if (mode === 'enter' || mode === 'sit') raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && mode === 'wait') {
          mode = 'enter';
          x = lane.clientWidth + 40;
          last = 0;
          raf = requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    if (mode === 'wait') io.observe(lane);

    const purr = () => {
      if (mode !== 'idle') return;
      cat.classList.remove('is-purring');
      void cat.offsetWidth; // restart the squish
      cat.classList.add('is-purring');
      if ('vibrate' in navigator) navigator.vibrate?.(8);
      if (hearts.length >= 6) return;
      const h = document.createElement('span');
      h.className = 'cat-heart';
      h.textContent = Math.random() < 0.5 ? '♥' : '♡';
      h.style.left = `${(18 + Math.random() * 22) * (s / 0.6)}px`;
      h.style.setProperty('--drift', `${Math.round(Math.random() * 36 - 18)}px`);
      h.style.fontSize = `${Math.round((18 + Math.random() * 10) * (s / 0.6))}px`;
      mover.appendChild(h);
      hearts.push(h);
      h.addEventListener('animationend', () => {
        h.remove();
        hearts.splice(hearts.indexOf(h), 1);
      });
    };
    const onResize = () => {
      s = catScale();
      size();
      if (mode === 'idle') frame(1, 5);
      if (mode === 'wait') {
        x = lane.clientWidth + 40;
        place();
      }
    };
    const onPet = () => {
      if (mode === 'wait') {
        mode = 'enter';
        last = 0;
        raf = requestAnimationFrame(tick);
        return;
      }
      purr();
    };

    cat.addEventListener('click', purr);
    window.addEventListener('resize', onResize);
    window.addEventListener('cat:pet', onPet);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      cat.removeEventListener('click', purr);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('cat:pet', onPet);
      hearts.forEach((h) => h.remove());
    };
  }, []);

  return (
    <div ref={moverRef} className="cat-mover">
      <button
        ref={catRef}
        type="button"
        className="cat"
        style={{ backgroundImage: `url(${catSprite})` }}
        aria-label="Pet the cat"
        title="pet me"
      />
    </div>
  );
}

export default WalkingCat;
