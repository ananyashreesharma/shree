import React from 'react';
import { KnotLab } from './KnotLab';
import { Split } from './ui';

/* Lines from Knot's KnotEngine.swift, unchanged except for the gaps marked "…". */
const SWIFT = `/// Timings in milliseconds at 1×.
enum Tie {
    static let grow: (CGFloat, CGFloat) = (0, 260)
    static let antic: (CGFloat, CGFloat) = (160, 300)
    static let pull: (CGFloat, CGFloat) = (300, 950)
    static let tie: (CGFloat, CGFloat) = (640, 1320)
    static let cinch: (CGFloat, CGFloat) = (1320, 1720)
    static let tick: CGFloat = 1400
    static let twang: CGFloat = 1320
}

static func spring(_ p: CGFloat, _ k: CGFloat, _ w: CGFloat) -> CGFloat {
    p >= 1 ? 1 : 1 - exp(-k * p) * cos(w * p)
}

// …
let rr = rBase * (loose - (loose - 1) * spring(seg(tt, T.Tie.cinch), 5, 12))

// twang
amp: 4.2 * exp(-tau / 0.32) * (1 - exp(-tau / 0.025)),
ph: 2 * .pi * tau / 0.15`;

const TOKENS =
  /(\/\/\/?.*$)|\b(static|let|var|func|enum|return)\b|\b(CGFloat)\b|(\b\d+(?:\.\d+)?\b)|\b(exp|cos|spring|seg)(?=\()/gm;

function highlight(code: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  TOKENS.lastIndex = 0;
  while ((m = TOKENS.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const cls = m[1] ? 'tk-c' : m[2] ? 'tk-k' : m[3] ? 'tk-t' : m[4] ? 'tk-n' : 'tk-f';
    out.push(
      <span key={k++} className={cls}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

const HIGHLIGHTED = highlight(SWIFT);

export function LabSection() {
  return (
    <section id="lab" className="section lab-section" aria-labelledby="lab-title">
      <header className="section-head">
        <p className="kicker reveal">
          <span className="kicker-n">02</span> Inside the knot
        </p>
        <h2 className="display reveal" id="lab-title">
          <Split text="The tie, *frame by frame*." />
        </h2>
        <p className="lede reveal">
          This is Knot&rsquo;s tie animation, rebuilt for the web with the app&rsquo;s real numbers: five timed phases,
          a spring that pulls the knot tight, one heavy tap and a twang that rings down the thread. Scrub through it,
          slow it down, turn the sound on, or tie one yourself.
        </p>
      </header>

      <div className="lab-grid">
        <div className="lab-main reveal">
          <KnotLab />
        </div>
        <aside className="lab-side" aria-label="How it is built">
          <figure className="code-card reveal">
            <figcaption className="code-head">
              <span className="code-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              KnotEngine.swift
              <span className="code-note">excerpt</span>
            </figcaption>
            <pre tabIndex={0} aria-label="Swift code from the Knot app">
              <code>{HIGHLIGHTED}</code>
            </pre>
          </figure>
          <dl className="facts reveal">
            <div>
              <dt>5</dt>
              <dd>timed phases, over 1.72 seconds</dd>
            </div>
            <div>
              <dt>&lt;8&nbsp;ms</dt>
              <dd>per frame, checked by a unit test with five years of history</dd>
            </div>
            <div>
              <dt>0</dt>
              <dd>third-party libraries. Just SwiftUI Canvas and TimelineView</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

export default LabSection;
