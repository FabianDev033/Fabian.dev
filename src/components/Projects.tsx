import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import type { Copy } from '../content';
import { Carousel } from './Carousel';
import { Section } from './Section';
import { Reveal } from './Reveal';

function Links({ live, liveLabel, code, codeLabel }: { live?: string; liveLabel: string; code?: string; codeLabel: string }) {
  if (!live && !code) return null;
  return (
    <div className="links mono">
      {live && <a href={live} target="_blank" rel="noopener">{liveLabel}</a>}
      {code && <a href={code} target="_blank" rel="noopener">{codeLabel}</a>}
    </div>
  );
}

const wide = () => window.matchMedia('(min-width: 961px)').matches;

export function Projects({ t, onOpenCase }: { t: Copy; onOpenCase: (slug: string) => void }) {
  // Otros proyectos: siempre hay uno en pantalla. En compu alcanza con pasar el mouse, con una pausa mínima para no saltar de más.
  const [open, setOpen] = useState<string | null>(t.work.others[0].id);
  const wait = useRef(0);
  const pick = (el: HTMLElement, next: string | null, id: string) => {
    if (wide()) { setOpen(id); return; }
    setOpen(next);
    // En el celu, al cerrarse el de arriba este nombre puede quedar fuera de la pantalla
    requestAnimationFrame(() => { if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); });
  };
  const hover = (e: PointerEvent, id: string) => {
    if (e.pointerType !== 'mouse' || !wide()) return;
    window.clearTimeout(wait.current);
    wait.current = window.setTimeout(() => setOpen(id), 130);
  };
  // Los casos son links de verdad: con Ctrl o el botón del medio se abren en otra pestaña
  const toCase = (e: MouseEvent, slug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onOpenCase(slug);
  };
  const w = t.work, m = w.main, c = t.caseStudy, result = c.steps.find((s) => s.stat?.[0].startsWith('~'))?.stat;
  // La tienda en los dos tamaños y el panel como lo usa el dueño, en el celular
  const cover = [...m.shots[0].takes, m.shots[1].takes[1]];
  return (
    <Section id="work" label={w.label}>
      <article className="case">
        <a
          className="stage tira" href="/proyectos/entre-hojas" tabIndex={-1} aria-hidden="true"
          onClick={(e) => toCase(e, 'entre-hojas')}
        >
          {cover.map((f, i) => (
            <span key={f.src} className={`take ${f.ratio < 1 ? 'tall' : ''}`} style={{ '--r': f.ratio } as CSSProperties}>
              <Reveal src={f.src} alt="" loading="lazy" decoding="async" />
              <span className="mono muted">{w.panels[i]}</span>
            </span>
          ))}
        </a>
        <div className="case-text">
          <div>
            <h3 className="case-title" data-case="entre-hojas">{m.name}</h3>
            <p className="case-desc">{m.desc}</p>
            <div className="case-meta">
              <a
                className="btn-solid case-open-btn" href="/proyectos/entre-hojas"
                onClick={(e) => toCase(e, 'entre-hojas')}
              >
                {w.seeCase}
              </a>
              <Links live={m.live} liveLabel={w.liveLabel} code={m.code} codeLabel={w.codeLabel} />
            </div>
          </div>
          <dl className="case-facts">
            <div><dt className="mono">{c.roleTitle}</dt><dd>{c.role}</dd></div>
            <div><dt className="mono">{c.stateTitle}</dt><dd>{c.state}{result && `, ${result.join(' ')}`}</dd></div>
            <div><dt className="mono">{c.stackTitle}</dt><dd>{m.stack}</dd></div>
            <div><dt className="mono">{c.learnedTitle}</dt><dd>{c.learnedList[1]}</dd></div>
          </dl>
        </div>
        <figure className="quote home-quote">
          <blockquote><p>“{c.quote[0]}”</p></blockquote>
          <figcaption><b>{c.quoteBy}</b><br />{c.quoteRole}{c.quoteNote && `. ${c.quoteNote}`}</figcaption>
        </figure>
      </article>

      <h3 className="others-title">{w.othersTitle}</h3>
      <ul className="display">
        {w.others.map((p) => {
          const on = open === p.id;
          return (
            <li key={p.id} style={{ '--tone': p.tone } as CSSProperties}>
              <button
                type="button" className="pick" aria-expanded={on} aria-controls={`p-${p.id}`}
                onClick={(e) => pick(e.currentTarget, on ? null : p.id, p.id)} onPointerEnter={(e) => hover(e, p.id)} onPointerLeave={() => window.clearTimeout(wait.current)}
              >
                <b data-case={p.mini?.slug}>{p.name}</b>
                <span className="mono">{p.tag}</span>
              </button>
              <div id={`p-${p.id}`} className={`screen ${on ? 'on' : ''}`} inert={!on}>
                <Carousel p={p} on={on} labels={w.viewer} />
                <div className="screen-text">
                  <p>{p.desc}</p>
                  <div className="screen-links">
                    {p.mini && <a className="btn-outline case-open-btn" href={`/proyectos/${p.mini.slug}`} onClick={(e) => toCase(e, p.mini!.slug)}>{w.seeCase}</a>}
                    <Links live={p.live} liveLabel={p.liveLabel ?? w.liveLabel} code={p.code} codeLabel={w.codeLabel} />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
