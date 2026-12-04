import React, { useEffect, useRef, useState } from 'react';
import { APPS, type AppChapter } from './content';
import { trackScroll } from './motion';
import { Phone } from './Phone';
import { Split } from './ui';

/*
 * The apps, one chapter each. On wide screens a chapter pins while you scroll through it:
 * the phone turns, the features light up one by one, and the whole section takes on that
 * app's own colours.
 */

/** Matches the media query in site.css that pins the chapters. */
const PINNED = '(min-width: 960px) and (min-height: 600px)';

function themeVars(app: AppChapter): React.CSSProperties {
  const v: Record<string, string> = {};
  (Object.keys(app.theme) as (keyof AppChapter['theme'])[]).forEach((k) => {
    v[`--${k}-l`] = app.theme[k];
    v[`--${k}-d`] = app.dark[k];
  });
  return v as React.CSSProperties;
}

function Chapter({ app, active, onFilm }: { app: AppChapter; active: boolean; onFilm: (a: AppChapter) => void }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia(PINNED);
    let stop = () => {};
    const start = () => {
      stop();
      let step = -1;
      stop = trackScroll(el, mq.matches ? 'sticky' : 'pass', (p) => {
        const next = p < 0.36 ? 0 : p < 0.66 ? 1 : 2;
        if (next !== step) {
          step = next;
          el.dataset.step = String(next);
        }
      });
    };
    start();
    mq.addEventListener?.('change', start);
    return () => {
      mq.removeEventListener?.('change', start);
      stop();
    };
  }, []);

  return (
    <article
      ref={ref}
      className={`chapter${active ? ' is-active' : ''}`}
      id={`app-${app.id}`}
      data-app={app.id}
      data-step="0"
      aria-labelledby={`app-${app.id}-name`}
    >
      <div className="chapter-sticky">
        <div className="chapter-copy">
          <div className="chapter-meta reveal">
            <img className="chapter-icon" src={app.icon} alt="" width="56" height="56" loading="lazy" />
            <div>
              <h3 className="chapter-name" id={`app-${app.id}-name`}>
                <span className="chapter-index">{app.index}</span> {app.name}
              </h3>
              <p className="chapter-cat">
                {app.category} · Live since {app.launched}
              </p>
            </div>
          </div>
          <p className="chapter-tagline reveal">
            <Split text={app.tagline} />
          </p>
          <p className="chapter-story reveal">{app.story}</p>
          <ol className="chapter-features">
            {app.features.map((f, i) => (
              <li key={f} className="reveal" style={{ '--d': `${i * 80}ms` } as React.CSSProperties}>
                <span className="chapter-feature-n">{String(i + 1).padStart(2, '0')}</span>
                {f}
              </li>
            ))}
          </ol>
          <ul className="chapter-tech reveal" aria-label="Built with">
            {app.tech.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {app.note && <p className="chapter-note reveal">{app.note}</p>}
          <div className="chapter-cta reveal">
            <a className="btn btn-app" href={app.url} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M11.2 8.4c0-1.5 1.2-2.2 1.3-2.3-.7-1-1.8-1.2-2.2-1.2-.9-.1-1.8.6-2.3.6s-1.2-.5-2-.5c-1 0-2 .6-2.5 1.5-1.1 1.9-.3 4.6.8 6.1.5.7 1.1 1.6 1.9 1.5.8 0 1-.5 2-.5s1.2.5 2 .5c.8 0 1.3-.8 1.8-1.5.6-.8.8-1.6.8-1.7 0 0-1.6-.6-1.6-2.5zM9.7 3.9c.4-.5.7-1.2.6-1.9-.6 0-1.3.4-1.8.9-.4.4-.7 1.1-.6 1.8.7.1 1.4-.3 1.8-.8z"
                />
              </svg>
              View on the App Store
            </a>
            <button type="button" className="btn btn-quiet" onClick={() => onFilm(app)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 3.5v9l7.5-4.5z" fill="currentColor" />
              </svg>
              Watch the film
            </button>
          </div>
        </div>
        <div className="chapter-visual">
          <Phone app={app} active={active} />
        </div>
      </div>
    </article>
  );
}

function Film({ app, onClose }: { app: AppChapter | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (app && !d.open) d.showModal();
    if (!app && d.open) d.close();
  }, [app]);
  return (
    <dialog
      ref={ref}
      className="film"
      aria-label={app ? `${app.name} film` : 'Film'}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {app && (
        <div className="film-inner">
          <video src={app.film} poster={app.filmPoster} controls autoPlay muted playsInline loop />
          <div className="film-bar">
            <span>
              {app.name} · {app.tagline}
            </span>
            <button type="button" className="film-close" onClick={onClose} aria-label="Close the film">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export function Work() {
  const wrapRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<AppChapter['id'] | null>(null);
  const [film, setFilm] = useState<AppChapter | null>(null);

  // The chapter crossing the middle of the screen sets the colours
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const chapters = Array.from(wrap.querySelectorAll<HTMLElement>('.chapter'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const id = e.target.getAttribute('data-app') as AppChapter['id'];
          if (e.isIntersecting) setActive(id);
          else setActive((cur) => (cur === id ? null : cur));
        });
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    chapters.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  const current = APPS.find((a) => a.id === active);

  return (
    <section
      id="work"
      ref={wrapRef}
      className="work"
      data-active={active ?? undefined}
      style={current ? themeVars(current) : undefined}
      aria-labelledby="work-title"
    >
      <header className="section-head work-head">
        <p className="kicker reveal">
          <span className="kicker-n">01</span> The apps
        </p>
        <h2 className="display reveal" id="work-title">
          <Split text="Three apps. *Live* on the App Store." />
        </h2>
        <p className="lede reveal">
          I designed, built, tested and shipped each of these on my own, from the first sketch to App Review. Two
          are native Swift and SwiftUI; one is React Native.
        </p>
      </header>
      {APPS.map((app) => (
        <Chapter key={app.id} app={app} active={active === app.id} onFilm={setFilm} />
      ))}
      <Film app={film} onClose={() => setFilm(null)} />
    </section>
  );
}

export default Work;
