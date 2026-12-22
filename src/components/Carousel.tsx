import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Copy, Project } from '../content';
import { useNear } from '../lib/hooks';
import { Clip } from './Clip';
import { Tira } from './Tira';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Las imágenes de un proyecto, de a una y siempre a la misma altura. El video, si hay, va primero.
 * Se pasa con los botones o deslizando. Cada imagen se baja recién cuando está por verse.
 */
export function Carousel({ p, on: chosen = true, labels }: { p: Project; on?: boolean; labels: Copy['work']['viewer'] }) {
  const [at, setAt] = useState(0);
  const [far, setFar] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const moving = useRef(0);
  // Nada del carrusel se baja hasta que la sección está por verse
  const on = useNear(track) && chosen;
  const clip = p.clip, lead = clip ? 1 : 0, n = p.shots.length + lead;
  const reach = on ? at + 1 : 0;
  if (reach > far) setFar(reach);

  useEffect(() => () => window.clearTimeout(moving.current), []);

  const go = (i: number) => {
    const el = track.current;
    if (!el || i < 0 || i >= n) return;
    setAt(i);
    // Mientras se desliza hasta la elegida, las del medio no cuentan
    window.clearTimeout(moving.current);
    moving.current = window.setTimeout(() => { moving.current = 0; }, 700);
    el.scrollTo({ left: i * el.clientWidth, behavior: reduceMotion() ? 'instant' : 'smooth' });
  };
  const onScroll = () => {
    const el = track.current;
    if (!el || moving.current || !el.clientWidth) return;
    setAt(Math.min(n - 1, Math.round(el.scrollLeft / el.clientWidth)));
  };

  const label = at < lead ? clip!.caption : p.shots[at - lead].label;
  return (
    <div className="carousel" style={{ '--tone': p.tone } as CSSProperties} role="group" aria-roledescription="carousel" aria-label={p.name}>
      <div className="track" ref={track} onScroll={onScroll}>
        {clip && <div className="slide" inert={at !== 0}>{on && <Clip {...clip} />}</div>}
        {p.shots.map((s, i) => (
          <div key={s.label} className="slide" inert={at !== i + lead}>
            {i + lead <= far && <Tira shots={p.shots} pick={(f) => f.shot === i} plain={i + lead > 0} labels={labels} />}
          </div>
        ))}
      </div>
      <div className="car-bar mono">
        <span aria-live="polite">{label}</span>
        {n > 1 && (
          <>
            <span className="ticks" aria-hidden="true">
              {Array.from({ length: n }, (_, i) => <i key={i} className={i === at ? 'on' : ''} onClick={() => go(i)} />)}
            </span>
            <span className="car-nav">
              <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label={labels.prev}>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10.5 2.5 5 8l5.5 5.5" /></svg>
              </button>
              <button type="button" onClick={() => go(at + 1)} disabled={at === n - 1} aria-label={labels.next}>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5.5 2.5 11 8l-5.5 5.5" /></svg>
              </button>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
