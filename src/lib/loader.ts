// Cierre del loader: la luna termina de llenarse, crece hasta el lugar de la del inicio y se funde con ella.
import { heroMoon } from './scene';

const MIN = 900;        // lo mínimo en pantalla, para que se llegue a ver una fase
const WAIT = 1800;      // cuánto se espera, como mucho, a la luna del inicio
const EASE = 'cubic-bezier(.6,0,.2,1)';

const until = (ms: number) => new Promise<void>((r) => setTimeout(r, Math.max(0, ms - performance.now())));

/** `moonReady` avisa que la luna del inicio ya está dibujada. Devuelve la función para cancelar. */
export function closeLoader(moonReady: Promise<void>): () => void {
  const el = document.getElementById('loader');
  if (!el) return () => {};
  let alive = true;
  const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), until(2500)]);
  Promise.all([until(MIN), fonts, Promise.race([moonReady, until(WAIT)])]).then(async () => {
    if (!alive) return;
    el.style.pointerEvents = 'none';
    const moon = el.firstElementChild as HTMLElement, shadow = moon.querySelector('i')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const inHero = scrollY < 10 && !document.querySelector('.cs');
    const fade = (delay: number, duration: number) => el.animate([{ opacity: 1 }, { opacity: 0 }], { delay, duration, easing: 'ease-out', fill: 'both' });
    let last: Animation;
    if (still || !inHero) last = fade(0, 350);
    else {
      // La sombra sigue desde donde está y sale por el costado más cercano
      const from = getComputedStyle(shadow).transform, x = new DOMMatrix(from).m41;
      shadow.animate([{ transform: from }, { transform: `translateX(${x > 0 ? 106 : -106}%)` }], { duration: 520, easing: 'ease-in-out', fill: 'both' });
      const a = moon.getBoundingClientRect(), g = heroMoon(innerWidth, innerHeight);
      const to = `translate(${g.cx - (a.left + a.width / 2)}px, ${g.cy - (a.top + a.height / 2)}px) scale(${(g.r * 2) / a.width})`;
      moon.animate([{ transform: 'none' }, { transform: to }], { delay: 120, duration: 900, easing: EASE, fill: 'both' });
      last = fade(560, 520);
    }
    await last.finished.catch(() => undefined);
    el.remove();
  });
  return () => { alive = false; };
}
