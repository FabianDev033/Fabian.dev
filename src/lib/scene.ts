// Escena de fondo: la luna gigante del hero, las estrellas detrás de las secciones
// y el horizonte lunar del final. Un único canvas fijo; el dibujo está en moon.ts.
import { createMoon, toGround, type Vec3 } from './moon';

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const INTERACTIVE = 'a,button,input,textarea,select,label,summary,[role="button"]';
const SPIN = 0.045;                 // rad/s: una vuelta cada ~2 min 20 s
const PUSH = 1.5;                    // rad/s: entra girando, como recién empujada, y frena sola
const HINT_IN = 2400, HINT_OUT = 8000;   // en pantallas táctiles, cuánto se ve la pista de que se puede tocar
const BH_IN = 1700, BH_HOLD = 6500, BH_OUT = 1400;

/** Dónde va la luna del inicio, sin scroll. También lo usa el loader para llegar justo ahí. */
export function heroMoon(W: number, H: number) {
  const hero = document.getElementById('top'), heroH = hero ? hero.offsetTop + hero.offsetHeight : H, mobile = W <= 720;
  const r = mobile ? Math.min(W * 0.8, H * 0.37) : Math.max(W * 0.403, 400);
  return { cx: mobile ? W * 0.84 : W * 0.75, cy: mobile ? 70 + r : Math.min(H, heroH) * 0.52, r };
}

export function startScene(cv: HTMLCanvasElement, onReady?: () => void): () => void {
  const small = window.matchMedia('(max-width: 720px)').matches;
  const touch = window.matchMedia('(hover: none)').matches;
  let started = 0, timers: number[] = [];
  const moon = createMoon(cv, small ? '/moon/moon-2k.avif' : '/moon/moon-3k.avif', () => {
    if (!started) {
      started = performance.now();
      onReady?.();
      if (!still && window.scrollY < window.innerHeight) { vel = PUSH; rot -= PUSH * 0.7; }
      if (touch) timers = [HINT_IN, HINT_OUT].map((ms) => window.setTimeout(mark, ms));
    }
    kick();
  });
  if (!moon) { cv.classList.add('no-webgl'); onReady?.(); return () => {}; }

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = mq.matches;
  const onMq = () => { still = mq.matches; kick(); };
  mq.addEventListener('change', onMq);

  let raf = 0, last = 0, rot = 0.35, vel = 0, scale = 1, slow = 0, dirty = true, drawn = false;
  const geo = { x: 0, y: 0, r: 0 };          // luna en pantalla, para saber si la tocan
  const mouse = { x: 0, y: 0, a: 0, on: false };
  const glow = { x: 0, y: 0, set: false };
  // La pista: con mouse acompaña al cursor sobre la luna; en el celu aparece un rato. Se va apenas la usan.
  const hint = document.getElementById('moon-hint');
  let onMoon = false, used = false;
  const setOver = (v: boolean) => { if (v !== onMoon) { onMoon = v; document.documentElement.classList.toggle('moon-over', v); } };
  let bh0 = -1, keep = 0, taps: number[] = [];
  // Misiles: bajan siguiendo la curva de la luna, algunos asomando desde atrás, y alumbran donde caen.
  // Todo se mide en radios de la luna, así acompaña el scroll y el giro. Un toque tira uno ahí.
  type Missile = { n: Vec3; t: Vec3; arc: number; alt: number; t0: number; dur: number; size: number; last: boolean };
  let shots: Missile[] = [], hits: { at: Vec3; t0: number; size: number }[] = [], nextShot = 0;
  const fire = (u: number, v: number, t0: number, dur: number, size: number, last = false) => {
    if (shots.length >= 4) { if (last) shots.shift(); else return; }   // el quinto toque siempre entra: abre el agujero negro
    const n: Vec3 = [u, -v, Math.sqrt(Math.max(0, 1 - u * u - v * v))];
    // Dirección de llegada: desde arriba, un poco de costado, tangente a la esfera
    const a = Math.PI / 2 + (Math.random() - 0.5) * 1.5, dx = Math.cos(a), dy = Math.sin(a), k = dx * n[0] + dy * n[1];
    const t: Vec3 = [dx - k * n[0], dy - k * n[1], -k * n[2]], l = Math.hypot(...t) || 1;
    shots.push({ n, t: [t[0] / l, t[1] / l, t[2] / l], arc: 0.8 + Math.random() * 0.4, alt: (0.2 + Math.random() * 0.14) * Math.min(1, 520 / geo.r),   // en el horizonte vuelan bajo, lejos del texto
      t0, dur, size, last });
  };
  const along = (s: Missile, e: number): Vec3 => {
    const th = (1 - e) * s.arc, h = 1 + s.alt * Math.pow(1 - e, 1.4), c = Math.cos(th) * h, k = Math.sin(th) * h;
    return [s.n[0] * c + s.t[0] * k, s.n[1] * c + s.t[1] * k, s.n[2] * c + s.t[2] * k];
  };
  const hidden = (p: Vec3) => p[2] < 0 && Math.hypot(p[0], p[1]) < 1;
  let drag: { id: number; x0: number; y0: number; x: number; t: number; moved: boolean } | null = null;

  const over = (e: MouseEvent) => geo.r > 0 && Math.hypot(e.clientX - geo.x, e.clientY - geo.y) < geo.r
    && !(e.target instanceof Element && e.target.closest(INTERACTIVE + ',.cs,.lightbox'));

  const onMove = (e: PointerEvent) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
    setOver(e.pointerType === 'mouse' && over(e));
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t);
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) drag.moved = used = true;
      if (drag.moved) { const da = dx / geo.r; rot -= da; vel = clamp((-da / dt) * 1000, -4, 4); }
      drag.x = e.clientX; drag.t = e.timeStamp;
    }
    kick();
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || !over(e)) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: e.timeStamp, moved: false };
    document.documentElement.classList.add('moon-drag');
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType === 'touch') mouse.on = false;
    if (!drag || e.pointerId !== drag.id) return;
    const tap = !drag.moved && e.type === 'pointerup';
    if (e.timeStamp - drag.t > 90) vel = 0;
    drag = null;
    document.documentElement.classList.remove('moon-drag');
    if (!tap || bh0 >= 0) return;
    used = true;
    const now = performance.now();
    taps = taps.filter((t) => now - t < 2600); taps.push(now);
    const fifth = taps.length >= 5 && window.scrollY < window.innerHeight;   // solo en la luna del inicio
    if (fifth) taps = [];
    if (still) { if (fifth) bh0 = now; } else fire((e.clientX - geo.x) / geo.r, (e.clientY - geo.y) / geo.r, now, 520, fifth ? 0.5 : 0.3, fifth);
    kick();
  };
  const onOut = (e: PointerEvent) => { if (!e.relatedTarget) { mouse.on = false; setOver(false); kick(); } };
  const mark = () => { dirty = true; kick(); };
  const onResize = () => { drawn = false; mark(); };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  document.addEventListener('pointerout', onOut);
  window.addEventListener('scroll', mark, { passive: true });
  window.addEventListener('resize', onResize);

  const frame = (now: number) => {
    raf = 0;
    const page = document.documentElement.classList;
    const W = cv.clientWidth, H = cv.clientHeight, so = window.scrollY, mobile = W <= 720;
    const end = document.getElementById('horizon');

    // Geometría: arriba la luna del hero, abajo el horizonte
    let { cx, cy, r } = heroMoon(W, H);
    cy -= so;
    let light: [number, number, number] = [0.8, 0.35, 0.35], tilt = 0.05, inHero = true;
    if (cy + r < -20) {
      inHero = false;
      const top = end ? end.getBoundingClientRect().top : H * 2;
      r = Math.max(W * 0.8, 620); cx = W * 0.5; cy = top + r; light = [0.35, 0.93, 0.05]; tilt = 0.5;
      if (top > H + 20) r = 0;
    }

    const busy = shots.length > 0 || hits.length > 0 || drag || bh0 >= 0 || Math.abs(vel) > 0.02 || (mouse.on && inHero);
    const gap = busy ? (mobile ? 15 : 0) : mobile ? 30 : 15;
    // Con la página del proyecto encima no se dibuja, tampoco mientras se abre o se cierra: queda el último cuadro
    if (page.contains('case-open') || (page.contains('case-lock') && drawn)) { last = 0; return; }
    // Sin luna a la vista no hay nada que animar: se dibuja solo al scrollear
    if (!still && r > 0) raf = requestAnimationFrame(frame);
    if (!dirty && now - last < gap) return;
    const dt = last ? Math.min(100, now - last) : 16; last = now; dirty = false;

    // Si el equipo no llega, baja la resolución sola
    if (!still && r > 0 && dt > gap + 24) { if (++slow > 30 && scale > 0.6) { scale -= 0.2; slow = 0; } } else slow = Math.max(0, slow - 1);

    let bh = 0;
    if (bh0 >= 0) {
      if (!keep) keep = scale;
      const t = Math.max(0, now - bh0);
      if (t > BH_IN + BH_HOLD + BH_OUT) { bh0 = -1; scale = keep; keep = slow = 0; }   // la luna vuelve con su nitidez
      else bh = still ? (t < BH_IN + BH_HOLD ? 1 : 0) : t < BH_IN ? ease(t / BH_IN) : t < BH_IN + BH_HOLD ? 1 : 1 - ease((t - BH_IN - BH_HOLD) / BH_OUT);
      if (still) raf = requestAnimationFrame(frame);
    }
    if (!still) {
      if (!drag) { rot += (vel + SPIN + bh * 5) * dt / 1000; vel *= Math.exp(-dt / 700); }
    }
    if (mobile) { cx += (W * 0.6 - cx) * bh; cy -= 40 * bh; }

    // La luz violeta sigue al mouse; si no hay mouse, pasea sola por el lado oscuro
    const T = now / 1000;
    const idleX = cx - r * (0.42 + 0.1 * Math.sin(T * 0.21)), idleY = cy + r * ((mobile ? 0.1 : 0.34) + 0.16 * Math.cos(T * 0.16));
    const tx = mouse.on ? mouse.x : idleX, ty = mouse.on ? mouse.y : idleY;
    if (!glow.set || still) { glow.x = tx; glow.y = ty; glow.set = true; }
    const k = 1 - Math.exp(-dt / (mouse.on ? 130 : 900));
    glow.x += (tx - glow.x) * k; glow.y += (ty - glow.y) * k;

    // Misiles e impactos
    if (still || bh > 0) { shots = []; hits = []; nextShot = now + 4000; }
    else {
      if (!nextShot) nextShot = now + 3200;
      if (now > nextShot && r > 0 && !document.hidden) {
        nextShot = now + 4500 + Math.random() * 4500;
        const n = Math.random() < 0.3 ? 3 : Math.random() < 0.4 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          let u = 0, v = 0;
          for (let k = 0; k < 12; k++) {           // un punto de la luna que esté a la vista, mejor si está oscuro
            u = inHero ? -0.85 + Math.random() * 0.8 : -0.6 + Math.random() * 1.2; v = inHero ? -0.45 + Math.random() * 1.1 : -0.95 + Math.random() * 0.35;
            const ex = cx + u * r, ey = cy + v * r;
            if (u * u + v * v < 0.8 && ex > 20 && ex < W - 20 && ey > 60 && ey < H - 40) break;
          }
          fire(u, v, now + i * 260, 1100 + Math.random() * 400, (0.2 + Math.random() * 0.14) * (inHero ? 1 : 0.6));
        }
      }
      shots = shots.filter((s) => {
        if (now < s.t0 + s.dur) return true;
        hits.push({ at: toGround(s.n, rot, tilt), t0: now, size: s.size });
        if (s.last) bh0 = now + 260;
        return false;
      });
      hits = hits.filter((h) => now - h.t0 < 2000).slice(-4);
    }
    const missiles = shots.flatMap((s) => {
      const u = (now - s.t0) / s.dur;
      if (u < 0) return [];
      const e = u * (0.55 + 0.45 * u), pos = along(s, e);
      let q = Math.max(0, e - 0.17), tail = along(s, q);
      if (hidden(pos)) return [];
      while (hidden(tail) && q < e) { q = Math.min(e, q + 0.02); tail = along(s, q); }   // la cola asoma recién al pasar el borde
      return [{ x: cx + pos[0] * r, y: cy - pos[1] * r, tx: cx + tail[0] * r, ty: cy - tail[1] * r, pos, light: clamp(u * 5) }];
    });

    geo.x = cx; geo.y = cy; geo.r = r; drawn = started > 0;
    if (hint) {
      const age = now - started;
      const show = !used && inHero && bh0 < 0 && started > 0 && (touch ? age > HINT_IN && age < HINT_OUT : onMoon);
      hint.classList.toggle('show', show);
      if (show) hint.style.transform = touch ? `translate(${W * 0.5}px, ${cy - r * 0.16}px)` : `translate(${Math.min(mouse.x + 18, W - 170)}px, ${mouse.y + 22}px)`;
    }
    moon.resize(W, H, Math.min(bh > 0.3 ? (mobile ? 1.6 : 1.25) : mobile ? 2 : 1.75, window.devicePixelRatio || 1) * scale);
    moon.draw({
      cx, cy, r, rot, tilt, light,       ink: still ? 1 : ease(clamp((now - started) / 1500)),
      glow: { x: glow.x, y: glow.y, r: r * (mobile ? 0.62 : 0.56), a: inHero ? 0.95 : 0.6 },
      missiles, impacts: hits.map((h) => ({ at: h.at, age: (now - h.t0) / 1000, size: h.size })),
      bh, time: still || bh0 < 0 ? 0 : (now - bh0) / 1000, scroll: so,
    });
  };
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  // Al cerrar la página del proyecto se vuelve a dibujar
  const mo = new MutationObserver(mark);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  kick();

  return () => {
    cancelAnimationFrame(raf); mo.disconnect(); moon.destroy(); setOver(false); timers.forEach(clearTimeout);
    mq.removeEventListener('change', onMq);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    document.removeEventListener('pointerout', onOut);
    window.removeEventListener('scroll', mark);
    window.removeEventListener('resize', onResize);
  };
}
