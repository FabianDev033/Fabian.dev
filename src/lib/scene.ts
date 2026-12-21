// Escena de fondo: curvas de nivel animadas + luna dotwork con corona de rayos.
// Un único canvas fijo detrás de toda la página. La luna es casi invisible;
// un glow violeta bajo el puntero revela su superficie y deja una estela que se apaga.
//
// Rendimiento: las curvas de nivel y la corona de rayos cambian despacio, así que se
// dibujan en canvases offscreen a ~30 fps y se copian en cada frame. La superficie de la
// luna usa trigonometría precalculada. Si el equipo no llega, baja la resolución sola.
// En celular ("lite") los puntos, los rayos y las curvas se escriben directo a píxeles (raster.ts) y cada
// capa tiene su propio ritmo (ver LITE): entre redibujos solo se copian
// las capas, así que el scroll sigue fluido, y sin interacción la escena entera baja de fps.

import { createRaster, pack, type Raster } from './raster';

const BG = '#060607';
const INK = '#EDEBE6';
const ACCENT = '#A78BFA';
const INK_PX = pack(0xed, 0xeb, 0xe6), ACCENT_PX = pack(0xa7, 0x8b, 0xfa);
const TAU = Math.PI * 2;

// Ritmos en celular, en ms entre redibujos (con ~3 ms de aire para que caigan en un múltiplo de 16,7)
const LITE = {
  hero: 30,    // escena quieta con la luna a la vista: ~30 fps
  below: 63,   // escena quieta en las secciones: ~15 fps
  topo: 47,    // curvas de nivel
  corona: 63,  // rayos
  moon: 30,    // puntos de la luna
};

type Pointer = { x: number; y: number; active: boolean };

export function startScene(cv: HTMLCanvasElement): () => void {
  const ctx = cv.getContext('2d', { alpha: false });
  if (!ctx) return () => {};

  const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = reduceMq.matches;
  const onReduce = () => { reduce = reduceMq.matches; };
  reduceMq.addEventListener('change', onReduce);

  // ── Puntero (mouse y touch) ──────────────────────────────────────────────
  const ptr: Pointer = { x: 0, y: 0, active: false };
  let touchTimer = 0;
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.active = true;
  };
  const onPointerOut = (e: PointerEvent) => { if (!e.relatedTarget) ptr.active = false; };
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0]; if (!t) return;
    ptr.x = t.clientX; ptr.y = t.clientY; ptr.active = true;
    window.clearTimeout(touchTimer);
  };
  const onTouchEnd = () => {
    window.clearTimeout(touchTimer);
    touchTimer = window.setTimeout(() => { ptr.active = false; }, 600);
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerout', onPointerOut);
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });

  // ── Efectos: asteroides, ripples, estrella fugaz y el agujero negro ─────
  type Ripple = { x: number; y: number; t: number; v: number; w: number; a: number };
  type Flash = { x: number; y: number; t: number; s: number };
  let rips: Ripple[] = [], flashes: Flash[] = [];
  let ast: { sx: number; sy: number; ix: number; iy: number; t0: number } | null = null;
  let nextAst = 0, shoot: { x: number; y: number; dx: number; dy: number; t0: number; len: number } | null = null, nextShoot = 0;
  let taps: number[] = [], bhT0 = -1, bhM = 0, swirl = 0;
  let moonX = -1e4, moonY = -1e4, moonR = 0, heroOn = true;
  const BH_IN = 1400, BH_HOLD = 3000, BH_OUT = 1300;
  const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const INTERACTIVE = 'a,button,input,textarea,select,label,summary,[role="button"]';
  const onMoon = (e: MouseEvent) =>
    heroOn && moonR > 0 && Math.hypot(e.clientX - moonX, e.clientY - moonY) < moonR * 1.02 &&
    !(e.target instanceof Element && e.target.closest(INTERACTIVE));
  const onClick = (e: MouseEvent) => {
    if (!onMoon(e) || bhT0 >= 0) return;
    const now = performance.now();
    if (!reduce) rips.push({ x: e.clientX, y: e.clientY, t: now, v: 0.14, w: moonR * 0.045, a: moonR * 0.018 });
    flashes.push({ x: e.clientX, y: e.clientY, t: now, s: 0.6 });
    taps = taps.filter((t) => now - t < 2600); taps.push(now);
    if (taps.length >= 5) { taps = []; bhT0 = now; ast = null; }
  };
  // Evita que los toques seguidos sobre la luna seleccionen texto
  const onDown = (e: MouseEvent) => { if (e.detail > 1 && onMoon(e)) e.preventDefault(); };
  window.addEventListener('click', onClick);
  window.addEventListener('mousedown', onDown);

  // ── Luna: mapa de altura y albedo con cráteres ───────────────────────────
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const MW = 360, MH = 180;
  const hm = new Float32Array(MW * MH);
  const al = new Float32Array(MW * MH).fill(1);
  const blob = (lon: number, lat: number, r: number, amt: number) => {
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      let dl = Math.abs(x - lon); if (dl > MW / 2) dl = MW - dl;
      const d = Math.hypot(dl * Math.cos((y - 90) * Math.PI / 180), y - lat);
      if (d < r) al[y * MW + x] -= amt * (1 - d / r) * (1 - d / r) * 2.2;
    }
  };
  for (let i = 0; i < 11; i++) blob(rnd() * MW, 45 + rnd() * 90, 20 + rnd() * 34, 0.2);
  for (let i = 0; i < 110; i++) {
    const cx = rnd() * MW, cy = 15 + rnd() * 150, r = Math.pow(rnd(), 2.2) * 16 + 1.5;
    for (let y = Math.max(0, Math.floor(cy - r * 1.4)); y < Math.min(MH, cy + r * 1.4); y++) {
      for (let dx = -Math.ceil(r * 1.4); dx <= r * 1.4; dx++) {
        const x = ((Math.floor(cx) + dx) % MW + MW) % MW, d = Math.hypot(dx, y - cy) / r;
        if (d < 1) { hm[y * MW + x] -= (1 - d * d) * 0.6; al[y * MW + x] -= 0.12 * (1 - d); }
        else if (d < 1.4) { hm[y * MW + x] += (1 - (d - 1) / 0.4) * 0.3; al[y * MW + x] += 0.1 * (1 - (d - 1) / 0.4); }
      }
    }
  }
  const tmp = new Float32Array(hm.length);
  for (let y = 1; y < MH - 1; y++) for (let x = 0; x < MW; x++) {
    let s = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += hm[(y + dy) * MW + (x + dx + MW) % MW];
    tmp[y * MW + x] = s / 9;
  }
  hm.set(tmp);

  // Luz de textura (casi frontal): define qué puntos existen y su tono, en toda la cara,
  // para que el glow del puntero revele también el lado oscuro.
  const Lx = 0.12, Ly = 0.08, Lz = 0.99;
  // Luz de la creciente: viene de atrás y desde abajo a la derecha, como el logo.
  // CZ controla el grosor: más negativo = creciente más fina.
  const CZ = -0.55, CXY = Math.sqrt(1 - CZ * CZ), CANG = 0.12; // luz casi horizontal: las puntas llegan arriba y abajo
  const Cx = CXY * Math.cos(CANG), Cy = CXY * Math.sin(CANG);
  const relief = new Float32Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x;
    const gx = hm[y * MW + (x + 1) % MW] - hm[i], gy = hm[Math.min(MH - 1, y + 1) * MW + x] - hm[i];
    relief[i] = (gx * 0.6 + gy * 0.45) * 1.6; // relieve de cráteres, sombreado desde abajo a la derecha
  }

  // Puntos sobre el disco (con jitter). Todo lo que no depende de la rotación se precalcula.
  const ST = 0.0125;
  const pX: number[] = [], pY: number[] = [], pU: number[] = [], pRow: number[] = [];
  const pShade: number[] = [], pRim: number[] = [], pThr: number[] = [], pLit: number[] = [];
  for (let y = -1; y <= 1; y += ST) for (let x = -1; x <= 1; x += ST) {
    const nx = x + (rnd() - 0.5) * ST * 0.8, ny = y + (rnd() - 0.5) * ST * 0.8, q = nx * nx + ny * ny;
    if (q >= 1) continue;
    const nz = Math.sqrt(1 - q), th = rnd();
    pX.push(nx); pY.push(ny);
    pU.push(Math.atan2(nx, nz) / TAU);
    const v = Math.asin(ny) / Math.PI + 0.5;
    pRow.push(Math.min(MH - 1, Math.floor(v * MH)) * MW);
    pShade.push(nx * Lx + ny * Ly + nz * Lz);
    pRim.push(Math.pow(1 - nz, 5));
    pThr.push(th * 0.95 + 0.04);
    pLit.push(nx * Cx + ny * Cy + nz * CZ);
  }
  const NP = pX.length;
  const PX = Float32Array.from(pX), PY = Float32Array.from(pY), PU = Float32Array.from(pU);
  const PROW = Int32Array.from(pRow), PSH = Float32Array.from(pShade), PRIM = Float32Array.from(pRim), PTHR = Float32Array.from(pThr), PLIT = Float32Array.from(pLit);

  // Datos de cada punto para el agujero negro (con su propio generador, así la luna no cambia)
  let seed2 = 131;
  const rnd2 = () => { seed2 = (seed2 * 16807) % 2147483647; return seed2 / 2147483647; };
  const PD = new Float32Array(NP), PJ = new Float32Array(NP), PR0 = new Float32Array(NP), PA0 = new Float32Array(NP);
  for (let i = 0; i < NP; i++) {
    PD[i] = rnd2(); PJ[i] = rnd2();
    PR0[i] = Math.hypot(PX[i], PY[i]);
    PA0[i] = Math.atan2(PY[i], PX[i] + Math.sqrt(Math.max(0, 1 - PR0[i] * PR0[i])) * 0.3);
  }

  const stars: number[][] = [];
  for (let i = 0; i < 140; i++) stars.push([rnd(), rnd(), rnd() * 6.28, rnd() < 0.1 ? 1.6 : 0.9]);
  // Estrellas extra con su propio generador (no cambian la luna): la cantidad final depende del tamaño de pantalla
  { let s3 = 977; const r3 = () => { s3 = (s3 * 16807) % 2147483647; return s3 / 2147483647; };
    for (let i = 0; i < 260; i++) stars.push([r3(), r3(), r3() * 6.28, r3() < 0.12 ? 1.7 : 1.3]); }
  const RAYS = 2000;
  const rA = new Float32Array(RAYS), rL = new Float32Array(RAYS), rP = new Float32Array(RAYS);
  for (let i = 0; i < RAYS; i++) { rA[i] = rnd() * 6.283; rL[i] = Math.pow(rnd(), 3) * 1.15 + 0.02; rP[i] = rnd() * 6.28; rnd(); }

  // Ondas alrededor de la luna: cos(r/46)·exp(-r/420) tabulado por píxel de distancia
  const RIP_MAX = 4096;
  const ripple = new Float32Array(RIP_MAX);
  for (let r = 0; r < RIP_MAX; r++) ripple[r] = 1.1 * Math.cos(r / 46) * Math.exp(-r / 420);

  // ── Capas offscreen ──────────────────────────────────────────────────────
  const topo = document.createElement('canvas');
  const tctx = topo.getContext('2d')!;
  const corona = document.createElement('canvas');
  const cctx = corona.getContext('2d')!;
  // Solo en celular: puntos y rayos ya dibujados
  const moon = document.createElement('canvas'), mctx = moon.getContext('2d')!;
  const rays = document.createElement('canvas'), yctx = rays.getContext('2d')!;
  let moonPx: Raster | null = null, raysPx: Raster | null = null, topoPx: Raster | null = null;
  const MARGIN = 80; // filas extra arriba y abajo para cubrir el desfase de scroll entre redibujos

  // ── Estado ───────────────────────────────────────────────────────────────
  const CELL = 14, GS = 12, LV = 16, NB = 8;
  let RG = new Float32Array(0), RW = 0, RH = 0;
  let F = new Float32Array(0), GW = 0, GH = 0;
  let colA = new Float32Array(0), colB = new Float32Array(0), colC = new Float32Array(0), colD = new Float32Array(0), colE = new Float32Array(0);
  let rowA = new Float32Array(0), rowB = new Float32Array(0), rowC = new Float32Array(0), rowD = new Float32Array(0), rowE = new Float32Array(0);
  let bump = 0, smx = 0, smy = 0, rot = 0, raf = 0, dead = false, frame = 0;
  let topoSo = 0, topoValid = false, coronaR = 0, coronaValid = false;
  let dprCap = 1.5, slowFrames = 0, lastT = 0, lastSc = -1, idle = 0;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  let lastDraw = 0, drewLast = false, lastY = -1, topoT = 0, coronaT = 0, moonT = 0;
  const bucketsW: number[][] = [], bucketsV: number[][] = [];
  for (let k = 0; k < NB; k++) { bucketsW.push([]); bucketsV.push([]); }

  // Marching squares: pares de aristas (0 arriba, 1 der, 2 abajo, 3 izq)
  const SEG: Record<number, number[]> = {
    1: [3, 2], 2: [2, 1], 3: [3, 1], 4: [0, 1], 5: [3, 0, 2, 1], 6: [0, 2], 7: [3, 0],
    8: [3, 0], 9: [0, 2], 10: [0, 1, 3, 2], 11: [0, 1], 12: [3, 1], 13: [2, 1], 14: [3, 2],
  };

  // Medición opcional: abrir el sitio con ?perf y mirar window.__scene()
  const q = new URLSearchParams(location.search);
  const perf = q.has('perf');
  const acc: Record<string, number> = {}; let frames = 0, lastMark = 0;
  const mark = (name: string) => {
    if (!perf) return;
    const n = performance.now(); acc[name] = (acc[name] || 0) + n - lastMark; lastMark = n;
  };
  if (perf) (window as unknown as { __scene: () => Record<string, string> }).__scene = () => {
    const o: Record<string, string> = { frames: String(frames), dpr: String(dprCap) };
    for (const k in acc) o[k] = (acc[k] / Math.max(1, frames)).toFixed(2) + 'ms';
    return o;
  };

  /** Curvas de nivel en la capa offscreen (incluye MARGIN px arriba y abajo). */
  const drawTopo = (W: number, H: number, dpr: number, T: number, so: number, CX: number, CY: number, rf: number, wide: boolean, lite: boolean) => {
    const TH = H + MARGIN * 2;
    if (topo.width !== Math.round(W * dpr) || topo.height !== Math.round(TH * dpr)) {
      topo.width = Math.round(W * dpr); topo.height = Math.round(TH * dpr);
    }
    const nGW = Math.ceil(W / GS) + 1, nGH = Math.ceil(TH / GS) + 1;
    if (nGW !== GW || nGH !== GH) {
      GW = nGW; GH = nGH; F = new Float32Array(GW * GH);
      colA = new Float32Array(GW); colB = new Float32Array(GW); colC = new Float32Array(GW); colD = new Float32Array(GW); colE = new Float32Array(GW);
      rowA = new Float32Array(GH); rowB = new Float32Array(GH); rowC = new Float32Array(GH); rowD = new Float32Array(GH); rowE = new Float32Array(GH);
    }
    // f = sin(1.3u+tt)·cos(1.1v-.7tt) + .5·sin(2.7u+1.3tt - 1.9v) + .25·cos(5.1u-tt + 4.3v)
    // Los dos últimos términos se separan en factores por columna y por fila (sin trig por celda).
    const tt = T / 11000;
    for (let i = 0; i < GW; i++) {
      const u = i * GS / 300;
      colA[i] = Math.sin(u * 1.3 + tt);
      const a = u * 2.7 + tt * 1.3; colB[i] = Math.sin(a); colC[i] = Math.cos(a);
      const c = u * 5.1 - tt; colD[i] = Math.cos(c); colE[i] = Math.sin(c);
    }
    for (let j = 0; j < GH; j++) {
      const v = (j * GS - MARGIN + so) / 300;
      rowA[j] = Math.cos(v * 1.1 - tt * 0.7);
      const b = v * 1.9; rowB[j] = Math.cos(b); rowC[j] = Math.sin(b);
      const d = v * 4.3; rowD[j] = Math.cos(d); rowE[j] = Math.sin(d);
    }
    const withRipple = rf > 0.01;
    for (let j = 0; j < GH; j++) {
      const y = j * GS - MARGIN, dy = y - CY, dy2 = dy * dy, o = j * GW;
      const ra = rowA[j], rb = rowB[j], rc = rowC[j], rd = rowD[j], re = rowE[j];
      for (let i = 0; i < GW; i++) {
        let f = colA[i] * ra + 0.5 * (colB[i] * rb - colC[i] * rc) + 0.25 * (colD[i] * rd - colE[i] * re);
        if (withRipple) {
          const dx = i * GS - CX, rr = Math.sqrt(dx * dx + dy2) | 0;
          if (rr < RIP_MAX) f += rf * ripple[rr];
        }
        F[o + i] = f;
      }
    }
    // Relieve bajo el puntero, solo en la zona donde tiene efecto
    if (bump > 0.01) {
      const RB = 300;
      const i0 = Math.max(0, Math.floor((smx - RB) / GS)), i1 = Math.min(GW - 1, Math.ceil((smx + RB) / GS));
      const j0 = Math.max(0, Math.floor((smy + MARGIN - RB) / GS)), j1 = Math.min(GH - 1, Math.ceil((smy + MARGIN + RB) / GS));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const mx = i * GS - smx, my = j * GS - MARGIN - smy;
        F[j * GW + i] += bump * 0.9 * Math.exp(-(mx * mx + my * my) / 12000);
      }
    }

    if (lite && (topoPx?.w !== topo.width || topoPx.h !== topo.height)) topoPx = createRaster(topo.width, topo.height);
    const raster = lite ? topoPx : null;
    if (raster) raster.clear();
    else { tctx.setTransform(dpr, 0, 0, dpr, 0, 0); tctx.clearRect(0, 0, W, TH); }
    tctx.lineWidth = 1; tctx.strokeStyle = INK;
    const px = [0, 0, 0, 0], py = [0, 0, 0, 0];
    for (let L = 0; L < LV; L++) {
      const lv = -1.7 + L * 0.24;
      const alpha = (L % 5 === 0 ? 0.22 : 0.1) * (wide ? 1 : 0.9);
      tctx.globalAlpha = alpha;
      tctx.beginPath();
      for (let j = 0; j < GH - 1; j++) for (let i = 0; i < GW - 1; i++) {
        const a = F[j * GW + i] - lv, b = F[j * GW + i + 1] - lv, c = F[(j + 1) * GW + i + 1] - lv, d = F[(j + 1) * GW + i] - lv;
        const k = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
        if (k === 0 || k === 15) continue;
        const x = i * GS, y = j * GS;
        px[0] = x + GS * a / (a - b); py[0] = y;
        px[1] = x + GS; py[1] = y + GS * b / (b - c);
        px[2] = x + GS * d / (d - c); py[2] = y + GS;
        px[3] = x; py[3] = y + GS * a / (a - d);
        const s = SEG[k];
        if (raster) {
          for (let e = 0; e < s.length; e += 2) raster.line(px[s[e]] * dpr, py[s[e]] * dpr, px[s[e + 1]] * dpr, py[s[e + 1]] * dpr, dpr, INK_PX, alpha, false);
          continue;
        }
        tctx.moveTo(px[s[0]], py[s[0]]); tctx.lineTo(px[s[1]], py[s[1]]);
        if (s.length > 2) { tctx.moveTo(px[s[2]], py[s[2]]); tctx.lineTo(px[s[3]], py[s[3]]); }
      }
      if (!raster) tctx.stroke();
    }
    raster?.put(tctx);
    topoSo = so; topoValid = true;
  };

  const eachRay = (R: number, T: number, draw: (ca: number, sa: number, l: number) => void) => {
    const rr0 = T / 40000, tp = T / 700;
    for (let i = 0; i < RAYS; i++) {
      const a = rA[i] + rr0;
      draw(Math.cos(a), Math.sin(a), rL[i] * R * (0.75 + 0.25 * Math.sin(tp + rP[i])));
    }
  };

  /** Rayos en su propia capa (celular): el resto de la corona queda fijo y no se redibuja. */
  const drawRays = (R: number, dpr: number, T: number) => {
    const size = Math.round(Math.ceil(R * 2.3) * 2 * dpr), c = size / 2;
    if (raysPx?.w !== size) { raysPx = createRaster(size); rays.width = rays.height = size; }
    const px = raysPx;
    px.clear();
    eachRay(R, T, (ca, sa, l) => {
      const r0 = R * dpr, r1 = (R + l) * dpr;
      px.line(c + ca * r0, c + sa * r0, c + ca * r1, c + sa * r1, dpr, INK_PX, 0.2, true);
    });
    px.put(yctx);
  };

  /** Contraluz violeta + corona de rayos + borde + disco, centrados en una capa offscreen. */
  const drawCorona = (R: number, dpr: number, T: number, lite: boolean) => {
    const half = Math.ceil(R * 2.3), size = half * 2;
    if (corona.width !== Math.round(size * dpr)) { corona.width = corona.height = Math.round(size * dpr); }
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cctx.clearRect(0, 0, size, size);
    const c = half;
    const gr = cctx.createRadialGradient(c, c, R * 0.9, c, c, R * 2.2);
    gr.addColorStop(0, 'rgba(167,139,250,0.2)'); gr.addColorStop(1, 'rgba(167,139,250,0)');
    cctx.globalAlpha = 1; cctx.fillStyle = gr; cctx.fillRect(0, 0, size, size);
    cctx.strokeStyle = INK; cctx.lineWidth = 1;
    if (!lite) {
      cctx.beginPath();
      eachRay(R, T, (ca, sa, l) => { cctx.moveTo(c + ca * (R - 2), c + sa * (R - 2)); cctx.lineTo(c + ca * (R + l), c + sa * (R + l)); });
      cctx.globalAlpha = 0.2; cctx.stroke();
    }
    cctx.globalAlpha = 0.16; cctx.beginPath(); cctx.arc(c, c, R + 0.5, 0, TAU); cctx.stroke();
    cctx.globalAlpha = 1; cctx.fillStyle = BG; cctx.beginPath(); cctx.arc(c, c, R, 0, TAU); cctx.fill();
    coronaR = R; coronaValid = true;
    return half;
  };

  /** Brillo de borde del lado iluminado (estático: solo cambia con el tamaño). */
  const rim = document.createElement('canvas');
  const rctx = rim.getContext('2d')!;
  let rimKey = '';
  const drawRim = (R: number, dpr: number) => {
    const key = R.toFixed(1) + '@' + dpr;
    if (key === rimKey) return;
    rimKey = key;
    const half = Math.ceil(R * 1.4), size = half * 2;
    rim.width = rim.height = Math.round(size * dpr);
    rctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rctx.clearRect(0, 0, size, size);
    rctx.lineCap = 'round';
    rctx.strokeStyle = 'rgba(236,232,255,1)';
    rctx.shadowColor = 'rgba(200,185,255,1)';
    // Arcos superpuestos cada vez más cortos: el centro del lado iluminado brilla más y las puntas se afinan
    for (let k = 0; k < 7; k++) {
      const span = 1.62 * (1 - k / 10);
      rctx.globalAlpha = 0.09 + k * 0.02;
      rctx.lineWidth = 1.2 + k * 0.45;
      rctx.shadowBlur = Math.max(8, R * 0.09) * (1 - k / 10);
      rctx.beginPath(); rctx.arc(half, half, R - 0.5, CANG - span, CANG + span); rctx.stroke();
    }
  };

  /** Superficie dotwork: casi invisible salvo el borde, revelada por la estela del puntero.
   *  Deja los puntos agrupados por opacidad en bucketsW / bucketsV y devuelve su tamaño. */
  const calcDots = (t: number, T: number, CX: number, CY: number, R: number, m: number, rf: number): number => {
    for (let k = 0; k < NB; k++) { bucketsW[k].length = 0; bucketsV[k].length = 0; }
    const ds = Math.max(1.2, R / 150), rotU = rot / TAU, pulse = 0.02 * Math.sin(T / 2400);
    for (let i = 0; i < NP; i++) {
      let u = PU[i] + rotU; u -= Math.floor(u);
      const idx = PROW[i] + ((u * MW) | 0) % MW;
      const b0 = (PSH[i] + relief[idx]) * al[idx] * 1.15;
      const b = b0 < 0 ? 0 : b0 > 1 ? 1 : b0;
      const on = b > PTHR[i];
      if (!on && m === 0) continue;
      let x = CX + PX[i] * R, y = CY + PY[i] * R, a = 0, violet = false;
      if (on) {
        const cc = (x / CELL) | 0, cr = (y / CELL) | 0;
        const rv = x >= 0 && y >= 0 && cc < RW && cr < RH ? RG[cr * RW + cc] : 0;
        // Creciente: el terminador usa el relieve para quedar irregular, como trazo de pincel
        const l0 = (PLIT[i] + relief[idx] * 0.6) / 0.22;
        const lit = l0 <= 0 ? 0 : l0 >= 1 ? 1 : l0 * l0 * (3 - 2 * l0);
        // La estela del puntero revela los puntos en violeta (el centro ya no queda blanco fuerte)
        a = (0.025 + 0.38 * lit + PRIM[i] * 0.12 * (0.3 + 0.7 * lit) + pulse) * b + rv * b * 0.85;
        violet = rv > 0.18;
        // Ripples (asteroides y toques): empujan los puntos hacia afuera y los encienden un poco
        for (let r = 0; r < rips.length; r++) {
          const q = rips[r], age = t - q.t, dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy) || 1, f = d - age * q.v;
          const w = Math.exp(-(f * f) / (2 * q.w * q.w)) * (1 - age / 1000);
          if (w > 0.01) { x += (dx / d) * q.a * w; y += (dy / d) * q.a * w; a += w * 0.35 * b; }
        }
      }
      if (m > 0) {
        const e = eio(clamp01(m * 1.35 - PD[i] * 0.35));
        if (e > 0) {
          // Disco de acreción inclinado + anillo de fotones alrededor del centro negro
          const lens = PJ[i] < 0.18, r0 = PR0[i];
          const rd = lens ? 0.31 + r0 * 0.05 : 0.36 + r0 * 0.95, ad = PA0[i] * 2 + swirl * (1.25 / rd), sn = Math.sin(ad);
          // La parte de atrás del disco queda tapada solo donde cae dentro del centro negro
          if (!lens && sn < 0 && e > 0.6) { const qx = Math.cos(ad) * rd, qy = sn * rd * 0.3; if (qx * qx + qy * qy < 0.3 * 0.3 * e * e) continue; }
          if (!lens && PJ[i] > 0.7) { a *= 1 - e; } // menos puntos en el disco para que respire
          else {
            const hot = clamp01(1.25 - (rd - 0.31) * 1.1) * (0.75 + 0.25 * Math.cos(ad));
            a += ((lens ? hot * 0.8 : hot * 0.7) - a) * e;
            if (e > 0.5) violet = lens || rd < 0.6;
          }
          x += (CX + Math.cos(ad) * rd * R - x) * e;
          y += (CY + sn * rd * R * (lens ? 0.96 : 0.3) - y) * e;
        }
      }
      a *= rf; if (a < 0.02) continue;
      const kb = Math.min(NB - 1, (Math.min(1, a) * NB) | 0);
      (violet ? bucketsV : bucketsW)[kb].push(x - ds / 2, y - ds / 2);
    }
    mark('dots-calc');
    return ds;
  };

  const tick = (t: number) => {
    if (dead) return;
    raf = requestAnimationFrame(tick);
    // Pausa con la pestaña oculta o con la página de un proyecto abierta encima
    if (document.hidden || document.documentElement.classList.contains('case-open')) { lastT = 0; return; }
    // Con movimiento reducido la escena es estática: deja de dibujar cuando no pasa nada
    if (reduce) {
      const sc0 = window.scrollY + window.innerWidth * 1e6 + window.innerHeight * 1e-3;
      idle = ptr.active || sc0 !== lastSc || bhT0 >= 0 || flashes.length ? 0 : idle + 1;
      lastSc = sc0;
      if (idle > 200) { lastT = 0; return; }
    }
    // Si el equipo no sostiene ~40 fps, baja la resolución del canvas (1.5 → 1)
    // (solo cuenta el cuadro que sigue a uno dibujado; los salteados siempre llegan a tiempo)
    if (lastT && drewLast && dprCap > 1) {
      slowFrames = t - lastT > 25 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 45) { dprCap = 1; slowFrames = 0; topoValid = coronaValid = false; }
    }
    lastT = t;

    const W = cv.clientWidth || window.innerWidth, H = cv.clientHeight || window.innerHeight;
    const wide = W > 820, lite = coarse || !wide;
    const sc = window.scrollY;
    const moving = sc !== lastY;
    const busy = moving || ptr.active || bhT0 >= 0 || !!ast || !!shoot || flashes.length > 0 || rips.length > 0;
    drewLast = !lite || busy || t - lastDraw >= (sc > H * 0.9 ? LITE.below : LITE.hero);
    if (!drewLast) return;
    lastY = sc;
    // Cuadros de 60 Hz que pasaron desde el último dibujo: las animaciones van igual a 15, 60 o 120 fps
    const k60 = lastDraw ? Math.min(4, (t - lastDraw) / 16.67) : 1;
    lastDraw = t;
    frame++;
    if (perf) { frames++; lastMark = performance.now(); }

    const T = reduce ? 0 : t;
    const dpr = Math.min(dprCap, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      topoValid = coronaValid = false;
    }
    const nRW = Math.ceil(W / CELL) + 1, nRH = Math.ceil(H / CELL) + 1;
    if (nRW !== RW || nRH !== RH) { RW = nRW; RH = nRH; RG = new Float32Array(RW * RH); }

    const p = Math.min(1, sc / Math.max(1, H * 0.9)), rf = 1 - p;
    const hov = ptr.active;
    if (hov) { const f = 1 - Math.pow(0.75, k60); smx += (ptr.x - smx) * f; smy += (ptr.y - smy) * f; }
    bump += ((hov && p < 0.5 ? 1 : 0) - bump) * (1 - Math.pow(0.95, k60));

    const R = Math.min(W, H) * (wide ? 0.33 : 0.34);
    const CX = wide ? W * 0.66 : W * 0.5;
    const CY = (wide ? H * 0.46 : H * 0.34) - p * H * 0.8;
    const so = sc * 0.35;
    moonX = CX; moonY = CY; moonR = R; heroOn = p < 0.3;

    // Agujero negro: m va de 0 a 1 (colapso), se mantiene 3 s y vuelve
    if (bhT0 >= 0) {
      const e = t - bhT0;
      if (reduce) bhM = e < BH_HOLD + 300 ? 1 : 0;
      else bhM = e < BH_IN ? e / BH_IN : e < BH_IN + BH_HOLD ? 1 : 1 - (e - BH_IN - BH_HOLD) / BH_OUT;
      if (e > (reduce ? BH_HOLD + 300 : BH_IN + BH_HOLD + BH_OUT)) { bhT0 = -1; bhM = 0; swirl = 0; }
    }
    const m = clamp01(bhM);
    if (!reduce) swirl += 0.035 * m * k60;

    // Asteroides: cada 9 a 16 s, solo con el hero a la vista
    if (!nextAst) nextAst = t + 1600;
    if (t > nextAst) {
      nextAst = t + 9000 + Math.random() * 7000;
      if (!reduce && !ast && m === 0 && heroOn) {
        const a = -Math.PI * (0.15 + Math.random() * 0.7), d = R * (1.9 + Math.random() * 0.7);
        const sx = Math.min(W - 20, Math.max(20, CX + Math.cos(a) * d * (Math.random() < 0.5 ? -1 : 1)));
        const sy = Math.min(H - 20, Math.max(20, CY + Math.sin(a) * d));
        const ia = Math.random() * TAU, ir = Math.sqrt(Math.random()) * R * 0.7;
        ast = { sx, sy, ix: CX + Math.cos(ia) * ir, iy: CY + Math.sin(ia) * ir, t0: t };
      }
    }
    // Estrella fugaz: muy de vez en cuando, en cualquier parte de la página
    if (!nextShoot) nextShoot = t + 10000 + Math.random() * 15000;
    if (t > nextShoot) {
      nextShoot = t + 22000 + Math.random() * 16000; // cada ~30 s (22 a 38 s)
      if (!reduce && !shoot) {
        const ang = 0.35 + Math.random() * 0.35, dir = Math.random() < 0.5 ? 1 : -1;
        shoot = { x: W * (0.15 + Math.random() * 0.7), y: H * (0.05 + Math.random() * 0.45), dx: Math.cos(ang) * dir, dy: Math.sin(ang), t0: t, len: 60 + Math.random() * 50 };
      }
    }
    rips = rips.filter((q) => t - q.t < 1000);
    mark('setup');

    // Curvas de nivel: se recalculan cada 2 frames; entre medio se compensa el scroll desplazando la imagen
    const topoDue = lite ? t - topoT >= (moving && p < 1 ? LITE.moon : LITE.topo) : frame % 2 === 0;
    if (!topoValid || topoDue || Math.abs(so - topoSo) > MARGIN * 0.8) { drawTopo(W, H, dpr, T, so, CX, CY, rf, wide, lite); topoT = t; }
    mark('topo');

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(topo, 0, Math.round((-MARGIN - (so - topoSo)) * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Degradado: en la parte baja de la página las curvas quedan más tenues detrás del texto.
    // En celular no hace falta: el texto ocupa todo el ancho y ya trae su propio halo oscuro (.page en styles.css)
    if (p > 0.01 && wide) {
      const vg = ctx.createLinearGradient(0, 0, W * 0.6, 0);
      vg.addColorStop(0, `rgba(6,6,7,${0.55 * p})`); vg.addColorStop(1, 'rgba(6,6,7,0)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W * 0.6, H);
    }
    mark('blit');

    {
      // Estrellas en toda la página (mismas del hero, siguen con parallax al scrollear).
      // Mínimo de 1.2 px: más chicas se pierden en pantallas con escalado.
      ctx.fillStyle = INK;
      const nStars = Math.min(stars.length, Math.round((W * H) / 9500));
      for (let si = 0; si < nStars; si++) {
        const s = stars[si];
        ctx.globalAlpha = 0.16 + 0.3 * (0.5 + 0.5 * Math.sin(T / 1400 + s[2]));
        const z = Math.max(1.2, s[3] * 0.9);
        ctx.fillRect(s[0] * W, ((s[1] * H - so * 0.5) % H + H) % H, z, z);
      }
    }

    // Estela del glow: grilla que decae lentamente
    const decay = Math.pow(0.978, k60);
    for (let i = 0; i < RG.length; i++) RG[i] *= decay;
    if (hov && p < 0.6) {
      const rr = 90;
      const c0 = Math.floor((smx - rr) / CELL), c1 = Math.ceil((smx + rr) / CELL);
      const r0 = Math.floor((smy - rr) / CELL), r1 = Math.ceil((smy + rr) / CELL);
      for (let r = Math.max(0, r0); r <= Math.min(RH - 1, r1); r++) for (let c = Math.max(0, c0); c <= Math.min(RW - 1, c1); c++) {
        const d = Math.hypot(c * CELL - smx, r * CELL - smy) / rr;
        if (d < 1) RG[r * RW + c] = Math.min(1, RG[r * RW + c] + (1 - d) * (1 - d) * 0.3);
      }
    }
    if (shoot) {
      const u = (t - shoot.t0) / 900;
      if (u >= 1) shoot = null;
      else {
        const k = Math.sin(u * Math.PI), hx = shoot.x + shoot.dx * u * shoot.len * 2.2, hy = shoot.y + shoot.dy * u * shoot.len * 2.2;
        const g = ctx.createLinearGradient(hx - shoot.dx * shoot.len, hy - shoot.dy * shoot.len, hx, hy);
        g.addColorStop(0, 'rgba(237,235,230,0)'); g.addColorStop(1, 'rgba(237,235,230,1)');
        ctx.globalAlpha = 0.35 * k; ctx.strokeStyle = g; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(hx - shoot.dx * shoot.len, hy - shoot.dy * shoot.len); ctx.lineTo(hx, hy); ctx.stroke();
      }
    }
    mark('stars+trail');

    if (rf > 0.02) {
      // Gira cada vez más rápido a medida que colapsa
      rot += reduce ? 0 : (0.0015 + m * 0.07) * k60;

      // Corona (capa offscreen, se redibuja cada 2 frames)
      const half = Math.ceil(R * 2.3);
      const coronaStale = !coronaValid || coronaR !== R;
      if (coronaStale || (!lite && frame % 2 === 1)) drawCorona(R, dpr, T, lite);
      if (lite && (coronaStale || t - coronaT >= LITE.corona)) { drawRays(R, dpr, T); coronaT = t; }
      // Durante el agujero negro la corona y el contraluz de la luna se apagan del todo
      const fadeM = eio(clamp01(m * 1.4));
      if (fadeM < 1) {
        ctx.globalAlpha = rf * (1 - fadeM);
        if (lite) {
          // Alineadas al píxel: se copian tal cual, sin suavizado de más
          const x = Math.round((CX - half) * dpr), y = Math.round((CY - half) * dpr);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(corona, x, y); ctx.drawImage(rays, x, y);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        } else ctx.drawImage(corona, CX - half, CY - half, half * 2, half * 2);
      }
      if (m > 0) {
        const e = eio(clamp01(m * 1.2 - 0.15));
        // Halo violeta chico alrededor del agujero (reemplaza al contraluz de la luna)
        ctx.globalCompositeOperation = 'lighter';
        const hg = ctx.createRadialGradient(CX, CY, R * 0.28, CX, CY, R * 1.1);
        hg.addColorStop(0, 'rgba(167,139,250,0.22)'); hg.addColorStop(1, 'rgba(167,139,250,0)');
        ctx.globalAlpha = rf * e; ctx.fillStyle = hg; ctx.fillRect(CX - R * 1.1, CY - R * 1.1, R * 2.2, R * 2.2);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(CX, CY, R * 0.3 * e, 0, TAU); ctx.fill();
      }
      mark('corona');

      if (lite) {
        // Celular: los puntos se dibujan en su capa a ~30 fps y en cada cuadro solo se copia
        const mh = Math.ceil(R * 1.5), size = Math.round(mh * 2 * dpr);
        const stale = moonPx?.w !== size;
        if (stale) { moonPx = createRaster(size); moon.width = moon.height = size; }
        if (m > 0 || stale || t - moonT >= LITE.moon) {
          const px = moonPx!, ds = calcDots(t, T, CX, CY, R, m, 1), ox = mh - CX, oy = mh - CY;
          px.clear();
          for (let k = 0; k < NB; k++) {
            const alpha = (k + 0.5) / NB, BW = bucketsW[k], BV = bucketsV[k];
            for (let i = 0; i < BW.length; i += 2) px.dot((BW[i] + ox) * dpr, (BW[i + 1] + oy) * dpr, ds * dpr, INK_PX, alpha);
            for (let i = 0; i < BV.length; i += 2) px.dot((BV[i] + ox) * dpr, (BV[i + 1] + oy) * dpr, ds * dpr, ACCENT_PX, alpha);
          }
          px.put(mctx);
          moonT = t;
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = rf;
        ctx.drawImage(moon, Math.round((CX - mh) * dpr), Math.round((CY - mh) * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else {
        const ds = calcDots(t, T, CX, CY, R, m, rf);
        for (let k = 0; k < NB; k++) {
          ctx.globalAlpha = (k + 0.5) / NB;
          let B = bucketsW[k];
          if (B.length) { ctx.fillStyle = INK; ctx.beginPath(); for (let i = 0; i < B.length; i += 2) ctx.rect(B[i], B[i + 1], ds, ds); ctx.fill(); }
          B = bucketsV[k];
          if (B.length) { ctx.fillStyle = ACCENT; ctx.beginPath(); for (let i = 0; i < B.length; i += 2) ctx.rect(B[i], B[i + 1], ds, ds); ctx.fill(); }
        }
      }

      // Brillo de borde del lado iluminado
      drawRim(R, dpr);
      const rh = rim.width / dpr / 2;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = rf * (0.85 + 0.15 * Math.sin(T / 2400)) * (1 - m);
      ctx.drawImage(rim, CX - rh, CY - rh, rh * 2, rh * 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    mark('dots-draw');

    // Asteroide: destello mínimo en el fondo, acelera y pega en la luna
    if (ast) {
      const e = t - ast.t0;
      if (!heroOn || m > 0) ast = null;
      else if (e < 380) {
        const k = Math.sin((e / 380) * Math.PI), z = 6 * k;
        ctx.globalAlpha = k; ctx.strokeStyle = 'rgb(230,224,255)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ast.sx - z, ast.sy); ctx.lineTo(ast.sx + z, ast.sy); ctx.moveTo(ast.sx, ast.sy - z); ctx.lineTo(ast.sx, ast.sy + z); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(ast.sx - 1, ast.sy - 1, 2, 2);
      } else {
        const u = Math.min(1, (e - 380) / 720), k = u * u * u, sp = 3 * u * u;
        const X = ast.sx + (ast.ix - ast.sx) * k, Y = ast.sy + (ast.iy - ast.sy) * k;
        const dx = ast.ix - ast.sx, dy = ast.iy - ast.sy, l = Math.hypot(dx, dy) || 1, len = 4 + sp * Math.min(70, l * 0.25);
        const g = ctx.createLinearGradient(X - (dx / l) * len, Y - (dy / l) * len, X, Y);
        g.addColorStop(0, 'rgba(167,139,250,0)'); g.addColorStop(1, 'rgba(240,236,255,0.95)');
        ctx.globalAlpha = rf; ctx.strokeStyle = g; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(X - (dx / l) * len, Y - (dy / l) * len); ctx.lineTo(X, Y); ctx.stroke();
        if (u >= 1) {
          rips.push({ x: ast.ix, y: ast.iy, t, v: 0.16, w: R * 0.05, a: R * 0.022 });
          flashes.push({ x: ast.ix, y: ast.iy, t, s: 1 });
          ast = null;
        }
      }
    }
    flashes = flashes.filter((f) => t - f.t < 260);
    for (const f of flashes) {
      const k = 1 - (t - f.t) / 260;
      ctx.globalAlpha = k * 0.7 * f.s; ctx.fillStyle = 'rgb(230,222,255)';
      ctx.beginPath(); ctx.arc(f.x, f.y, 2 + 4 * (1 - k), 0, TAU); ctx.fill();
    }

    // Glow violeta bajo el puntero
    if (hov && p < 0.6) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(smx, smy, 0, smx, smy, 130);
      g.addColorStop(0, 'rgba(167,139,250,0.22)'); g.addColorStop(1, 'rgba(167,139,250,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(smx - 130, smy - 130, 260, 260);
      ctx.globalCompositeOperation = 'source-over';
    }
    mark('glow');
  };
  raf = requestAnimationFrame(tick);

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    window.clearTimeout(touchTimer);
    reduceMq.removeEventListener('change', onReduce);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerout', onPointerOut);
    window.removeEventListener('touchstart', onTouch);
    window.removeEventListener('touchmove', onTouch);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('click', onClick);
    window.removeEventListener('mousedown', onDown);
  };
}
