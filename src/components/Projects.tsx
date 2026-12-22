import type { CSSProperties, ReactNode } from 'react';
import type { Copy } from '../content';
import { Clip } from './Clip';
import { Section } from './Section';
import { Engraved } from './Engraved';
import { Tira } from './Tira';

function Collapse({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return (
    <div id={id} className={`collapse ${open ? 'is-open' : ''}`} inert={!open}>
      <div className="collapse-inner">{children}</div>
    </div>
  );
}

function Links({ live, liveLabel, code, codeLabel }: { live?: string; liveLabel: string; code?: string; codeLabel: string }) {
  if (!live && !code) return null;
  return (
    <div className="links mono">
      {live && <a href={live} target="_blank" rel="noopener">{liveLabel}</a>}
      {code && <a href={code} target="_blank" rel="noopener">{codeLabel}</a>}
    </div>
  );
}

export function Projects({ t, open, toggle, onOpenCase }: { t: Copy; open: string | null; toggle: (id: string) => void; onOpenCase: () => void }) {
  const w = t.work, m = w.main, c = t.caseStudy, result = c.steps.find((s) => s.stat?.[0].startsWith('~'))?.stat;
  // La tienda en los dos tamaños y el panel como lo usa el dueño, en el celular
  const cover = [...m.shots[0].takes, m.shots[1].takes[1]];
  return (
    <Section id="work" label={w.label}>
      <article className="case">
        <a
          className="stage tira" href="/proyectos/entre-hojas" tabIndex={-1} aria-hidden="true"
          onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpenCase(); }}
        >
          {cover.map((f, i) => (
            <span key={f.src} className={`take ${f.ratio < 1 ? 'tall' : ''}`} style={{ '--r': f.ratio } as CSSProperties}>
              <Engraved src={f.src} alt="" loading="lazy" decoding="async" />
              <span className="mono muted">{w.panels[i]}</span>
            </span>
          ))}
        </a>
        <div className="case-text">
          <div>
            <h3 className="case-title">{m.name}</h3>
            <p className="case-desc">{m.desc}</p>
            <div className="case-meta">
              <a
                className="btn-solid case-open-btn" href="/proyectos/entre-hojas"
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpenCase(); }}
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
      </article>

      <h3 className="others-title">{w.othersTitle}</h3>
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
                  {p.note && <p className="mono muted project-note">{p.note}</p>}
                  {p.clip && <Clip {...p.clip} />}
                  <Tira shots={p.shots} scroll labels={w.viewer} />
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
