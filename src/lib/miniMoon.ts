// Mini luna dotwork para la página de cada proyecto: los mismos puntos y cráteres
// que el hero, en chiquito. La luz recorre la esfera según el progreso de lectura
// (luna nueva al entrar, llena al terminar). Solo se dibuja mientras está abierta.

const TAU = Math.PI * 2;

type Pt = { x: number; y: number; z: number; a: number };

function makeMoon(n: number, seed: number): Pt[] {
  let s = seed;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const craters: number[][] = [];
  for (let i = 0; i < 110; i++) {
    const u = r() * 2 - 1, t = r() * 7, q = Math.sqrt(1 - u * u);
    craters.push([q * Math.cos(t), u, q * Math.sin(t), 0.05 + r() ** 3 * 0.32]);
  }
  const maria = [[0.35, -0.45, 0.82, 0.42], [-0.2, -0.3, 0.93, 0.36], [0.15, 0.1, 0.98, 0.3], [0.55, 0.2, 0.81, 0.28], [-0.45, 0.25, 0.85, 0.33]];
  const P: Pt[] = [];
  let g = 0;
  while (P.length < n && g++ < n * 20) {
    const y = r() * 2 - 1, rr = Math.sqrt(1 - y * y), t = r() * TAU, x = Math.cos(t) * rr, z = Math.sin(t) * rr;
    let a = 0.8;
    for (const [mx, my, mz, mr] of maria) { const d = Math.acos(clamp(x * mx + y * my + z * mz, -1, 1)); if (d < mr) a -= 0.32 * (1 - (d / mr) ** 2); }
    for (const [cx, cy, cz, R] of craters) {
      const d = Math.acos(clamp(x * cx + y * cy + z * cz, -1, 1)) / R;
      if (d < 0.85) a -= 0.45 * (1 - d / 0.85) ** 0.5;
      else if (d < 1.12) a += 0.45 * (1 - Math.abs(d - 0.98) / 0.14);
    }
    a = clamp(a, 0.05, 1.2);
    if (r() > (a / 1.2) ** 1.4) continue;
    P.push({ x, y, z, a: clamp(a + (r() - 0.5) * 0.1, 0.15, 1.15) });
  }
  return P;
}

/** Arranca la mini luna en `cv`. `phase()` devuelve 0 (nueva) a 1 (llena). Devuelve la función para pararla. */
export function startMiniMoon(cv: HTMLCanvasElement, phase: () => number): () => void {
  const ctx = cv.getContext('2d');
  if (!ctx) return () => {};
  const P = makeMoon(900, 13);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tilt = 0.25, ct = Math.cos(tilt), st = Math.sin(tilt);
  let rot = 0, raf = 0, last = 0;
  const NB = 10;
  const B: number[][] = Array.from({ length: NB }, () => []);

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min(50, now - last) : 16; last = now;
    if (!reduce) rot += dt * 0.00025;
    const S = cv.width, half = S / 2, R = S * 0.47;
    const ph = Math.PI * Math.min(1, Math.max(0, phase()));
    const L = [Math.sin(ph), -0.12, -Math.cos(ph)], ll = Math.hypot(L[0], L[1], L[2]);
    const lx = L[0] / ll, ly = L[1] / ll, lz = L[2] / ll;
    const c = Math.cos(rot), s = Math.sin(rot);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = '#0a090e';
    ctx.beginPath(); ctx.arc(half, half, S * 0.48, 0, TAU); ctx.fill();
    for (const b of B) b.length = 0;
    for (const p of P) {
      const x1 = p.x * c - p.z * s, z1 = p.x * s + p.z * c, y2 = p.y * ct - z1 * st, z2 = p.y * st + z1 * ct;
      if (z2 <= 0) continue;
      let b = 0.12 * p.a + Math.max(0, x1 * lx + y2 * ly + z2 * lz) * 0.95 * p.a;
      b *= (0.55 + 0.45 * z2) * 1.9;
      if (b < 0.03) continue;
      B[Math.min(NB - 1, (Math.min(1, b) * NB) | 0)].push(half + x1 * R, half + y2 * R);
    }
    const d = Math.max(1.2, S / 90);
    ctx.fillStyle = '#EDEBE6';
    for (let k = 0; k < NB; k++) {
      const a = B[k]; if (!a.length) continue;
      ctx.globalAlpha = (k + 1) / NB;
      ctx.beginPath();
      for (let i = 0; i < a.length; i += 2) ctx.rect(a[i] - d / 2, a[i + 1] - d / 2, d, d);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(196,181,253,.25)'; ctx.lineWidth = Math.max(1, S / 140);
    ctx.beginPath(); ctx.arc(half, half, S * 0.48, 0, TAU); ctx.stroke();
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
