import React, { useRef } from 'react';
import { FIREFOX } from './content';
import { useCountUp } from './motion';
import { Split, tiltHandlers } from './ui';

const REPO = 'https://github.com/mozilla-mobile/firefox-ios/pull/';

function MergedIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="merged-icon">
      <path
        fill="currentColor"
        d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z"
      />
    </svg>
  );
}

export function OpenSource() {
  const numRef = useRef<HTMLSpanElement>(null);
  const count = useCountUp(numRef, FIREFOX.merged, 1600);
  const tilt = tiltHandlers();

  return (
    <section id="open-source" className="section oss" aria-labelledby="oss-title">
      <header className="section-head">
        <p className="kicker reveal">
          <span className="kicker-n">03</span> Open source at Mozilla
        </p>
        <h2 className="display reveal" id="oss-title">
          <Split text="Code that ships in *Firefox for iOS*." />
        </h2>
      </header>

      <div className="oss-top">
        <div className="oss-count reveal">
          <span className="oss-num" ref={numRef} aria-hidden="true">
            {count}
          </span>
          <span className="oss-num-label">
            <span className="sr-only">{FIREFOX.merged} </span>
            pull requests merged into Firefox for iOS, {FIREFOX.since} to {FIREFOX.until}
          </span>
        </div>
        <p className="lede reveal">
          I joined through Outreachy as an intern ({FIREFOX.outreachy}), then kept contributing. Much of my work
          changed how Firefox for iOS shows certificate errors: native screens in place of a web page, with the state
          handled in Redux and the rollout behind a feature flag. Every change went through Mozilla&rsquo;s code
          review.
        </p>
      </div>

      <div className="oss-grid">
        {FIREFOX.highlights.map((h, i) => (
          <article
            key={h.title}
            className="oss-card tilt reveal"
            style={{ '--d': `${i * 70}ms` } as React.CSSProperties}
            {...tilt}
          >
            <span className="oss-card-n">{String(i + 1).padStart(2, '0')}</span>
            <h3>{h.title}</h3>
            <p>{h.body}</p>
          </article>
        ))}
      </div>

      <div className="ledger reveal">
        <div className="ledger-head">
          <span>Selected pull requests</span>
          <a href={FIREFOX.search} target="_blank" rel="noopener noreferrer" className="link-arrow">
            All {FIREFOX.merged} on GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
        <ol className="ledger-list">
          {FIREFOX.prs.map((pr) => (
            <li key={pr.n}>
              <a className="ledger-row" href={`${REPO}${pr.n}`} target="_blank" rel="noopener noreferrer">
                <span className="ledger-n">#{pr.n}</span>
                <span className="ledger-title">{pr.title}</span>
                <span className="ledger-date">{pr.date}</span>
                <span className="ledger-state">
                  <MergedIcon />
                  Merged
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default OpenSource;
