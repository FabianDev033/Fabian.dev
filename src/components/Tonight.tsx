import { useEffect, useRef } from 'react';
import { createMoon } from '../lib/moon';

const SYNODIC = 29.530588853;
/** Edad de la luna: 0 = nueva, 0.5 = llena. Parte de la luna nueva del 6/1/2000. */
export const moonAge = (d: number) => {
  const days = (d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5;
  return (((days / SYNODIC) % 1) + 1) % 1;
};

/** La luna de hoy, con su fase real y como se ve desde Argentina (al revés que en el norte). */
export function Tonight({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const draw = () => {
      const S = cv.clientWidth, a = moonAge(Date.now()) * Math.PI * 2;
      if (!moon || !S) return;
      moon.resize(S, S, Math.min(2, window.devicePixelRatio || 1));
      moon.draw({ cx: S / 2, cy: S / 2, r: S / 2 - 1, rot: 0, tilt: 0, light: [Math.sin(a), 0, -Math.cos(a)], pitch: S < 120 ? 2.4 : 3.2, ink: 1 });
    };
    const moon = createMoon(cv, '/moon/moon-1k.webp', () => requestAnimationFrame(draw));
    if (!moon) { cv.style.display = 'none'; return; }
    window.addEventListener('resize', draw);
    return () => { window.removeEventListener('resize', draw); moon.destroy(); };
  }, []);
  return <canvas ref={ref} className="tonight" role="img" aria-label={label} title={label} />;
}
