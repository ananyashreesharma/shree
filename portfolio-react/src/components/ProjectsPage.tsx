import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../routes';
import projectsImg from '../assets/indieprojectss.jpg';
import './ExperiencePage.css';
import './ProjectsPage.css';
import './KnotDemo.css';
import { KnotDemo } from './KnotDemo';

type App = {
  name: string;
  tag: string;
  isNew?: boolean;
  subtitle: string;
  description: string;
  features: string[];
  url: string;
  video: string;
  poster: string;
};

const APPS: App[] = [
  {
    name: 'Knot',
    tag: 'Habits · iOS',
    isNew: true,
    subtitle: 'A habit tracker with no streaks',
    description:
      'Missing a day never breaks anything. Your habit is drawn as a thread that grows on the days you show up, and when you come back after a break, the thread ties a knot. Nothing resets, and nothing counts what you missed.',
    features: [
      'Custom-drawn knot animation, built with SwiftUI Canvas',
      'Drag back through your whole history, day by day',
      'Home Screen and Lock Screen widgets, no account needed',
    ],
    url: 'https://apps.apple.com/in/app/knot-habits-without-streaks/id6822060865',
    video: '/videos/web/knot.mp4',
    poster: '/videos/web/knot.jpg',
  },
  {
    name: 'LingLock',
    tag: 'Education · iOS',
    subtitle: 'Daily phrases on your lock screen',
    description:
      'Learn a language just by checking your phone. A new everyday phrase lands on your lock screen every few hours, with audio and spaced repetition: real, colloquial speech instead of textbook lines.',
    features: [
      '13 languages, ~200 practical phrases each',
      'Quiz widget, phonetic guides and a trip mode for travel',
      'Fully offline, no account, no subscription',
    ],
    url: 'https://apps.apple.com/in/app/linglock-language-learning/id6811594883',
    video: '/videos/web/linglock.mp4',
    poster: '/videos/web/linglock.jpg',
  },
  {
    name: 'Claimly',
    tag: 'Utility · iOS',
    subtitle: 'Warranty tracker for receipts, claims & recalls',
    description:
      'Keeps every receipt and warranty in one place so nothing quietly expires. Snap a receipt, and Claimly reminds you before coverage runs out and helps you file the claim when something breaks.',
    features: [
      'Expiry alerts 30 and 7 days before a warranty ends',
      'Step-by-step claim guides for 25+ brands',
      'PDF proof of purchase and live product recall matching',
    ],
    url: 'https://apps.apple.com/in/app/claimly-warranty-tracker/id6799646348',
    video: '/videos/web/claimly.mp4',
    poster: '/videos/web/claimly.jpg',
  },
];

/** A short phone-shaped demo that plays while it's on screen and pauses when it isn't. */
function AppVideo({ app }: { app: App }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || userPaused || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          v.play().catch(() => undefined);
        } else {
          v.pause();
        }
      },
      { threshold: 0.55 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [userPaused]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      setUserPaused(false);
      v.play().catch(() => undefined);
    } else {
      setUserPaused(true);
      v.pause();
    }
  };

  return (
    <button
      type="button"
      className={`projects-video${playing ? ' is-playing' : ''}`}
      onClick={toggle}
      aria-label={`${playing ? 'Pause' : 'Play'} the ${app.name} demo video`}
    >
      <video
        ref={ref}
        src={app.video}
        poster={app.poster}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-hidden
      />
      <span className="projects-video-play" aria-hidden>
        <svg viewBox="0 0 24 24" width="26" height="26">
          <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
        </svg>
      </span>
    </button>
  );
}

export function ProjectsPage() {
  document.title = 'Projects — Anannya';
  return (
    <div className="editorial-idle-root exp-page projects-page">
      <div className="editorial-bg-hex-grid" />
      <div className="editorial-bg-blur" />

      <header className="exp-top">
        <Link to={ROUTES.editorial} className="exp-back">
          ← Editorial
        </Link>
        <span className="projects-badge">indie projects</span>
        <Link to={ROUTES.workBoss} className="exp-back">
          Experience →
        </Link>
      </header>

      <main className="exp-main">
        <p className="exp-eyebrow">side projects / work</p>
        <h1 className="exp-title">Indie Projects</h1>

        <div className="exp-cat-shell">
          <div className="exp-cat-wrap exp-img-wrap">
            <img src={projectsImg} alt="Cat napping on a donut" className="exp-hero-img" />
          </div>
        </div>

        <p className="exp-lead">
          Small, focused iPhone apps I designed, built and shipped to the App Store on my own. Free, no
          ads, no tracking. Each one has a short demo made from real recordings of the app.
        </p>

        <div className="projects-apps">
          {APPS.map((app) => (
            <article key={app.name} className="projects-app reveal">
              <AppVideo app={app} />
              <div className="projects-app-tag">
                {app.tag}
                {app.isNew && <span className="projects-app-new">new</span>}
              </div>
              <h2 className="projects-app-name">{app.name}</h2>
              <p className="projects-app-subtitle">{app.subtitle}</p>
              <p className="projects-app-desc">{app.description}</p>
              <ul className="projects-app-features">
                {app.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a
                className="projects-app-link"
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on the App Store →
              </a>
            </article>
          ))}
        </div>

        <section className="kd-section reveal" aria-labelledby="kd-title">
          <div className="projects-app-tag">Inside Knot</div>
          <h2 className="kd-title" id="kd-title">
            Tie a knot
          </h2>
          <p className="kd-sub">
            This is the knot animation from Knot, rebuilt for the web with the app&rsquo;s real timings. The new day
            grows in, the loose ends pull together, the loop wraps, and the knot cinches tight on a spring with one
            heavy tap. Try it, slow it down, or drag through it frame by frame.
          </p>
          <KnotDemo />
          <p className="exp-cat-hint">psst, cats love string. try slow motion.</p>
        </section>
      </main>
    </div>
  );
}

export default ProjectsPage;
