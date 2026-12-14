import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export type Slide = { src: string; label: string };

/** Visor de capturas: muestra la imagen original entera, ajustada a la pantalla. */
export function Lightbox({ slides, index, onIndex, onClose, labels }: {
  slides: Slide[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  labels: { close: string; prev: string; next: string };
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const n = slides.length;
  const go = (d: number) => onIndex((index + d + n) % n);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; prev?.focus(); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && n > 1) go(1);
      else if (e.key === 'ArrowLeft' && n > 1) go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Precarga la siguiente para que la navegación sea instantánea.
  useEffect(() => { if (n > 1) new Image().src = slides[(index + 1) % n].src; }, [index, n, slides]);

  const s = slides[index];
  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={s.label} onClick={onClose}>
      <figure className="lightbox-figure" onClick={(e) => e.stopPropagation()}>
        <img key={s.src} src={s.src} alt={s.label} />
        <figcaption className="mono">
          <span>{s.label}</span>
          {n > 1 && <span className="muted">{index + 1} / {n}</span>}
        </figcaption>
      </figure>
      <button ref={closeRef} type="button" className="lb-btn lb-close mono" onClick={onClose} aria-label={labels.close}>✕</button>
      {n > 1 && (
        <>
          <button type="button" className="lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label={labels.prev}>‹</button>
          <button type="button" className="lb-btn lb-next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label={labels.next}>›</button>
        </>
      )}
    </div>,
    document.body,
  );
}
