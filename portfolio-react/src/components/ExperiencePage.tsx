import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../routes';
import expImg from '../assets/workk.jpg';
import './ExperiencePage.css';

/** "Oct 2025 – Present · 1 yr 1 mo" — LinkedIn-style, counting both end months */
function formatPeriod(start: Date, end?: Date) {
  const fmt = (d: Date) => d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
  const last = end ?? new Date();
  const total = (last.getFullYear() - start.getFullYear()) * 12 + (last.getMonth() - start.getMonth()) + 1;
  const yrs = Math.floor(total / 12);
  const mos = total % 12;
  const parts = [
    yrs ? `${yrs} yr${yrs > 1 ? 's' : ''}` : '',
    mos ? `${mos} mo${mos > 1 ? 's' : ''}` : '',
  ].filter(Boolean);
  return `${fmt(start)} – ${end ? fmt(end) : 'Present'} · ${parts.join(' ')}`;
}

const EXPERIENCES: {
  role: string;
  company: string;
  start: Date;
  end?: Date;
  tags: string[];
  bullets: string[];
}[] = [
  {
    role: 'Open Source iOS Developer',
    company: 'Mozilla',
    start: new Date(2025, 9),
    end: new Date(2026, 2),
    tags: ['Swift', 'UIKit', 'iOS Development', 'Nimbus'],
    bullets: [
      'Built native SSL/certificate error pages for Firefox iOS end-to-end in Swift/UIKit, replacing the old web-based fallback.',
      'Added certificate error detection to identify specific failure types (wrong host, bad domain) and route to the right UI.',
      'Built the error page UI with multiple view modes, action buttons and accessibility identifiers.',
      'Fixed tab restore and back navigation bugs as part of integrating the error pages into the browser\'s existing coordinator flow.',
      'Feature-flagged the rollout via Nimbus with an in-app debug toggle for safe staging.',
    ],
  },
  {
    role: 'Software Engineer',
    company: 'Accenture',
    start: new Date(2023, 8),
    end: new Date(2025, 4),
    tags: ['SQL Server', 'React.js', 'Data Pipelines'],
    bullets: [
      'Set up automated data cleanup jobs (scheduled tasks, batch processing) so we weren\'t sitting on stale or redundant data and things stayed performant.',
      'Built real-time data sync pipelines so HR data stayed consistent across global systems instead of drifting out of date.',
      'Rolled out HR website segments in multiple countries, helped with deployment and making sure things didn\'t break in each region.',
      'Built an internal dashboard so the team could track tasks and status in one place.',
      'Added backend jobs that purge outdated content and trim legacy data so the system stays fast and storage stays under control.',
      'Received the Sparkling Star award — a nice nod from management\'s side.',
    ],
  },
];

const CERT_TRANSCRIPT = 'https://learn.microsoft.com/en-us/users/anannyashreesharma-1980/transcript/7ok3t02zky01zev';

const CERTIFICATIONS = [
  {
    code: 'SC-900',
    name: 'Microsoft Security, Compliance, and Identity Fundamentals',
    date: 'Dec 2023',
    note: 'The security side of the certificate error pages I built for Firefox iOS.',
    url: CERT_TRANSCRIPT,
  },
  {
    code: 'AI-900',
    name: 'Microsoft Azure AI Fundamentals',
    date: 'Jan 2024',
    note: 'Groundwork for building AI features into apps.',
    url: CERT_TRANSCRIPT,
  },
  {
    code: 'AZ-900',
    name: 'Microsoft Azure Fundamentals',
    date: 'Jan 2024',
    note: 'Cloud basics from my Accenture years.',
    url: CERT_TRANSCRIPT,
  },
];

const CAT_LINES = [
  'meow. that SSL bug? fixed it.',
  'I review PRs between naps.',
  'certificates? I prefer cat-tificates.',
  'shipped to Firefox iOS 🦊',
  '1 yr 9 mos of SQL. send treats.',
  'pet me again, I dare you.',
];

const PREFERS_REDUCED_MOTION =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The hero cat: click for a bounce and a new speech bubble */
function CatBuddy() {
  const [line, setLine] = useState(0);
  const [talking, setTalking] = useState(false);
  const [bounce, setBounce] = useState(0);
  const hideRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(hideRef.current), []);

  const poke = () => {
    if (bounce > 0) setLine((l) => (l + 1) % CAT_LINES.length);
    setBounce((b) => b + 1);
    setTalking(true);
    clearTimeout(hideRef.current);
    hideRef.current = setTimeout(() => setTalking(false), 3200);
  };

  return (
    <div className="exp-cat-shell">
      <div className={`exp-bubble${talking ? ' is-visible' : ''}`} role="status" aria-live="polite">
        {talking ? CAT_LINES[line] : ''}
      </div>
      <button
        type="button"
        className="exp-cat-wrap exp-img-wrap exp-cat-button"
        onClick={poke}
        aria-label="Pet the cat"
      >
        <img key={bounce} src={expImg} alt="" className={`exp-hero-img${bounce ? ' is-bouncing' : ''}`} />
      </button>
      <p className="exp-cat-hint">psst — click the cat</p>
    </div>
  );
}

const VISIBLE_BULLETS = 2;

/** One role: tilts toward the cursor, extra bullets tuck away behind a toggle */
function ExperienceCard({ exp }: { exp: (typeof EXPERIENCES)[number] }) {
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const extra = exp.bullets.length - VISIBLE_BULLETS;

  const onMove = (e: React.PointerEvent) => {
    const el = cardRef.current;
    if (!el || PREFERS_REDUCED_MOTION || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 5}deg`);
    el.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 5}deg`);
  };
  const onLeave = () => {
    cardRef.current?.style.setProperty('--rx', '0deg');
    cardRef.current?.style.setProperty('--ry', '0deg');
  };

  return (
    <div ref={cardRef} className="exp-exp-card reveal" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="exp-exp-header">
        <div className="exp-exp-role">{exp.role}</div>
        <div className="exp-exp-company">{exp.company}</div>
        <div className="exp-exp-period">{formatPeriod(exp.start, exp.end)}</div>
      </div>
      <ul className="exp-exp-bullets">
        {exp.bullets.slice(0, VISIBLE_BULLETS).map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      {extra > 0 && (
        <>
          <div className={`exp-more${open ? ' is-open' : ''}`}>
            <ul className="exp-exp-bullets exp-more-inner">
              {exp.bullets.slice(VISIBLE_BULLETS).map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            className="exp-more-toggle"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Show less' : `Show ${extra} more`}
            <span className="exp-more-chevron" aria-hidden>↓</span>
          </button>
        </>
      )}
      <div className="exp-exp-tags">
        {exp.tags.map((t) => (
          <span key={t} className="exp-exp-tag">{t}</span>
        ))}
      </div>
    </div>
  );
}

/** Fills the timeline rail as the reader scrolls past it */
function useRailProgress(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const p = (window.innerHeight * 0.65 - r.top) / r.height;
        el.style.setProperty('--progress', Math.min(1, Math.max(0, p)).toFixed(3));
      });
    };
    update();
    // The page root is its own scroll container, so listen in the capture phase
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [ref]);
}

export function ExperiencePage() {
  document.title = 'Experience — Anannya';
  const timelineRef = useRef<HTMLDivElement>(null);
  useRailProgress(timelineRef);
  return (
    <div className="editorial-idle-root exp-page">
      <div className="editorial-bg-hex-grid" />
      <div className="editorial-bg-blur" />

      <header className="exp-top">
        <Link to={ROUTES.editorial} className="exp-back">
          ← Editorial
        </Link>
        <span className="exp-badge">experience</span>
        <Link to={ROUTES.blogs} className="exp-back">
          Blogs →
        </Link>
      </header>

      <main className="exp-main">
        <p className="exp-eyebrow">a few years of shipping things</p>
        <h1 className="exp-title">Experience</h1>

        <CatBuddy />

        <p className="exp-lead">
          I've shipped open-source iOS features at Mozilla, built data infrastructure at Accenture,
          and made things from scratch as an independent product engineer. I like work that holds up
          for real people in production.
        </p>

        <div className="exp-timeline" ref={timelineRef}>
          {EXPERIENCES.map((exp) => (
            <ExperienceCard key={exp.role + exp.company} exp={exp} />
          ))}
        </div>

        <section className="exp-certs" aria-labelledby="exp-certs-title">
          <h2 id="exp-certs-title" className="exp-certs-title">Certifications</h2>
          <ul className="exp-certs-list">
            {CERTIFICATIONS.map((c) => (
              <li key={c.code} className="exp-cert reveal">
                <a
                  className="exp-cert-code"
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Verify ${c.code} on Microsoft Learn`}
                >
                  {c.code}
                </a>
                <div className="exp-cert-body">
                  <div className="exp-cert-name">{c.name}</div>
                  <div className="exp-cert-note">{c.note}</div>
                </div>
                <div className="exp-cert-date">{c.date}</div>
              </li>
            ))}
          </ul>
          <a className="exp-certs-verify" href={CERT_TRANSCRIPT} target="_blank" rel="noopener noreferrer">
            Verify on Microsoft Learn →
          </a>
        </section>
      </main>
    </div>
  );
}

export default ExperiencePage;
