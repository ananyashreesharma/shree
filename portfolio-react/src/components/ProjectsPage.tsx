import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../routes';
import projectsImg from '../assets/indieprojectss.jpg';
import './ExperiencePage.css';
import './ProjectsPage.css';

const APPS = [
  {
    name: 'Claimly',
    tag: 'Utility · iOS',
    subtitle: 'Warranty tracker — receipts, claims & recalls',
    description:
      'Keeps every receipt and warranty in one place so nothing quietly expires. Snap a receipt, and Claimly reminds you before coverage runs out and helps you file the claim when something breaks.',
    features: [
      'Expiry alerts 30 and 7 days before a warranty ends',
      'Step-by-step claim guides for 25+ brands',
      'PDF proof of purchase and live product recall matching',
    ],
    url: 'https://apps.apple.com/in/app/claimly-warranty-tracker/id6799646348',
  },
  {
    name: 'LingLock',
    tag: 'Education · iOS',
    subtitle: 'Daily phrases on your lock screen',
    description:
      'Learn a language just by checking your phone. A new everyday phrase lands on your lock screen every few hours, with audio and spaced repetition — real, colloquial speech instead of textbook lines.',
    features: [
      '13 languages, ~200 practical phrases each',
      'Quiz widget, phonetic guides and a trip mode for travel',
      'Fully offline — no account, no subscription',
    ],
    url: 'https://apps.apple.com/in/app/linglock-language-learning/id6811594883',
  },
];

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
          Small, focused iPhone apps I designed and built end to end — free, no ads, no tracking.
        </p>

        <div className="projects-apps">
          {APPS.map((app) => (
            <article key={app.name} className="projects-app reveal">
              <div className="projects-app-tag">{app.tag}</div>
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
      </main>
    </div>
  );
}

export default ProjectsPage;
