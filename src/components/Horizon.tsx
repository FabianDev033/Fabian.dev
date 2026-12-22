import { useEffect, useRef } from 'react';
import { engraveLive } from '../lib/moon';

/** El horizonte lunar que cierra la página, girando despacio como el del inicio. */
export function Horizon() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const small = window.innerWidth <= 720;
    return engraveLive(cv, '/moon/moon-2k.avif', Math.min(small ? 2 : 1.75, window.devicePixelRatio || 1), (w, _h, t) => {
      const r = Math.max(w * 0.8, 620);
      return { cx: w / 2, cy: r + 2, r, rot: 1.3 + t * 0.045, tilt: 0.5, light: [0.35, 0.93, 0.05], pitch: small ? 3.9 : 4.3, ink: 1 };
    });
  }, []);
  return <canvas ref={ref} className="cs-horizon" aria-hidden="true" />;
}
