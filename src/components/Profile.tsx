import { LEARNING, STACK, type Copy } from '../content';
import { Section } from './Section';

export function Profile({ t }: { t: Copy }) {
  const a = t.about;
  return (
    <Section id="about" label={a.label} className="first">
      <p className="lead">{a.lead}</p>
      <div className="philosophy">
        {a.philosophy.map((f) => (
          <div key={f.title}>
            <h3 className="mono muted">{f.title}</h3>
            <ul>{f.items.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="facts mono">
        <div className="fact">
          <h3>{a.areasTitle}</h3>
          <dl className="areas">
            {a.areas.map(([k, v, tone]) => (
              <div key={k} className={tone}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="fact">
          <h3>{a.stackTitle}</h3>
          <ul className="list soft">{STACK.map((s) => <li key={s}>{s}</li>)}</ul>
          <h3 className="spaced">{a.learningTitle}</h3>
          <ul className="list muted">{LEARNING.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div className="fact narrow">
          <h3>{a.eduTitle}</h3>
          <p className="soft edu">{a.edu[0]}<br />{a.edu[1]}</p>
          <h3 className="spaced">{a.langTitle}</h3>
          <p className="soft edu">{a.langs[0]}<br />{a.langs[1]}</p>
        </div>
      </div>
    </Section>
  );
}
