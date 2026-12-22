import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { EMAIL, LINKS, type Copy, type MiniCase, type Project } from '../content';
import { startMiniMoon } from '../lib/miniMoon';
import { Horizon } from './Horizon';
import { Carousel } from './Carousel';
import { Clip } from './Clip';
import { Tira } from './Tira';

// Página de un proyecto ("bitácora en grilla"). Se abre encima del sitio con la transición
// "órbita": la mini luna baja desde arriba, como si viniera del hero, y se achica hasta la
// esquina; el título crece desde la lista. La luna marca las fases según cuánto leíste.
// Entre Hojas tiene el caso completo; los proyectos con `mini`, una versión corta con el mismo marco.

const EASE = 'cubic-bezier(.45,0,.2,1)';
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Props = { t: Copy; slug: string | null; onClose: () => void; origin: (slug: string) => HTMLElement | null };

export function CaseStudy({ t, slug, onClose, origin }: Props) {
  // El que está en pantalla: sigue puesto mientras se cierra
  const [shown, setShown] = useState(slug);
  const open = !!slug, mounted = !!shown;
  const [settled, setSettled] = useState(false);   // terminó de abrirse: recién ahí se arma lo que está más abajo
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moon = useRef<HTMLSpanElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const prog = useRef(0);
  const busy = useRef(false);
  const c = t.caseStudy, w = t.work;
  const other = w.others.find((p) => p.mini?.slug === shown), mini = other?.mini, m = other ?? w.main;

  if (slug && slug !== shown) setShown(slug);

  /** Animaciones de la transición. `rev` las corre al revés para volver. */
  const run = (rev: boolean): Promise<Animation[]> => {
    const els = [root.current, body.current, title.current, moon.current];
    if (els.some((e) => !e)) return Promise.resolve([]);
    const [r, b, ti, mo] = els as HTMLElement[];
    const o = { fill: 'both' as const, direction: rev ? ('reverse' as const) : ('normal' as const) };
    if (reduceMotion()) {
      const a = r.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, duration: 200 });
      return a.finished.then(() => [a], () => [a]);
    }
    // Se mide antes de animar: si no, el título aterriza corrido y pega un salto al final
    const z = ti.getBoundingClientRect();
    const W = window.innerWidth, list: Animation[] = [];
    // Primero se apaga la lista y recién después entra el caso, así nunca se pisan los dos textos
    list.push(r.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, duration: rev ? 360 : 280, delay: rev ? 220 : 0 }));
    list.push(b.animate(
      [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
      { ...o, duration: rev ? 260 : 620, delay: rev ? 0 : 260, easing: 'cubic-bezier(.2,.7,.2,1)' },
    ));
    // Luna: baja grande desde arriba del centro y se asienta en la esquina
    const s = mo.getBoundingClientRect(), big = 2.6;
    const sx = W / 2 - (s.width * big) / 2 - s.left, sy = -s.height * big * 1.1 - s.top;
    list.push(mo.animate(
      [{ transform: `translate(${sx}px,${sy}px) scale(${big})` }, { offset: 0.55, transform: `translate(${sx * 0.4}px,${-s.top * 0.65}px) scale(1.5)` }, { transform: 'none' }],
      { ...o, duration: 1000, easing: EASE },
    ));
    // Título: viaja desde el nombre en la lista y crece
    const from = origin(shown!);
    let fly: HTMLElement | null = null;
    if (from) {
      const a = from.getBoundingClientRect(), cs = getComputedStyle(ti);
      fly = ti.cloneNode(true) as HTMLElement;
      fly.removeAttribute('id');
      fly.setAttribute('aria-hidden', 'true');
      fly.className = 'cs-fly';
      fly.style.cssText = `left:${z.left}px;top:${z.top}px;width:${z.width}px;font:${cs.font};letter-spacing:${cs.letterSpacing};line-height:${cs.lineHeight}`;
      document.body.appendChild(fly);
      list.push(fly.animate(
        [{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${a.height / z.height})` }, { transform: 'none' }],
        { ...o, duration: 560, easing: 'cubic-bezier(.7,0,.2,1)' },
      ));
      list.push(ti.animate([{ opacity: 0 }, { opacity: 0 }], { ...o, duration: 600 }));
      list.push(from.animate([{ opacity: 0 }, { opacity: 0 }], { ...o, duration: rev ? 600 : 300 }));
    }
    return Promise.all(list.map((x) => x.finished.catch(() => undefined))).then(() => {
      fly?.remove();
      return list;
    });
  };

  // Entrada
  useLayoutEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    html.classList.add('case-lock');
    busy.current = true;
    const stopMoon = moon.current ? startMiniMoon(moon.current, () => prog.current) : () => {};
    run(false).then((list) => {
      list.forEach((a) => a.cancel());
      busy.current = false;
      html.classList.add('case-open');
      setSettled(true);
      title.current?.focus({ preventScroll: true });
    });
    return () => {
      stopMoon();
      html.classList.remove('case-lock', 'case-open');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // Estrellitas de fondo, como en el hero: fijas detrás del contenido, con un titileo lento
  useEffect(() => {
    const cv = sky.current;
    if (!settled || !cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let seed = 5;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const stars = Array.from({ length: 140 }, () => [rnd(), rnd(), rnd() * 6.28, rnd() < 0.1 ? 1.6 : 1.2]);
    const still = reduceMotion();
    let raf = 0, last = 0;
    // Estrella fugaz mínima, rara (cada ~30 s), igual que en el resto del sitio
    let shoot: { x: number; y: number; dx: number; dy: number; t0: number; len: number } | null = null;
    let nextShoot = performance.now() + 10000 + Math.random() * 15000;
    const draw = (now: number) => {
      if (!still) raf = requestAnimationFrame(draw);
      if (now - last < (shoot ? 16 : 66)) return; // ~15 fps alcanza para el titileo
      if (!still && !shoot && now > nextShoot) {
        nextShoot = now + 22000 + Math.random() * 16000;
        const ang = 0.35 + Math.random() * 0.35, dir = Math.random() < 0.5 ? 1 : -1;
        shoot = { x: cv.clientWidth * (0.15 + Math.random() * 0.7), y: cv.clientHeight * (0.05 + Math.random() * 0.5), dx: Math.cos(ang) * dir, dy: Math.sin(ang), t0: now, len: 60 + Math.random() * 50 };
      }
      last = now;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#EDEBE6';
      for (const s of stars) {
        ctx.globalAlpha = 0.16 + 0.36 * (0.5 + 0.5 * Math.sin((still ? 0 : now) / 1400 + s[2]));
        ctx.fillRect(s[0] * W, s[1] * H, s[3], s[3]);
      }
      if (shoot) {
        const u = (now - shoot.t0) / 900;
        if (u >= 1) shoot = null;
        else {
          const k = Math.sin(u * Math.PI), hx = shoot.x + shoot.dx * u * shoot.len * 2.2, hy = shoot.y + shoot.dy * u * shoot.len * 2.2;
          const tx = hx - shoot.dx * shoot.len, ty = hy - shoot.dy * shoot.len, g = ctx.createLinearGradient(tx, ty, hx, hy);
          g.addColorStop(0, 'rgba(237,235,230,0)'); g.addColorStop(1, 'rgba(237,235,230,1)');
          ctx.globalAlpha = 0.35 * k; ctx.strokeStyle = g; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [settled]);

  // Salida
  useEffect(() => {
    if (open || !mounted) return;
    document.documentElement.classList.remove('case-open');
    if (root.current) root.current.scrollTop = 0;
    prog.current = 0;
    busy.current = true;
    run(true).then((list) => {
      busy.current = false;
      setShown(null);
      setSettled(false);
      // Lo que quedó congelado fuera de la página (el título de la lista) vuelve a su estado normal
      list.forEach((a) => { const tg = (a.effect as KeyframeEffect | null)?.target; if (tg && !root.current?.contains(tg)) a.cancel(); });
      origin(shown!)?.closest('article, li')?.querySelector<HTMLElement>('.case-open-btn')?.focus({ preventScroll: true });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.lightbox') && !busy.current) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mounted, onClose]);

  if (!mounted) return null;

  const onScroll = () => {
    const el = root.current!;
    const max = el.scrollHeight - el.clientHeight, p = max > 0 ? el.scrollTop / max : 0;
    prog.current = p;
  };

  const facts: [string, string][] = mini?.facts ?? [
    [c.goalTitle, c.goal], [c.roleTitle, c.role], [c.stateTitle, c.state], [c.stackTitle, c.stack.join(', ')],
  ];

  return (
    <div
      className={`cs ${mini ? 'mini' : ''}`} ref={root} role="dialog" aria-modal="true" aria-labelledby="cs-title" onScroll={onScroll}
      style={other && ({ '--tone': other.tone } as CSSProperties)}
    >
      <canvas className="cs-sky" ref={sky} aria-hidden="true" />
      <div className="cs-bar">
        <button type="button" className="btn-outline" onClick={() => !busy.current && onClose()}>{c.back}</button>
        <span className="cs-slot" ref={moon} aria-hidden="true" />
      </div>

      <div className="cs-body" ref={body}>
        <div className="cs-in">
          <header className="cs-head">
            <div>
              <p className="mono accent">{other?.tag ?? c.kick}</p>
              <h1 id="cs-title" className="cs-title" ref={title} tabIndex={-1}>{m.name}</h1>
              <p className="cs-lead">{mini?.lead ?? c.lead}</p>
              <div className="case-meta">
                {m.live && <a className="btn-solid" href={m.live} target="_blank" rel="noopener">{other?.liveLabel ?? w.liveLabel}</a>}
                {m.code && <span className="links mono"><a href={m.code} target="_blank" rel="noopener">{w.codeLabel}</a></span>}
              </div>
            </div>
            <dl className="case-facts">
              {facts.map(([k, v]) => <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </header>

          {other && mini ? <MiniBody p={other} blocks={mini.blocks} labels={w.viewer} /> : <MainBody t={t} settled={settled} />}

          {settled && <>
          <h2 className="cs-h">{t.contact.label}</h2>
          <div className="cs-end">
            <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <div className="links mono">
              <a href={t.contact.cvHref} download={t.contact.cvFile}>{t.contact.cv}</a>
              <a href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn</a>
              <a href={LINKS.github} target="_blank" rel="noopener">GitHub</a>
            </div>
          </div>
          </>}
        </div>
        {settled && <Horizon />}
      </div>
    </div>
  );
}

/** Caso corto: las imágenes y tres cosas para contar. */
function MiniBody({ p, blocks, labels }: { p: Project; blocks: MiniCase['blocks']; labels: Copy['work']['viewer'] }) {
  return (
    <>
      <Carousel p={p} labels={labels} />
      <ul className="plates">
        {blocks.map((b) => (
          <li key={b.title} className="plate panel">
            <div className="plate-text">
              <p className="mono muted">{b.tag}</p>
              <h2>{b.title}</h2>
              <p>{b.text}</p>
            </div>
            {b.stat && <p className="stat"><b>{b.stat[0]}</b> {b.stat[1]}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Entre Hojas, el caso completo. */
function MainBody({ t, settled }: { t: Copy; settled: boolean }) {
  const c = t.caseStudy, m = t.work.main;
  return (
    <>
      <h2 className="sr">{c.logTitle}</h2>
      <ol className="plates">
        {(settled ? c.steps : c.steps.slice(0, 1)).map((s, i) => (
          <li key={i} className={`plate ${s.shots ? 'main' : s.code ? 'panel wide' : s.clip ? 'panel wide duo' : s.facts ? 'panel wide' : 'panel'}`}>
            {/* Del primer grupo va todo; de los demás, solo el celular. El resto está en el visor. */}
            {s.shots && <Tira shots={m.shots} pick={(f) => f.shot === s.shots![0] || (s.shots!.includes(f.shot) && f.ratio < 1)} eager={!i} labels={t.work.viewer} />}
            <div className="plate-text">
              <p className="mono muted">{s.tag}</p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
            {s.stat && <p className="stat"><b>{s.stat[0]}</b> {s.stat[1]}</p>}
            {s.clip && <Clip {...s.clip} />}
            {s.facts && (
              <dl className="case-facts">
                {s.facts.map(([k, v]) => <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>)}
              </dl>
            )}
            {s.code && <pre className="cs-code"><code>{s.code}</code></pre>}
          </li>
        ))}
      </ol>

      {settled && <>
      <h2 className="cs-h">{c.learnedTitle}</h2>
      <div className="learn">
        <p>{c.learned}</p>
        <ul>{c.learnedList.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>

      <h2 className="cs-h">{c.quoteTitle}</h2>
      <figure className="quote">
        <blockquote>{c.quote.map((q) => <p key={q}>“{q}”</p>)}</blockquote>
        <figcaption>
          <b>{c.quoteBy}</b><br />{c.quoteRole}{c.quoteNote && `. ${c.quoteNote}`}
        </figcaption>
      </figure>
      </>}
    </>
  );
}
