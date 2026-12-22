// Mini luna de la página de cada proyecto: la misma luna de grabado del hero, en chiquito.
// La luz recorre la esfera según el progreso de lectura (nueva al entrar, llena al terminar).
import { createMoon, type MoonRenderer } from './moon';

const SIZE = 56, DPR = 3;   // se ve grande durante la transición
let cv: HTMLCanvasElement | null = null, moon: MoonRenderer | null = null, rot = 0.35;

const draw = (phase: number) => {
  const ph = Math.PI * (0.22 + 0.78 * Math.min(1, Math.max(0, phase)));
  moon?.draw({ cx: SIZE / 2, cy: SIZE / 2, r: SIZE / 2 - 1, rot, tilt: 0.05, light: [Math.sin(ph), 0.15, -Math.cos(ph)], pitch: 2, ink: 1 });
};

/** Deja la luna lista de antemano. Armarla al abrir el caso frenaba la animación justo en el medio. */
export function warmMiniMoon() {
  if (cv) return;
  cv = document.createElement('canvas');
  moon = createMoon(cv, '/moon/moon-1k.avif', () => draw(0), false);
  moon?.resize(SIZE, SIZE, DPR);
}

/** Pone la luna en `slot`. `phase()` devuelve 0 (nueva) a 1 (llena). Devuelve la función para pararla. */
export function startMiniMoon(slot: HTMLElement, phase: () => number): () => void {
  warmMiniMoon();
  if (!moon || !cv) return () => {};
  slot.appendChild(cv);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, last = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < 30) return;
    if (!still) rot += (last ? Math.min(60, now - last) : 16) * 0.0002;
    last = now;
    draw(phase());
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
