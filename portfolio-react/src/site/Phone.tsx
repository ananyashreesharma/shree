import React, { useEffect, useRef, useState } from 'react';
import type { AppChapter } from './content';
import { prefersReducedMotion } from './motion';

/*
 * A CSS 3D iPhone. The body is a stack of thin layers, so it has a real edge when it turns;
 * the screen plays a recording of the app. Scroll turns it (through --p on the chapter) and
 * the pointer tilts it a little more (--tx and --ty).
 */

const EDGE_LAYERS = 7;

export function Phone({ app, active }: { app: AppChapter; active: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(prefersReducedMotion());

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    if (active && !paused) {
      v.play().catch(() => undefined);
    } else {
      v.pause();
    }
  }, [active, paused]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--tx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty('--ty', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const onPointerLeave = () => {
    stageRef.current?.style.setProperty('--tx', '0');
    stageRef.current?.style.setProperty('--ty', '0');
  };

  return (
    <div className="phone-stage" ref={stageRef} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <div className="phone-shadow" aria-hidden="true" />
      <div className="phone">
        {Array.from({ length: EDGE_LAYERS }, (_, i) => (
          <div
            key={i}
            className="phone-layer"
            style={{ '--z': `${-(i + 1) * 2}px` } as React.CSSProperties}
            aria-hidden="true"
          />
        ))}
        <div className="phone-body">
          <div className="phone-screen">
            <video
              ref={videoRef}
              src={app.video}
              poster={app.poster}
              muted
              playsInline
              loop
              preload="none"
              aria-label={`A screen recording of ${app.name}`}
            />
          </div>
          <div className="phone-island" aria-hidden="true" />
          <div className="phone-glare" aria-hidden="true" />
        </div>
        {app.chips.map((chip, i) => (
          <span key={chip} className={`phone-chip phone-chip--${i}`}>
            {chip}
          </span>
        ))}
      </div>
      <button
        type="button"
        className="phone-play"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? `Play the ${app.name} recording` : `Pause the ${app.name} recording`}
      >
        {paused ? (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3.5v9l7.5-4.5z" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4.5 3.5h2.5v9H4.5zM9 3.5h2.5v9H9z" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default Phone;
