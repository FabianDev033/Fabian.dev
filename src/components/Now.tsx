import { GITHUB_USER, type Copy } from '../content';
import { useLastCommit, useNow } from '../lib/hooks';
import { Section } from './Section';

export function Now({ t }: { t: Copy }) {
  const n = t.now;
  const { status, commit } = useLastCommit();
  const now = useNow(30000);
  const ago = commit?.at ? t.ago(Math.max(1, Math.round((now - new Date(commit.at).getTime()) / 60000))) : '';
  const repo = commit?.repo ?? (status === 'loading' ? '…' : 'GitHub');
  const msg = commit?.msg ?? (status === 'loading' ? n.loading : n.offline);

  return (
    <Section id="now" label={n.label}>
      <div className="now-lines">
        {n.lines.map((l, i) => (
          <p key={i} className={i ? 'soft' : ''}>
            {l.a}{l.accent && <span className="accent">{l.accent}</span>}{l.b}
          </p>
        ))}
      </div>
      <a className="commit mono" href={commit?.url ?? `https://github.com/${GITHUB_USER}`} target="_blank" rel="noopener" aria-live="polite">
        <span className="commit-head muted">
          <span><span className="accent dot" aria-hidden="true">●</span>&nbsp; {n.commitTitle}</span>
          <span>{ago}</span>
        </span>
        <span className="commit-msg"><span className="muted">{repo} /</span> {msg}</span>
      </a>
    </Section>
  );
}
