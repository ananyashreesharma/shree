import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../routes';
import catSprite from '../assets/cat_sprite.png';
import contactImg from '../assets/getintouch.jpg';
import expImg from '../assets/workk.jpg';
import projectsImg from '../assets/indieprojectss.jpg';
import helloImg from '../assets/hellocat.jpg';
import blogImg from '../assets/blogcat.jpg';
import './EditorialIdleGame.css';

/*
 * Walking cat. The sprite sheet (cat_sprite.png) has two columns of 400x210 cells, every
 * frame standing on the same ground line: column 0 is a 12-frame walk cycle, column 1 turns
 * and sits down in 6 frames. The walk frame is chosen from the distance travelled, so the
 * feet stay planted at any speed instead of sliding.
 */
const CELL_W = 400;
const CELL_H = 210;
const STRIDE = 24.5;        // ground the walk cycle covers per frame, in sprite pixels
const WALK_SPEED = 160;     // screen px/s at desktop scale
const SIT_FPS = 9;
const REST_X = 24;

function catScale() {
  return window.innerWidth < 640 ? 0.4 : 0.6;
}

function WalkingCat() {
  const moverRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mover = moverRef.current;
    const cat = catRef.current;
    if (!mover || !cat) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let s = catScale();
    let mode: 'enter' | 'sit' | 'idle' = reduceMotion ? 'idle' : 'enter';
    let x = reduceMotion ? REST_X : window.innerWidth + 40;
    let dist = 0;
    let sitT = 0;
    let last = performance.now();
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
      const dt = Math.min(0.25, (now - last) / 1000); // tolerate slow frames, skip long pauses
      last = now;
      if (mode === 'enter') {
        const left = x - REST_X;
        // ease into the stop over the last ~60px so the steps slow down too
        const v = WALK_SPEED * (s / 0.6) * Math.min(1, 0.25 + left / (90 * s / 0.6));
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
      if (mode !== 'idle') raf = requestAnimationFrame(tick);
    };
    if (mode !== 'idle') raf = requestAnimationFrame(tick);

    const purr = () => {
      if (mode !== 'idle') return;
      cat.classList.remove('is-purring');
      void cat.offsetWidth; // restart the squish animation
      cat.classList.add('is-purring');
      if (hearts.length >= 6) return;
      const h = document.createElement('span');
      h.className = 'editorial-cat-heart';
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        purr();
      }
    };
    const onResize = () => {
      s = catScale();
      size();
      if (mode === 'idle') frame(1, 5);
    };

    cat.addEventListener('click', purr);
    cat.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      cat.removeEventListener('click', purr);
      cat.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      hearts.forEach((h) => h.remove());
    };
  }, []);

  return (
    <div ref={moverRef} className="editorial-walking-cat-mover">
      <div
        ref={catRef}
        className="editorial-walking-cat"
        style={{ backgroundImage: `url(${catSprite})` }}
        role="button"
        tabIndex={0}
        aria-label="Pet the cat"
        title="pet me"
      />
    </div>
  );
}

type PopupKind = 'about' | 'construction' | null;

/** Makes a clickable div behave like a button for keyboard and screen-reader users */
function pressable(onActivate: () => void, label: string) {
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    onClick: onActivate,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onActivate();
      }
    },
  };
}

function Popup({ kind, onClose }: { kind: PopupKind; onClose: () => void }) {
  useEffect(() => {
    if (!kind) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [kind, onClose]);

  if (!kind) return null;
  return (
    <div className="hub-popup-backdrop" onClick={onClose}>
      <div className="hub-popup-panel" onClick={(e) => e.stopPropagation()}>
        <button className="hub-popup-close" onClick={onClose} aria-label="Close">×</button>
        {kind === 'about' && (
          <>
            <img src={helloImg} alt="Anannya" className="hub-popup-img" />
            <h2 className="hub-popup-title">hey it&apos;s me Anannya</h2>
            <div className="hub-popup-body">
              <p>
                I love taking ideas and turning them into things people can actually use. When I
                build something I try to look at it like a user, not just an engineer. I like
                putting myself in different people's shoes, maybe a parent maybe a school kid,
                and thinking about how they would experience what I'm building.
              </p>
              <p>
                I also care a lot about design. I'm not a designer but I really enjoy noticing
                things like visual hierarchy, affordances and micro-interactions. Lately I've been
                learning more about design too, just to understand the user's eye better and build
                with more empathy.
              </p>
              <p>Always happy to collaborate with engineers and designers having the same energy. Feel free to reach out :)</p>
            </div>
          </>
        )}
        {kind === 'construction' && (
          <div className="hub-popup-construction">
            <div className="hub-popup-cs-icon">🚧</div>
            <h2 className="hub-popup-title">Under Construction</h2>
            <p className="hub-popup-cs-text">website not finished yet — check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function EditorialIdleGame() {
  document.title = 'Anannya — Portfolio';
  const navigate = useNavigate();
  const [popup, setPopup] = useState<PopupKind>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const closePopup = useCallback(() => setPopup(null), []);

  // Cursor parallax: expose normalized pointer position (-1..1) as CSS vars
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(pointer: coarse)').matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.style.setProperty('--px', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        root.style.setProperty('--py', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="editorial-idle-root" ref={rootRef}>
      <div className="editorial-bg-hex-grid" />
      <div className="editorial-bg-blur" />

      <div className="editorial-hatching">
        <div className="editorial-hatch-block editorial-hatch-1" />
        <div className="editorial-hatch-block editorial-hatch-2" />
        <div className="editorial-hatch-block editorial-hatch-3" />
      </div>

      <WalkingCat />

      <Popup kind={popup} onClose={closePopup} />

      <div className="editorial-app-container">
        <main className="editorial-stage">
          {/* Node 2 — Experience */}
          <div className="editorial-node editorial-node-2" {...pressable(() => navigate(ROUTES.workBoss), 'Experience')}>
            <svg className="editorial-svg-text-ring" viewBox="0 0 100 100" aria-hidden>
              <defs>
                <path id="editorial-curve-2" d="M 50, 50 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="transparent" />
              </defs>
              <text fontSize="6" fill="#666666" letterSpacing="4">
                <textPath href="#editorial-curve-2">work life over the years ·</textPath>
              </text>
            </svg>
            <div className="editorial-cta-node-inner editorial-cta-node-inner--node2">
              <div className="editorial-cta-node-title">Experience</div>
              <div className="editorial-cta-node-scene editorial-cta-node-scene--compact">
                <img src={expImg} alt="Experience" className="editorial-node-img" />
              </div>
            </div>
          </div>

          {/* Node 3 — Get in Touch */}
          <div className="editorial-node editorial-node-3" {...pressable(() => navigate(ROUTES.contact), 'Get in Touch')}>
            <svg className="editorial-svg-text-ring" viewBox="0 0 100 100" aria-hidden>
              <defs>
                <path id="editorial-curve-3" d="M 50, 50 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="transparent" />
              </defs>
              <text fontSize="6" fill="#666666" letterSpacing="4">
                <textPath href="#editorial-curve-3">reach out · say hello ·</textPath>
              </text>
            </svg>
            <div className="editorial-cta-node-inner editorial-cta-node-inner--node3">
              <div className="editorial-cta-node-title">Get in Touch</div>
              <div className="editorial-cta-node-scene">
                <img src={contactImg} alt="Contact" className="editorial-node-img" />
              </div>
            </div>
          </div>

          {/* Node 4 — center card → about popup */}
          <div className="editorial-node editorial-node-4" {...pressable(() => setPopup('about'), 'About Anannya')}>
            <div className="editorial-center-content">
              <div className="editorial-brand-title editorial-brand-title-compact">
                hey it&apos;s me Anannya
              </div>
              <img src={helloImg} alt="Anannya" className="editorial-center-img" />
            </div>
          </div>

          {/* Node 5 — Indie Projects → under construction */}
          <div className="editorial-node editorial-node-5" {...pressable(() => navigate(ROUTES.projectsBoss), 'Indie Projects')}>
            <svg className="editorial-svg-text-ring" viewBox="0 0 100 100" aria-hidden>
              <defs>
                <path id="editorial-curve-5" d="M 50, 50 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="transparent" />
              </defs>
              <text fontSize="6" fill="#666666" letterSpacing="4">
                <textPath href="#editorial-curve-5">side projects/work ·</textPath>
              </text>
            </svg>
            <div className="editorial-projects-node-inner">
              <div className="editorial-brand-title editorial-projects-node-title">Indie Projects</div>
              <div className="editorial-projects-node-scene">
                <img src={projectsImg} alt="Projects" className="editorial-node-img" />
              </div>
            </div>
          </div>

          {/* Node 6 — Blogs */}
          <div className="editorial-node editorial-node-6" {...pressable(() => navigate(ROUTES.blogs), 'Blogs')}>
            <svg className="editorial-svg-text-ring" viewBox="0 0 100 100" aria-hidden>
              <defs>
                <path id="editorial-curve-6" d="M 50, 50 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="transparent" />
              </defs>
              <text fontSize="6" fill="#666666" letterSpacing="4">
                <textPath href="#editorial-curve-6">thoughts & words ·</textPath>
              </text>
            </svg>
            <div className="editorial-projects-node-inner">
              <div className="editorial-brand-title editorial-projects-node-title">Blogs</div>
              <div className="editorial-projects-node-scene">
                <img src={blogImg} alt="Blogs" className="editorial-node-img" />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default EditorialIdleGame;
