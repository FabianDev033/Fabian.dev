import { LEARNING, type Copy } from '../content';
import { Section } from './Section';

export function Profile({ t }: { t: Copy }) {
  const a = t.about;
  return (
    <Section id="about" label={a.label} className="first">
      <p className="lead">{a.lead}</p>
      <p className="body">{a.body}</p>
      <div className="facts">
        <div className="fact wide">
          <h3 className="areas-title">{a.areasTitle}</h3>
          <dl className="areas">
            {a.areas.map(([k, v, tone]) => (
              <div key={k} className={tone}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="facts-row">
          <div>
            <h3>{a.eduTitle}</h3>
            <p className="soft edu">{a.edu[0]}<br />{a.edu[1]}</p>
          </div>
          <div>
            <h3>{a.langTitle}</h3>
            <p className="soft edu">{a.langs[0]}<br />{a.langs[1]}</p>
          </div>
          <div>
            <h3>{a.learningTitle}</h3>
            <ul className="list soft">{LEARNING.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
