// Mini luna de la página de cada proyecto: la misma luna de grabado del hero, en chiquito.
// La luz recorre la esfera según el progreso de lectura (nueva al entrar, llena al terminar).
import { createMoon } from './moon';

/** `phase()` devuelve 0 (nueva) a 1 (llena). Devuelve la función para pararla. */
export function startMiniMoon(cv: HTMLCanvasElement, phase: () => number): () => void {
  const moon = createMoon(cv, '/moon/moon-1k.avif');
  if (!moon) return () => {};
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, last = 0, rot = 0.35;
  const S = cv.clientWidth || 56;
  moon.resize(S, S, 3);   // se ve grande durante la transición
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < 30) return;
    const dt = last ? Math.min(60, now - last) : 16; last = now;
    if (!still) rot += dt * 0.0002;
    const ph = Math.PI * (0.22 + 0.78 * Math.min(1, Math.max(0, phase())));
    moon.draw({ cx: S / 2, cy: S / 2, r: S / 2 - 1, rot, tilt: 0.05, light: [Math.sin(ph), 0.15, -Math.cos(ph)], pitch: 2, ink: 1 });
  };
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); moon.destroy(); };
}
