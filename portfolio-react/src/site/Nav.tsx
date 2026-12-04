import React, { useEffect, useState } from 'react';
import { currentTheme, toggleTheme } from './theme';
import { isMac, KnotGlyph } from './ui';

const LINKS = [
  { id: 'work', label: 'Apps' },
  { id: 'lab', label: 'Lab' },
  { id: 'open-source', label: 'Open source' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

function ThemeToggle() {
  const [dark, setDark] = useState(() => currentTheme() === 'dark');
  useEffect(() => {
    const on = () => setDark(currentTheme() === 'dark');
    window.addEventListener('themechange', on);
    return () => window.removeEventListener('themechange', on);
  }, []);
  return (
    <button
      type="button"
      className="nav-icon theme-toggle"
      aria-label="Dark theme"
      aria-pressed={dark}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="theme-sun">
        <circle cx="12" cy="12" r="4.2" fill="currentColor" />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return (
            <line
              key={i}
              x1={12 + Math.cos(a) * 7}
              y1={12 + Math.sin(a) * 7}
              x2={12 + Math.cos(a) * 9.4}
              y2={12 + Math.sin(a) * 9.4}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="theme-moon">
        <path d="M20 14.6A8.4 8.4 0 0 1 9.4 4a8.4 8.4 0 1 0 10.6 10.6z" fill="currentColor" />
      </svg>
    </button>
  );
}

export function Nav({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const [mac, setMac] = useState(true);

  useEffect(() => setMac(isMac()), []);

  // Tuck the bar away while reading down; bring it back on any scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setScrolled(y > 24);
        if (Math.abs(y - lastY) > 8) {
          setHidden(y > lastY && y > 480);
          lastY = y;
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  // Mark the section in the middle of the screen
  useEffect(() => {
    const els = LINKS.map((l) => document.getElementById(l.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(e.target.id);
          else setCurrent((c) => (c === e.target.id ? null : c));
        });
      },
      { rootMargin: '-50% 0px -49% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <header className={`nav${hidden ? ' is-hidden' : ''}${scrolled ? ' is-scrolled' : ''}`}>
      <a href="#top" className="nav-mark" aria-label="Anannyashree Sharma, back to the top">
        <KnotGlyph className="nav-knot" />
        <span>Anannya</span>
      </a>
      <nav className="nav-links" aria-label="Sections">
        {LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} aria-current={current === l.id ? 'true' : undefined}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="nav-tools">
        <button
          type="button"
          className="nav-k"
          onClick={onOpenPalette}
          aria-label="Open the command menu"
          aria-keyshortcuts={mac ? 'Meta+K' : 'Control+K'}
        >
          <span className="nav-k-keys" aria-hidden="true">
            <kbd>{mac ? '⌘' : 'Ctrl'}</kbd>
            <kbd>K</kbd>
          </span>
          <span className="nav-k-menu" aria-hidden="true">
            Menu
          </span>
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}

export default Nav;
