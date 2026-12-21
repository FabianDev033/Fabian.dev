import type { ReactNode } from 'react';

export function Section({ id, label, className = '', aside, children }: {
  id: string; label: string; className?: string; aside?: ReactNode; children: ReactNode;
}) {
  return (
    <section id={id} className={`section ${className}`} aria-labelledby={`${id}-label`}>
      <h2 id={`${id}-label`} className="label">{label}</h2>
      {aside}
      <div className="section-body">{children}</div>
    </section>
  );
}
