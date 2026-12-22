import { useEffect, useRef, useState } from 'react';

export type ClipData = { src: string; poster: string; label: string; play: string; pause: string; size?: [number, number] };

/** Video corto sin sonido: carga y arranca recién cuando se ve. Con "reducir movimiento" queda en pausa. */
export function Clip({ src, poster, label, play, pause, size = [1280, 720] }: ClipData) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const stopped = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped.current) v.play().catch(() => { /* el navegador no dejó: queda el botón */ });
      else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="clip">
      <video
        ref={ref} src={src} poster={poster} width={size[0]} height={size[1]} style={{ aspectRatio: size[0] / size[1] }} aria-label={label}
        muted loop playsInline preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      />
      <button type="button" onClick={toggle} aria-label={playing ? pause : play}>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M3 2h3v12H3zM10 2h3v12h-3z' : 'M4 2l10 6-10 6z'} />
        </svg>
      </button>
    </div>
  );
}
