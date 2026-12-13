// Escena de fondo: curvas de nivel animadas + luna dotwork con corona de rayos.
// Un único canvas fijo detrás de toda la página. La luna es casi invisible;
// un glow violeta bajo el puntero revela su superficie y deja una estela que se apaga.

const BG = '#060607';
const INK = '#EDEBE6';
const ACCENT = '#A78BFA';

type Pointer = { x: number; y: number; active: boolean };

export function startScene(cv: HTMLCanvasElement): () => void {
  const ctx = cv.getContext('2d');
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

  // Puntos sobre el disco (con jitter), estrellas y rayos de la corona
  const pts: number[][] = [];
  const ST = 0.0125;
  for (let y = -1; y <= 1; y += ST) for (let x = -1; x <= 1; x += ST) {
    const nx = x + (rnd() - 0.5) * ST * 0.8, ny = y + (rnd() - 0.5) * ST * 0.8, q = nx * nx + ny * ny;
    if (q < 1) pts.push([nx, ny, Math.sqrt(1 - q), rnd()]);
  }
  const stars: number[][] = [];
  for (let i = 0; i < 140; i++) stars.push([rnd(), rnd(), rnd() * 6.28, rnd() < 0.1 ? 1.6 : 0.9]);
  const rays: number[][] = [];
  for (let i = 0; i < 2000; i++) rays.push([rnd() * 6.283, Math.pow(rnd(), 3) * 1.15 + 0.02, rnd() * 6.28, 0.4 + rnd() * 0.6]);

  // ── Estado de animación ──────────────────────────────────────────────────
  const CELL = 14, GS = 12, LV = 16, NB = 8;
  let RG = new Float32Array(0), RW = 0, RH = 0;
  let F = new Float32Array(0), GW = 0, GH = 0;
  let bump = 0, smx = 0, smy = 0, rot = 0, raf = 0, dead = false;
  const bucketsW: number[][] = [], bucketsV: number[][] = [];
  for (let k = 0; k < NB; k++) { bucketsW.push([]); bucketsV.push([]); }

  // Tabla de marching squares: pares de aristas (0 arriba, 1 der, 2 abajo, 3 izq)
  const SEG: Record<number, number[]> = {
    1: [3, 2], 2: [2, 1], 3: [3, 1], 4: [0, 1], 5: [3, 0, 2, 1], 6: [0, 2], 7: [3, 0],
    8: [3, 0], 9: [0, 2], 10: [0, 1, 3, 2], 11: [0, 1], 12: [3, 1], 13: [2, 1], 14: [3, 2],
  };

  const tick = (t: number) => {
    if (dead) return;
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    const T = reduce ? 0 : t;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth || window.innerWidth, H = cv.clientHeight || window.innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nGW = Math.ceil(W / GS) + 1, nGH = Math.ceil(H / GS) + 1;
    if (nGW !== GW || nGH !== GH) { GW = nGW; GH = nGH; F = new Float32Array(GW * GH); }
    const nRW = Math.ceil(W / CELL) + 1, nRH = Math.ceil(H / CELL) + 1;
    if (nRW !== RW || nRH !== RH) { RW = nRW; RH = nRH; RG = new Float32Array(RW * RH); }

    const sc = window.scrollY;
    const p = Math.min(1, sc / Math.max(1, H * 0.9)), rf = 1 - p;
    const hov = ptr.active;
    if (hov) { smx += (ptr.x - smx) * 0.25; smy += (ptr.y - smy) * 0.25; }

    const wide = W > 820;
    const R = Math.min(W, H) * (wide ? 0.33 : 0.34);
    const CX = wide ? W * 0.66 : W * 0.5;
    const CY = (wide ? H * 0.46 : H * 0.34) - p * H * 0.8;

    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);

    // Curvas de nivel (con parallax de scroll, ondas alrededor de la luna y relieve bajo el puntero)
    bump += ((hov && p < 0.5 ? 1 : 0) - bump) * 0.05;
    const tt = T / 11000, so = sc * 0.35;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = i * GS, y = j * GS, u = x / 300, v = (y + so) / 300;
      let f = Math.sin(u * 1.3 + tt) * Math.cos(v * 1.1 - tt * 0.7)
        + 0.5 * Math.sin(u * 2.7 - v * 1.9 + tt * 1.3)
        + 0.25 * Math.cos(u * 5.1 + v * 4.3 - tt);
      if (rf > 0.01) {
        const dx = x - CX, dy = y - CY, rr = Math.sqrt(dx * dx + dy * dy);
        f += 1.1 * rf * Math.cos(rr / 46) * Math.exp(-rr / 420);
      }
      if (bump > 0.01) { const mx = x - smx, my = y - smy; f += bump * 0.9 * Math.exp(-(mx * mx + my * my) / 12000); }
      F[j * GW + i] = f;
    }
    ctx.lineWidth = 1; ctx.strokeStyle = INK;
    const px = [0, 0, 0, 0], py = [0, 0, 0, 0];
    for (let L = 0; L < LV; L++) {
      const lv = -1.7 + L * 0.24;
      ctx.globalAlpha = (L % 5 === 0 ? 0.22 : 0.1) * (wide ? 1 : 0.7);
      ctx.beginPath();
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
        ctx.moveTo(px[s[0]], py[s[0]]); ctx.lineTo(px[s[1]], py[s[1]]);
        if (s.length > 2) { ctx.moveTo(px[s[2]], py[s[2]]); ctx.lineTo(px[s[3]], py[s[3]]); }
      }
      ctx.stroke();
    }

    // Degradado: en la parte baja de la página las curvas quedan más tenues detrás del texto
    const vg = ctx.createLinearGradient(0, 0, W * 0.6, 0);
    vg.addColorStop(0, `rgba(6,6,7,${0.55 * p})`); vg.addColorStop(1, 'rgba(6,6,7,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    if (rf > 0.02) {
      // Estrellas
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

    if (rf > 0.02) {
      rot += reduce ? 0 : 0.0015;

      // Contraluz violeta
      const gr = ctx.createRadialGradient(CX, CY, R * 0.9, CX, CY, R * 2.2);
      gr.addColorStop(0, 'rgba(167,139,250,0.2)'); gr.addColorStop(1, 'rgba(167,139,250,0)');
      ctx.globalAlpha = rf; ctx.fillStyle = gr; ctx.fillRect(CX - R * 2.3, CY - R * 2.3, R * 4.6, R * 4.6);

      // Corona de rayos
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath();
      const rr0 = T / 40000;
      for (const r of rays) {
        const a = r[0] + rr0, l = r[1] * R * (0.75 + 0.25 * Math.sin(T / 700 + r[2]));
        ctx.moveTo(CX + Math.cos(a) * (R - 2), CY + Math.sin(a) * (R - 2));
        ctx.lineTo(CX + Math.cos(a) * (R + l), CY + Math.sin(a) * (R + l));
      }
      ctx.globalAlpha = 0.2 * rf; ctx.stroke();
      ctx.globalAlpha = 0.35 * rf; ctx.beginPath(); ctx.arc(CX, CY, R + 0.5, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = rf; ctx.fillStyle = BG; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 6.283); ctx.fill();

      // Superficie dotwork: casi invisible salvo el borde, revelada por la estela
      for (let k = 0; k < NB; k++) { bucketsW[k].length = 0; bucketsV[k].length = 0; }
      const Lx = -0.45, Ly = -0.35, Lz = 0.82, ds = Math.max(1.2, R / 150);
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i], nx = q[0], ny = q[1], nz = q[2];
        const lon = Math.atan2(nx, nz) + rot, lat = Math.asin(ny);
        const u = ((lon / 6.283) % 1 + 1) % 1, v = lat / Math.PI + 0.5;
        const xi = Math.floor(u * MW) % MW, yi = Math.min(MH - 1, Math.floor(v * MH)), idx = yi * MW + xi;
        const gx = hm[yi * MW + (xi + 1) % MW] - hm[idx], gy = hm[Math.min(MH - 1, yi + 1) * MW + xi] - hm[idx];
        const b = Math.min(1, Math.max(0, nx * Lx + ny * Ly + nz * Lz + (gx * Lx + gy * Ly) * 1.6) * al[idx] * 1.15);
        if (!(b > q[3] * 0.95 + 0.04)) continue;
        const x = CX + nx * R, y = CY + ny * R;
        const cc = Math.floor(x / CELL), cr = Math.floor(y / CELL);
        const rv = cc >= 0 && cr >= 0 && cc < RW && cr < RH ? RG[cr * RW + cc] : 0;
        const rim = Math.pow(1 - nz, 5);
        let a = (0.035 + rim * 0.12 + 0.02 * Math.sin(T / 2400)) * b + rv * b * 1.1;
        a *= rf; if (a < 0.02) continue;
        const kb = Math.min(NB - 1, Math.floor(Math.min(1, a) * NB));
        (rv > 0.18 && rv < 0.75 ? bucketsV : bucketsW)[kb].push(x, y);
      }
      for (let k = 0; k < NB; k++) {
        ctx.globalAlpha = (k + 0.5) / NB;
        if (bucketsW[k].length) { ctx.fillStyle = INK; const B = bucketsW[k]; for (let i = 0; i < B.length; i += 2) ctx.fillRect(B[i] - ds / 2, B[i + 1] - ds / 2, ds, ds); }
        if (bucketsV[k].length) { ctx.fillStyle = ACCENT; const B = bucketsV[k]; for (let i = 0; i < B.length; i += 2) ctx.fillRect(B[i] - ds / 2, B[i + 1] - ds / 2, ds, ds); }
      }
    }

    // Glow violeta bajo el puntero
    if (hov && p < 0.6) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(smx, smy, 0, smx, smy, 130);
      g.addColorStop(0, 'rgba(167,139,250,0.22)'); g.addColorStop(1, 'rgba(167,139,250,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(smx - 130, smy - 130, 260, 260);
      ctx.globalCompositeOperation = 'source-over';
    }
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
