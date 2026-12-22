import { useEffect, useRef } from 'react';
import { liveMoon } from '../lib/moon';

const SYNODIC = 29.530588853;
/** Edad de la luna: 0 = nueva, 0.5 = llena. Parte de la luna nueva del 6/1/2000. */
export const moonAge = (d: number) => {
  const days = (d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5;
  return (((days / SYNODIC) % 1) + 1) % 1;
};

/** La luna de hoy, con su fase real y como se ve desde Argentina (al revés que en el norte). Gira despacio; la fase queda quieta. */
export function Tonight({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const a = moonAge(Date.now()) * Math.PI * 2;
    return liveMoon(cv, '/moon/moon-1k.avif', Math.min(2, window.devicePixelRatio || 1), (S, _h, t) => (
      { cx: S / 2, cy: S / 2, r: S / 2 - 1, rot: -t * 0.11, tilt: 0, light: [Math.sin(a), 0, -Math.cos(a)], ink: 1 }
    ));
  }, []);
  return <canvas ref={ref} className="tonight" role="img" aria-label={label} title={label} />;
}
