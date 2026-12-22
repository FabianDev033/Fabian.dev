import { useEffect, useRef } from 'react';
import { engraveOnce } from '../lib/moon';

/** El horizonte lunar que cierra la página, quieto. Se dibuja recién cuando está por verse. */
export function Horizon() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const small = window.innerWidth <= 720, dpr = Math.min(small ? 2 : 1.75, window.devicePixelRatio || 1);
    let stop = () => {}, width = 0, timer = 0;
    const draw = () => {
      if (cv.clientWidth === width) return;
      width = cv.clientWidth; stop();
      stop = engraveOnce(cv, '/moon/moon-2k.avif', dpr, (w) => {
        const r = Math.max(w * 0.8, 620);
        return { cx: w / 2, cy: r + 2, r, rot: 1.3, tilt: 0.5, light: [0.35, 0.93, 0.05], pitch: small ? 3.9 : 4.3, ink: 1 };
      });
    };
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(draw, 200); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); draw(); window.addEventListener('resize', later); } }, { rootMargin: '500px' });
    io.observe(cv);
    return () => { io.disconnect(); stop(); window.clearTimeout(timer); window.removeEventListener('resize', later); };
  }, []);
  return <canvas ref={ref} className="cs-horizon" aria-hidden="true" />;
}
