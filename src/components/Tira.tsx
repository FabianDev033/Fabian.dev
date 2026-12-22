import { useState, type CSSProperties } from 'react';
import type { Copy, Shot } from '../content';
import { Reveal } from './Reveal';
import { Lightbox, type Slide } from './Lightbox';

type Frame = Slide & { ratio: number; shot: number };
const framesOf = (shots: Shot[]): Frame[] => shots.flatMap((s, shot) => s.takes.map((t) => ({ ...t, label: s.label, shot })));

/**
 * Capturas en tira: una al lado de la otra, todas a la misma altura, sin marco ni superposiciones.
 * `pick` elige cuáles se ven; en el visor se recorren todas. `plain` las muestra sin el barrido de luz.
 */
export function Tira({ shots, pick, eager = false, plain = eager, labels }: {
  shots: Shot[]; pick?: (f: Frame) => boolean; eager?: boolean; plain?: boolean; labels: Copy['work']['viewer'];
}) {
  const [at, setAt] = useState<number | null>(null);
  const frames = framesOf(shots);
  if (!frames.length) return null;
  // La primera de la página del caso se muestra directo: ya viene animada con la página
  const Img = plain ? 'img' : Reveal;
  return (
    <>
      <div className="tira">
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
