import { useState, type CSSProperties } from 'react';
import type { Copy, Shot } from '../content';
import { Engraved } from './Engraved';
import { Lightbox, type Slide } from './Lightbox';

type Frame = Slide & { ratio: number; shot: number };
const framesOf = (shots: Shot[]): Frame[] => shots.flatMap((s, shot) => s.takes.map((t) => ({ ...t, label: s.label, shot })));

/**
 * Capturas en tira: una al lado de la otra, todas a la misma altura, sin marco ni superposiciones.
 * `pick` elige cuáles se ven; en el visor se recorren todas. `scroll` les da altura fija y la tira se desliza.
 */
export function Tira({ shots, pick, scroll = false, eager = false, labels }: {
  shots: Shot[]; pick?: (f: Frame) => boolean; scroll?: boolean; eager?: boolean; labels: Copy['work']['viewer'];
}) {
  const [at, setAt] = useState<number | null>(null);
  const frames = framesOf(shots);
  if (!frames.length) return null;
  // La primera de la página del caso se muestra directo: ya viene animada con la página
  const Img = eager ? 'img' : Engraved;
  return (
    <>
      <div className={`tira ${scroll ? 'scroll' : ''}`}>
        {frames.map((f, i) => (!pick || pick(f)) && (
          <button
            key={f.src} type="button" className={`take ${f.ratio < 1 ? 'tall' : ''}`} style={{ '--r': f.ratio } as CSSProperties}
            onClick={() => setAt(i)} aria-label={`${f.label}. ${labels.open}`}
          >
            <Img src={f.src} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
          </button>
        ))}
      </div>
      {at !== null && <Lightbox slides={frames} index={at} onIndex={setAt} onClose={() => setAt(null)} labels={labels} />}
    </>
  );
}
