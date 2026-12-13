import { LEARNING, STACK, type Copy } from '../content';
import { Section } from './Section';

export function Profile({ t }: { t: Copy }) {
  const a = t.about;
  return (
    <Section id="about" label={a.label} className="first">
      <p className="lead">
        {a.leadA}<span className="accent">{a.leadAccent}</span>{a.leadB}
      </p>
      <p className="body">{a.body}</p>
      <div className="facts mono">
        <div className="fact">
          <h3>{a.areasTitle}</h3>
          <dl className="areas">
            {a.areas.map(([k, v, tone]) => (
              <div key={k}><dt>{k}</dt><dd className={tone}>{v}</dd></div>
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
        </div>
      </div>
    </Section>
  );
}
