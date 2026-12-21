import { useEffect, useRef } from 'react';
import { createMoon, engraveOnce, type MoonFrame } from '../lib/moon';

const TEX = '/moon/moon-2k.webp';

/** Horizonte lunar que asoma detrás de las capturas. `live` lo hace girar y seguir al mouse. */
export function Ground({ live = false, top = 0.3 }: { live?: boolean; top?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const small = window.innerWidth <= 720, dpr = Math.min(small ? 2 : 1.5, window.devicePixelRatio || 1);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = (w: number, h: number, rot = 2.2, gx = w * 0.86, gy = h * (top + 0.32), ink = 1): MoonFrame => {
      const r = Math.max(w * 0.66, 380);
      return { cx: w / 2, cy: h * top + r, r, rot, tilt: 0.35, light: [-0.62, 0.72, 0.2], pitch: small ? 3.7 : 4.3, ink, glow: { x: gx, y: gy, r: w * 0.36, a: 1 } };
    };
    if (!live || still) {
      let stop = () => {}, width = 0, timer = 0;
      const draw = () => { if (cv.clientWidth === width) return; width = cv.clientWidth; stop(); stop = engraveOnce(cv, TEX, dpr, (w, h) => frame(w, h)); };
      // Se dibuja recién cuando está por entrar en pantalla
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); draw(); window.addEventListener('resize', later); } }, { rootMargin: '600px' });
      const later = () => { window.clearTimeout(timer); timer = window.setTimeout(draw, 200); };
      io.observe(cv);
      return () => { io.disconnect(); stop(); window.clearTimeout(timer); window.removeEventListener('resize', later); };
    }
    let t0 = 0, raf = 0, last = 0, rot = 2.2, on = true;
    const moon = createMoon(cv, TEX, () => { t0 = performance.now(); });
    if (!moon) return;
    const m = { x: 0, y: 0, on: false }, g = { x: -1, y: 0 };
    const move = (e: PointerEvent) => { if (e.pointerType === 'touch') return; const b = cv.getBoundingClientRect(); m.x = e.clientX - b.left; m.y = e.clientY - b.top; m.on = m.y < b.height; };
    const tick = (now: number) => {
      raf = on ? requestAnimationFrame(tick) : 0;
      if (now - last < (small ? 30 : 15)) return;
      const dt = last ? Math.min(60, now - last) : 16; last = now;
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      rot += dt * 0.00003;
      const tx = m.on ? m.x : w * 0.86, ty = m.on ? m.y : h * (top + 0.32), k = 1 - Math.exp(-dt / 180);
      if (g.x < 0) { g.x = tx; g.y = ty; }
      g.x += (tx - g.x) * k; g.y += (ty - g.y) * k;
      const u = t0 ? Math.min(1, (now - t0) / 1400) : 0;
      moon.resize(w, h, dpr); moon.draw(frame(w, h, rot, g.x, g.y, 1 - (1 - u) ** 3));
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); });
    io.observe(cv);
    window.addEventListener('pointermove', move, { passive: true });
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); moon.destroy(); };
  }, [live, top]);
  return <canvas ref={ref} className="ground" aria-hidden="true" />;
}
