import React, { useEffect, useMemo, useRef, useState } from 'react';
import { APPS, FIREFOX, PERSON, WRITING } from './content';
import { toggleTheme } from './theme';
import { copyEmail, goTo } from './ui';

/*
 * ⌘K. Everything on the site is two keystrokes away: jump to a section, open an app on
 * the App Store, copy my email, switch the theme or re-tie the knot.
 */

type Group = 'Go to' | 'Open' | 'Do';
type Command = { id: string; group: Group; label: string; hint?: string; keywords?: string; run: () => void };

const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

function buildCommands(): Command[] {
  const go = (id: string, label: string, keywords = ''): Command => ({
    id: `go-${id}`,
    group: 'Go to',
    label,
    keywords,
    run: () => goTo(id),
  });
  return [
    go('top', 'Top', 'home start hero'),
    go('work', 'The apps', 'projects work portfolio'),
    ...APPS.map((a) => go(`app-${a.id}`, a.name, `${a.tagline} ${a.category} app`)),
    go('lab', 'Knot lab', 'animation motion spring playground'),
    go('open-source', 'Open source at Mozilla', 'firefox outreachy github pull requests'),
    go('journey', 'Journey', 'experience cv resume career education accenture'),
    go('writing', 'Writing', 'blog posts articles'),
    go('about', 'About me', 'bio'),
    go('contact', 'Contact', 'email hire reach'),
    ...APPS.map(
      (a): Command => ({
        id: `store-${a.id}`,
        group: 'Open',
        label: `${a.name} on the App Store`,
        hint: '↗',
        keywords: 'download ios iphone',
        run: () => open(a.url),
      }),
    ),
    {
      id: 'prs',
      group: 'Open',
      label: `My ${FIREFOX.merged} merged Firefox pull requests`,
      hint: '↗',
      keywords: 'github mozilla code',
      run: () => open(FIREFOX.search),
    },
    { id: 'github', group: 'Open', label: 'GitHub profile', hint: '↗', run: () => open(PERSON.github) },
    { id: 'x', group: 'Open', label: 'X (Twitter)', hint: '↗', keywords: 'twitter social', run: () => open(PERSON.x) },
    ...WRITING.map(
      (w): Command => ({
        id: `post-${w.title}`,
        group: 'Open',
        label: `Read “${w.title}”`,
        hint: '↗',
        keywords: `blog post ${w.tag}`,
        run: () => open(w.url),
      }),
    ),
    { id: 'copy', group: 'Do', label: 'Copy my email address', keywords: 'contact mail', run: () => void copyEmail() },
    {
      id: 'mail',
      group: 'Do',
      label: 'Write me an email',
      keywords: 'contact mailto',
      run: () => {
        window.location.href = `mailto:${PERSON.email}`;
      },
    },
    { id: 'theme', group: 'Do', label: 'Switch light or dark theme', keywords: 'dark mode light mode', run: () => toggleTheme() },
    {
      id: 'retie',
      group: 'Do',
      label: 'Re-tie the knot at the top',
      keywords: 'rope hero animation',
      run: () => {
        goTo('top');
        window.setTimeout(() => window.dispatchEvent(new Event('rope:retie')), 450);
      },
    },
    {
      id: 'lab-tie',
      group: 'Do',
      label: 'Tie a knot in the lab',
      keywords: 'animation play',
      run: () => {
        goTo('lab');
        window.setTimeout(() => window.dispatchEvent(new Event('lab:tie')), 700);
      },
    },
    {
      id: 'cat',
      group: 'Do',
      label: 'Pet the cat',
      keywords: 'meow purr',
      run: () => {
        goTo('contact');
        window.setTimeout(() => window.dispatchEvent(new Event('cat:pet')), 900);
      },
    },
  ];
}

function score(c: Command, q: string) {
  if (!q) return 1;
  const text = `${c.label} ${c.keywords ?? ''}`.toLowerCase();
  const at = text.indexOf(q);
  if (at === 0) return 300;
  if (at > 0) return (text[at - 1] === ' ' ? 200 : 100) - at * 0.01;
  // Letters in order, with gaps
  let from = 0;
  for (const ch of q) {
    from = text.indexOf(ch, from);
    if (from < 0) return 0;
    from++;
  }
  return 10;
}

export function CommandPalette({ open: isOpen, onClose }: { open: boolean; onClose: () => void }) {
  const commands = useMemo(buildCommands, []);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return commands
      .map((c, order) => ({ c, s: score(c, q), order }))
      .filter((r) => r.s > 0)
      .sort((a, b) => (q ? b.s - a.s || a.order - b.order : a.order - b.order))
      .map((r) => r.c);
  }, [commands, query]);

  useEffect(() => {
    if (!isOpen) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setIndex(0);
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.cancelAnimationFrame(id);
      document.documentElement.style.overflow = prevOverflow;
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => setIndex(0), [query]);

  // Keep the highlighted row in view
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [index, results]);

  if (!isOpen) return null;

  const run = (c: Command | undefined) => {
    if (!c) return;
    onClose();
    // Let the palette close (and focus return) before the command moves things
    window.setTimeout(c.run, 10);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setIndex(Math.max(0, results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(results[index]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  let lastGroup: Group | null = null;

  return (
    <div className="cmd-backdrop" onMouseDown={onClose}>
      <div
        className="cmd"
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="cmd-search">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the site, or try “email”"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-autocomplete="list"
            aria-activedescendant={results[index] ? `cmd-${results[index].id}` : undefined}
            spellCheck={false}
            autoComplete="off"
          />
          <kbd className="cmd-esc">esc</kbd>
        </div>
        <ul className="cmd-list" id="cmd-list" role="listbox" aria-label="Commands" ref={listRef}>
          {results.map((c, i) => {
            const header = c.group !== lastGroup ? c.group : null;
            lastGroup = c.group;
            return (
              <React.Fragment key={c.id}>
                {header && !query.trim() && (
                  <li className="cmd-group" role="presentation">
                    {header}
                  </li>
                )}
                <li
                  id={`cmd-${c.id}`}
                  role="option"
                  aria-selected={i === index}
                  className={`cmd-item${i === index ? ' is-on' : ''}`}
                  onMouseMove={() => i !== index && setIndex(i)}
                  onClick={() => run(c)}
                >
                  <span className="cmd-label">{c.label}</span>
                  <span className="cmd-kind">{c.hint ?? (c.group === 'Go to' ? '↓' : '↵')}</span>
                </li>
              </React.Fragment>
            );
          })}
          {!results.length && (
            <li className="cmd-empty" role="presentation">
              Nothing matches “{query}”. Try “Knot”, “email” or “dark”.
            </li>
          )}
        </ul>
        <div className="cmd-foot" aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>↵</kbd> to choose
          </span>
          <span>
            <kbd>esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
