// Escena de fondo: curvas de nivel animadas + luna dotwork con corona de rayos.
// Un único canvas fijo detrás de toda la página. La luna es casi invisible;
// un glow violeta bajo el puntero revela su superficie y deja una estela que se apaga.
//
// Rendimiento: las curvas de nivel y la corona de rayos cambian despacio, así que se
// dibujan en canvases offscreen a ~30 fps y se copian en cada frame. La superficie de la
// luna usa trigonometría precalculada. Si el equipo no llega, baja la resolución sola.

const BG = '#060607';
const INK = '#EDEBE6';
const ACCENT = '#A78BFA';
const TAU = Math.PI * 2;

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

  const stars: number[][] = [];
  for (let i = 0; i < 140; i++) stars.push([rnd(), rnd(), rnd() * 6.28, rnd() < 0.1 ? 1.6 : 0.9]);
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
  const drawTopo = (W: number, H: number, dpr: number, T: number, so: number, CX: number, CY: number, rf: number, wide: boolean) => {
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

    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, W, TH);
    tctx.lineWidth = 1; tctx.strokeStyle = INK;
    const px = [0, 0, 0, 0], py = [0, 0, 0, 0];
    for (let L = 0; L < LV; L++) {
      const lv = -1.7 + L * 0.24;
      tctx.globalAlpha = (L % 5 === 0 ? 0.22 : 0.1) * (wide ? 1 : 0.7);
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
        tctx.moveTo(px[s[0]], py[s[0]]); tctx.lineTo(px[s[1]], py[s[1]]);
        if (s.length > 2) { tctx.moveTo(px[s[2]], py[s[2]]); tctx.lineTo(px[s[3]], py[s[3]]); }
      }
      tctx.stroke();
    }
    topoSo = so; topoValid = true;
  };

  /** Contraluz violeta + corona de rayos + borde + disco, centrados en una capa offscreen. */
  const drawCorona = (R: number, dpr: number, T: number) => {
    const half = Math.ceil(R * 2.3), size = half * 2;
    if (corona.width !== Math.round(size * dpr)) { corona.width = corona.height = Math.round(size * dpr); }
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cctx.clearRect(0, 0, size, size);
    const c = half;
    const gr = cctx.createRadialGradient(c, c, R * 0.9, c, c, R * 2.2);
    gr.addColorStop(0, 'rgba(167,139,250,0.2)'); gr.addColorStop(1, 'rgba(167,139,250,0)');
    cctx.globalAlpha = 1; cctx.fillStyle = gr; cctx.fillRect(0, 0, size, size);
    cctx.strokeStyle = INK; cctx.lineWidth = 1; cctx.beginPath();
    const rr0 = T / 40000, tp = T / 700;
    for (let i = 0; i < RAYS; i++) {
      const a = rA[i] + rr0, l = rL[i] * R * (0.75 + 0.25 * Math.sin(tp + rP[i]));
      const ca = Math.cos(a), sa = Math.sin(a);
      cctx.moveTo(c + ca * (R - 2), c + sa * (R - 2)); cctx.lineTo(c + ca * (R + l), c + sa * (R + l));
    }
    cctx.globalAlpha = 0.2; cctx.stroke();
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

  const tick = (t: number) => {
    if (dead) return;
    raf = requestAnimationFrame(tick);
    if (document.hidden) { lastT = 0; return; }
    // Con movimiento reducido la escena es estática: deja de dibujar cuando no pasa nada
    if (reduce) {
      const sc0 = window.scrollY + window.innerWidth * 1e6 + window.innerHeight * 1e-3;
      idle = ptr.active || sc0 !== lastSc ? 0 : idle + 1;
      lastSc = sc0;
      if (idle > 200) { lastT = 0; return; }
    }
    if (perf) { frames++; lastMark = performance.now(); }

    // Si el equipo no sostiene ~40 fps, baja la resolución del canvas (1.5 → 1)
    if (lastT && dprCap > 1) {
      slowFrames = t - lastT > 25 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 45) { dprCap = 1; slowFrames = 0; topoValid = coronaValid = false; }
    }
    lastT = t;
    frame++;

    const T = reduce ? 0 : t;
    const dpr = Math.min(dprCap, window.devicePixelRatio || 1);
    const W = cv.clientWidth || window.innerWidth, H = cv.clientHeight || window.innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      topoValid = coronaValid = false;
    }
    const nRW = Math.ceil(W / CELL) + 1, nRH = Math.ceil(H / CELL) + 1;
    if (nRW !== RW || nRH !== RH) { RW = nRW; RH = nRH; RG = new Float32Array(RW * RH); }

    const sc = window.scrollY;
    const p = Math.min(1, sc / Math.max(1, H * 0.9)), rf = 1 - p;
    const hov = ptr.active;
    if (hov) { smx += (ptr.x - smx) * 0.25; smy += (ptr.y - smy) * 0.25; }
    bump += ((hov && p < 0.5 ? 1 : 0) - bump) * 0.05;

    const wide = W > 820;
    const R = Math.min(W, H) * (wide ? 0.33 : 0.34);
    const CX = wide ? W * 0.66 : W * 0.5;
    const CY = (wide ? H * 0.46 : H * 0.34) - p * H * 0.8;
    const so = sc * 0.35;
    mark('setup');

    // Curvas de nivel: se recalculan cada 2 frames; entre medio se compensa el scroll desplazando la imagen
    if (!topoValid || frame % 2 === 0 || Math.abs(so - topoSo) > MARGIN * 0.8) drawTopo(W, H, dpr, T, so, CX, CY, rf, wide);
    mark('topo');

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(topo, 0, Math.round((-MARGIN - (so - topoSo)) * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Degradado: en la parte baja de la página las curvas quedan más tenues detrás del texto
    if (p > 0.01) {
      const vg = ctx.createLinearGradient(0, 0, W * 0.6, 0);
      vg.addColorStop(0, `rgba(6,6,7,${0.55 * p})`); vg.addColorStop(1, 'rgba(6,6,7,0)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W * 0.6, H);
    }
    mark('blit');

    if (rf > 0.02) {
      ctx.fillStyle = INK;
      for (const s of stars) {
        ctx.globalAlpha = (0.1 + 0.3 * (0.5 + 0.5 * Math.sin(T / 1400 + s[2]))) * rf;
        ctx.fillRect(s[0] * W, ((s[1] * H - so * 0.5) % H + H) % H, s[3], s[3]);
      }
    }

    // Estela del glow: grilla que decae lentamente
    for (let i = 0; i < RG.length; i++) RG[i] *= 0.978;
    if (hov && p < 0.6) {
      const rr = 90;
      const c0 = Math.floor((smx - rr) / CELL), c1 = Math.ceil((smx + rr) / CELL);
      const r0 = Math.floor((smy - rr) / CELL), r1 = Math.ceil((smy + rr) / CELL);
      for (let r = Math.max(0, r0); r <= Math.min(RH - 1, r1); r++) for (let c = Math.max(0, c0); c <= Math.min(RW - 1, c1); c++) {
        const d = Math.hypot(c * CELL - smx, r * CELL - smy) / rr;
        if (d < 1) RG[r * RW + c] = Math.min(1, RG[r * RW + c] + (1 - d) * (1 - d) * 0.3);
      }
    }
    mark('stars+trail');

    if (rf > 0.02) {
      rot += reduce ? 0 : 0.0015;

      // Corona (capa offscreen, se redibuja cada 2 frames)
      const half = Math.ceil(R * 2.3);
      if (!coronaValid || coronaR !== R || frame % 2 === 1) drawCorona(R, dpr, T);
      ctx.globalAlpha = rf;
      ctx.drawImage(corona, CX - half, CY - half, half * 2, half * 2);
      mark('corona');

      // Superficie dotwork: casi invisible salvo el borde, revelada por la estela
      for (let k = 0; k < NB; k++) { bucketsW[k].length = 0; bucketsV[k].length = 0; }
      const ds = Math.max(1.2, R / 150), rotU = rot / TAU, pulse = 0.02 * Math.sin(T / 2400);
      for (let i = 0; i < NP; i++) {
        let u = PU[i] + rotU; u -= Math.floor(u);
        const idx = PROW[i] + ((u * MW) | 0) % MW;
        const b0 = (PSH[i] + relief[idx]) * al[idx] * 1.15;
        const b = b0 < 0 ? 0 : b0 > 1 ? 1 : b0;
        if (!(b > PTHR[i])) continue;
        const x = CX + PX[i] * R, y = CY + PY[i] * R;
        const cc = (x / CELL) | 0, cr = (y / CELL) | 0;
        const rv = x >= 0 && y >= 0 && cc < RW && cr < RH ? RG[cr * RW + cc] : 0;
        // Creciente: el terminador usa el relieve para quedar irregular, como trazo de pincel
        const l0 = (PLIT[i] + relief[idx] * 0.6) / 0.22;
        const lit = l0 <= 0 ? 0 : l0 >= 1 ? 1 : l0 * l0 * (3 - 2 * l0);
        let a = (0.025 + 0.38 * lit + PRIM[i] * 0.12 * (0.3 + 0.7 * lit) + pulse) * b + rv * b * 1.1;
        a *= rf; if (a < 0.02) continue;
        const kb = Math.min(NB - 1, (Math.min(1, a) * NB) | 0);
        (rv > 0.18 && rv < 0.75 ? bucketsV : bucketsW)[kb].push(x - ds / 2, y - ds / 2);
      }
      mark('dots-calc');
      for (let k = 0; k < NB; k++) {
        ctx.globalAlpha = (k + 0.5) / NB;
        let B = bucketsW[k];
        if (B.length) { ctx.fillStyle = INK; ctx.beginPath(); for (let i = 0; i < B.length; i += 2) ctx.rect(B[i], B[i + 1], ds, ds); ctx.fill(); }
        B = bucketsV[k];
        if (B.length) { ctx.fillStyle = ACCENT; ctx.beginPath(); for (let i = 0; i < B.length; i += 2) ctx.rect(B[i], B[i + 1], ds, ds); ctx.fill(); }
      }

      // Brillo de borde del lado iluminado
      drawRim(R, dpr);
      const rh = rim.width / dpr / 2;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = rf * (0.85 + 0.15 * Math.sin(T / 2400));
      ctx.drawImage(rim, CX - rh, CY - rh, rh * 2, rh * 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    mark('dots-draw');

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
  };
}
