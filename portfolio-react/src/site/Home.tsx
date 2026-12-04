import React, { useCallback, useEffect, useRef, useState } from 'react';
import { APPS, FIREFOX, PERSON, STACK, WRITING } from './content';
import { CommandPalette } from './CommandPalette';
import { Journey } from './Journey';
import { KnotHero } from './KnotHero';
import { LabSection } from './LabSection';
import { useReveal } from './motion';
import { Nav } from './Nav';
import { OpenSource } from './OpenSource';
import { followSystemTheme } from './theme';
import { copyEmail, goTo, isMac, KnotGlyph, Split, tiltHandlers, Toaster, useMagnetic } from './ui';
import { WalkingCat } from './WalkingCat';
import { Work } from './Work';
import './site.css';

function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <KnotHero />
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <span>{PERSON.name}</span>
            <span className="hero-eyebrow-sep" aria-hidden="true" />
            <span>{PERSON.role}, India</span>
          </p>
          <h1 className="hero-title" id="hero-title">
            <span className="hero-line">
              <span>I build iPhone apps</span>
            </span>
            <span className="hero-line">
              <span>
                that feel <em>handmade</em>.
              </span>
            </span>
          </h1>
          <p className="hero-lede">
            Three of my apps are live on the App Store, and {FIREFOX.merged} of my pull requests are merged into
            Firefox for iOS.{' '}
            <span className="hero-lede-more">
              I care about the small things: motion, haptics, accessibility, and the details most people never notice.
            </span>
          </p>
        </div>
        <div className="hero-foot">
          <div className="hero-actions">
            <a href="#work" className="btn btn-ink magnetic">
              See the apps
              <span aria-hidden="true" className="btn-arrow">
                ↓
              </span>
            </a>
            <button type="button" className="btn btn-ghost magnetic" onClick={() => void copyEmail()}>
              Copy my email
            </button>
          </div>
          <div className="hero-proof">
            <ul className="hero-icons" aria-label="My apps on the App Store">
              {APPS.map((a) => (
                <li key={a.id}>
                  <a href={a.url} target="_blank" rel="noopener noreferrer" title={`${a.name} on the App Store`}>
                    <img src={a.icon} alt={`${a.name} on the App Store`} width="40" height="40" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="hero-status">
              <span className="pulse" aria-hidden="true" />
              Open to iOS roles: remote, or relocation
            </p>
          </div>
        </div>
      </div>
      <a className="hero-scroll" href="#work" aria-label="Scroll to the apps">
        <span />
      </a>
    </section>
  );
}

function Marquee() {
  const items = (hidden: boolean) => (
    <ul className="marquee-group" aria-hidden={hidden || undefined}>
      {STACK.map((s) => (
        <li key={s}>
          {s}
          <KnotGlyph className="marquee-knot" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee" role="region" aria-label="Tools I work with">
      <div className="marquee-track">
        {items(false)}
        {items(true)}
      </div>
    </div>
  );
}

function Writing() {
  const tilt = tiltHandlers();
  return (
    <section id="writing" className="section writing" aria-labelledby="writing-title">
      <header className="section-head">
        <p className="kicker reveal">
          <span className="kicker-n">05</span> Writing
        </p>
        <h2 className="display reveal" id="writing-title">
          <Split text="Notes from *the work*." />
        </h2>
      </header>
      <div className="posts">
        {WRITING.map((w, i) => (
          <a
            key={w.title}
            className="post tilt reveal"
            href={w.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ '--d': `${i * 80}ms` } as React.CSSProperties}
            {...tilt}
          >
            <span className="post-tag">{w.tag}</span>
            <h3 className="post-title">{w.title}</h3>
            <p className="post-body">{w.body}</p>
            <span className="post-read">
              Read <span aria-hidden="true">↗</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <header className="section-head">
        <p className="kicker reveal">
          <span className="kicker-n">06</span> About
        </p>
        <h2 className="display reveal" id="about-title">
          <Split text="I build like *a user*, not just an engineer." />
        </h2>
      </header>
      <div className="about-grid">
        <div className="about-text">
          <p className="reveal">
            I love taking ideas and turning them into things people can actually use. When I build something, I put
            myself in other people&rsquo;s shoes, maybe a parent, maybe a school kid, and think about how they would
            experience it.
          </p>
          <p className="reveal">
            I care a lot about design. I&rsquo;m not a designer, but I notice visual hierarchy, affordances and
            micro-interactions, and I keep learning design to understand the user&rsquo;s eye and build with more
            empathy.
          </p>
          <p className="reveal">I&rsquo;m always happy to work with engineers and designers who have the same energy.</p>
        </div>
        <dl className="about-facts">
          {[
            ['Based in', 'India (and, some days, Pluto)'],
            ['Currently into', 'iOS, open source and design'],
            ['Happiest when', 'Building things that hold up for real people'],
            ['Also', 'Cat person, obviously. Scroll down.'],
          ].map(([k, v], i) => (
            <div key={k} className="reveal" style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function useIndiaTime() {
  const fmt = useRef(
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: PERSON.timeZone }),
  );
  const read = useCallback(() => {
    const parts = fmt.current.formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
    const m = parts.find((p) => p.type === 'minute')?.value ?? '00';
    return { text: `${String(h).padStart(2, '0')}:${m}`, awake: h >= 8 && h < 24 };
  }, []);
  const [now, setNow] = useState(read);
  useEffect(() => {
    const id = window.setInterval(() => setNow(read()), 15000);
    return () => window.clearInterval(id);
  }, [read]);
  return now;
}

function Contact() {
  const time = useIndiaTime();
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <p className="kicker reveal">
        <span className="kicker-n">07</span> Contact
      </p>
      <h2 className="contact-title reveal" id="contact-title">
        <Split text="Let’s tie *something* together." />
      </h2>
      <p className="contact-lede reveal">
        Hiring for iOS, or building something people should love using? I usually reply within a day.
      </p>
      <div className="contact-actions reveal">
        <button type="button" className="contact-email magnetic" onClick={() => void copyEmail()}>
          <span className="contact-email-text">{PERSON.email}</span>
          <span className="contact-email-hint">Copy</span>
        </button>
        <div className="contact-links">
          <a href={`mailto:${PERSON.email}`} className="link-arrow">
            Email <span aria-hidden="true">↗</span>
          </a>
          <a href={PERSON.github} target="_blank" rel="noopener noreferrer" className="link-arrow">
            GitHub <span aria-hidden="true">↗</span>
          </a>
          <a href={PERSON.x} target="_blank" rel="noopener noreferrer" className="link-arrow">
            X <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <p className="contact-clock reveal">
        <span className={`pulse${time.awake ? '' : ' is-asleep'}`} aria-hidden="true" />
        It&rsquo;s <time>{time.text}</time> in India right now
        {time.awake ? '.' : ', so I’m probably asleep. I’ll reply in the morning.'}
      </p>
    </section>
  );
}

function Footer() {
  const [mac, setMac] = useState(true);
  useEffect(() => setMac(isMac()), []);
  return (
    <footer className="footer">
      <div className="cat-lane">
        <WalkingCat />
      </div>
      <div className="footer-row">
        <span>© 2026 {PERSON.name}</span>
        <span className="footer-made">
          React, TypeScript and a WebGL rope written from scratch. Press{' '}
          <kbd>{mac ? '⌘' : 'Ctrl'}</kbd>
          <kbd>K</kbd> to get around.
        </span>
        <a href="#top" className="link-arrow">
          Back to the top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}

function ScrollThread() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const on = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    update();
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      window.cancelAnimationFrame(raf);
    };
  }, []);
  return <div className="scroll-thread" ref={ref} aria-hidden="true" />;
}

export function Home({ scrollTo }: { scrollTo?: string }) {
  const [palette, setPalette] = useState(false);
  const openPalette = useCallback(() => setPalette(true), []);
  const closePalette = useCallback(() => setPalette(false), []);

  useReveal();
  useMagnetic();

  useEffect(() => {
    document.title = `${PERSON.name} · iOS engineer`;
    return followSystemTheme();
  }, []);

  // Old links like /projects land on the matching section
  useEffect(() => {
    if (!scrollTo) return;
    const id = window.setTimeout(() => document.getElementById(scrollTo)?.scrollIntoView(), 60);
    return () => window.clearTimeout(id);
  }, [scrollTo]);

  // ⌘K or Ctrl+K anywhere, and / when not typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest('input, textarea, [contenteditable="true"]');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      } else if (e.key === '/' && !typing && !palette) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [palette]);

  return (
    <div className="site">
      <a
        className="skip"
        href="#work"
        onClick={(e) => {
          e.preventDefault();
          goTo('work');
        }}
      >
        Skip to the apps
      </a>
      <ScrollThread />
      <Nav onOpenPalette={openPalette} />
      <main>
        <Hero />
        <Marquee />
        <Work />
        <LabSection />
        <OpenSource />
        <Journey />
        <Writing />
        <About />
        <Contact />
      </main>
      <Footer />
      <CommandPalette open={palette} onClose={closePalette} />
      <Toaster />
    </div>
  );
}

export default Home;
