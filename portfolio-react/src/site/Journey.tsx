import React, { useEffect, useRef } from 'react';
import { CERTIFICATIONS, CERT_TRANSCRIPT, JOURNEY } from './content';
import { trackScroll } from './motion';
import { KnotGlyph, Split } from './ui';

/* The journey as one thread: it draws itself down the page as you scroll, with a knot at each stop. */
export function Journey() {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    return trackScroll(el, 'pass', (_p, r) => {
      const fill = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      el.style.setProperty('--fill', fill.toFixed(4));
    });
  }, []);

  return (
    <section id="journey" className="section journey" aria-labelledby="journey-title">
      <header className="section-head">
        <p className="kicker reveal">
          <span className="kicker-n">04</span> Journey
        </p>
        <h2 className="display reveal" id="journey-title">
          <Split text="One thread, *a few knots*." />
        </h2>
      </header>

      <div className="thread" ref={listRef}>
        <span className="thread-line" aria-hidden="true" />
        <ol className="thread-list">
        {JOURNEY.map((stop, i) => (
          <li key={stop.title} className={`stop stop--${stop.kind} reveal`} style={{ '--d': `${i * 40}ms` } as React.CSSProperties}>
            <KnotGlyph className="stop-knot" />
            <p className="stop-when">{stop.when}</p>
            <div className="stop-card">
              <h3 className="stop-title">{stop.title}</h3>
              <p className="stop-place">{stop.place}</p>
              {stop.body && <p className="stop-body">{stop.body}</p>}
              {stop.bullets && (
                <ul className="stop-bullets">
                  {stop.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {stop.tags && (
                <ul className="stop-tags" aria-label="Tools">
                  {stop.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
        </ol>
      </div>

      <div className="certs reveal">
        <p className="certs-label">Microsoft certifications</p>
        <ul className="certs-list">
          {CERTIFICATIONS.map((c) => (
            <li key={c.code}>
              <span className="cert-code">{c.code}</span>
              <span className="cert-name">{c.name}</span>
              <span className="cert-date">{c.date}</span>
            </li>
          ))}
        </ul>
        <a className="link-arrow" href={CERT_TRANSCRIPT} target="_blank" rel="noopener noreferrer">
          Verify on Microsoft Learn <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

export default Journey;
