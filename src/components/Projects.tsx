import { useState, type ReactNode } from 'react';
import type { Copy, Shot } from '../content';
import { Section } from './Section';
import { Lightbox, type Slide } from './Lightbox';

function Collapse({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return (
    <div id={id} className={`collapse ${open ? 'is-open' : ''}`} inert={!open}>
      <div className="collapse-inner">{children}</div>
    </div>
  );
}

type ViewerLabels = Copy['work']['viewer'];

function Shots({ shots, featured = false, labels }: { shots: Shot[]; featured?: boolean; labels: ViewerLabels }) {
  const [at, setAt] = useState<number | null>(null);
  if (!shots.length) return null;
  // Todas las capturas originales del proyecto, en orden, para navegar en el visor.
  const slides: Slide[] = [];
  const start: number[] = [];
  for (const s of shots) {
    start.push(slides.length);
    for (const src of s.full ?? (s.src ? [s.src] : [])) slides.push({ src, label: s.label });
  }
  return (
    <>
      <div className={`shots ${featured ? 'featured' : ''}`}>
        {shots.map((s, i) =>
          s.src ? (
            <a
              key={s.label}
              className="shot-link"
              href={s.full?.[0] ?? s.src}
              aria-label={`${s.label} · ${labels.open}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                setAt(start[i]);
              }}
            >
              <img className="shot" src={s.src} alt="" loading="lazy" decoding="async" width={1600} height={1000} />
              <span className="shot-caption mono">{s.label}</span>
            </a>
          ) : (
            <div key={s.label} className="shot placeholder mono" aria-hidden="true">{s.label}</div>
          ),
        )}
      </div>
      {at !== null && <Lightbox slides={slides} index={at} onIndex={setAt} onClose={() => setAt(null)} labels={labels} />}
    </>
  );
}

function Links({ live, liveLabel, code, codeLabel }: { live?: string; liveLabel: string; code?: string; codeLabel: string }) {
  if (!live && !code) return null;
  return (
    <div className="links mono">
      {live && <a href={live} target="_blank" rel="noopener">{liveLabel} ↗</a>}
      {code && <a href={code} target="_blank" rel="noopener">{codeLabel} ↗</a>}
    </div>
  );
}

export function Projects({ t, open, toggle }: { t: Copy; open: string | null; toggle: (id: string) => void }) {
  const w = t.work, m = w.main, mainOpen = open === 'main';
  return (
    <Section id="work" label={w.label}>
      <article className="case">
        <p className="mono accent">{w.mainTag}</p>
        <h3 className="case-title">{m.name}</h3>
        <p className="case-desc">{m.desc}</p>
        <div className="case-meta mono">
          <span className="muted">{m.stack}</span>
          <button type="button" className="btn-outline" aria-expanded={mainOpen} aria-controls="case-main" onClick={() => toggle('main')}>
            {w.seeCase} {mainOpen ? '−' : '+'}
          </button>
        </div>
        <Collapse id="case-main" open={mainOpen}>
          <div className="case-detail">
            <div className="cols">
              <div><h4 className="mono">{m.challengeTitle}</h4><p>{m.challenge}</p></div>
              <div><h4 className="mono">{m.builtTitle}</h4><p>{m.built}</p></div>
            </div>
            <Shots shots={m.shots} featured labels={w.viewer} />
            <Links live={m.live} liveLabel={w.liveLabel} code={m.code} codeLabel={w.codeLabel} />
          </div>
        </Collapse>
      </article>

      <h3 className="mono muted others-title">{w.othersTitle}</h3>
      <ul className="others">
        {w.others.map((p) => {
          const isOpen = open === p.id;
          return (
            <li key={p.id}>
              <button type="button" className="row" aria-expanded={isOpen} aria-controls={`p-${p.id}`} onClick={() => toggle(p.id)}>
                <span className="row-name">{p.name}</span>
                <span className="row-meta mono">{p.tag}<span className="row-sign" aria-hidden="true">{isOpen ? '−' : '+'}</span></span>
              </button>
              <Collapse id={`p-${p.id}`} open={isOpen}>
                <div className="row-detail">
                  <p>{p.desc}</p>
                  {p.note && <p className="mono muted project-note"><span className="accent" aria-hidden="true">○</span>&nbsp; {p.note}</p>}
                  <Shots shots={p.shots} labels={w.viewer} />
                  <Links live={p.live} liveLabel={p.liveLabel ?? w.liveLabel} code={p.code} codeLabel={w.codeLabel} />
                </div>
              </Collapse>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
